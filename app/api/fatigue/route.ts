import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validasi payload
    const { nik, nama, pt, mode, trial_number, reaction_ms } = body;
    
    if (!nik || !nama || !pt || !mode || !trial_number || typeof reaction_ms !== 'number') {
      return NextResponse.json(
        { 
          error: 'Invalid payload. Required: nik, nama, pt, mode (Light/Sound/Random), trial_number (1-8), reaction_ms (number)' 
        },
        { status: 400 }
      );
    }

    if (trial_number < 1 || trial_number > 8) {
      return NextResponse.json(
        { error: 'trial_number must be between 1 and 8' },
        { status: 400 }
      );
    }

    if (!['Light', 'Sound', 'Random'].includes(mode)) {
      return NextResponse.json(
        { error: 'mode must be one of: Light, Sound, Random' },
        { status: 400 }
      );
    }

    // 1. Cek atau buat user
    let { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('nik', nik)
      .single();

    let userId: string;

    if (userError && userError.code === 'PGRST116') {
      // User tidak ada, buat baru
      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert([{ nik, nama, pt, email: `${nik}@fatigue.local` }])
        .select('id')
        .single();

      if (insertError) {
        return NextResponse.json(
          { error: `Failed to create user: ${insertError.message}` },
          { status: 500 }
        );
      }

      userId = newUser.id;
    } else if (userError) {
      return NextResponse.json(
        { error: `User lookup error: ${userError.message}` },
        { status: 500 }
      );
    } else {
      userId = userData!.id;
    }

    // 2. Cek session untuk hari ini dengan mode ini
    const today = new Date().toISOString().split('T')[0];
    
    let { data: sessionData, error: sessionError } = await supabase
      .from('fatigue_sessions')
      .select('id, mode')
      .eq('user_id', userId)
      .eq('mode', mode)
      .gte('started_at', `${today}T00:00:00`)
      .lt('started_at', `${today}T23:59:59`)
      .is('completed_at', null)
      .single();

    let sessionId: number;

    if (sessionError && sessionError.code === 'PGRST116') {
      // Session baru, buat
      const { data: newSession, error: createSessionError } = await supabase
        .from('fatigue_sessions')
        .insert([{
          user_id: userId,
          mode,
          started_at: new Date().toISOString(),
        }])
        .select('id')
        .single();

      if (createSessionError) {
        return NextResponse.json(
          { error: `Failed to create session: ${createSessionError.message}` },
          { status: 500 }
        );
      }

      sessionId = newSession.id;
    } else if (sessionError) {
      return NextResponse.json(
        { error: `Session lookup error: ${sessionError.message}` },
        { status: 500 }
      );
    } else {
      sessionId = sessionData!.id;
    }

    // 3. Insert trial
    const { data: trialData, error: trialError } = await supabase
      .from('fatigue_trials')
      .insert([{
        session_id: sessionId,
        trial_number,
        reaction_ms,
        created_at: new Date().toISOString(),
      }])
      .select();

    if (trialError) {
      return NextResponse.json(
        { error: `Failed to insert trial: ${trialError.message}` },
        { status: 500 }
      );
    }

    // 4. Hitung average reaction time dan update session
    const { data: allTrials } = await supabase
      .from('fatigue_trials')
      .select('reaction_ms')
      .eq('session_id', sessionId);

    if (allTrials && allTrials.length > 0) {
      const avgReaction = allTrials.reduce((sum: number, t: { reaction_ms: number }) => sum + t.reaction_ms, 0) / allTrials.length;
      
      // Hitung fatigue level berdasarkan avg reaction time
      let fatigueLevel = 'Invalid';
      if (avgReaction >= 150 && avgReaction <= 239) fatigueLevel = 'Normal';
      else if (avgReaction >= 240 && avgReaction <= 400) fatigueLevel = 'Low Fatigue';
      else if (avgReaction >= 401 && avgReaction <= 579) fatigueLevel = 'Moderate Fatigue';
      else if (avgReaction >= 580) fatigueLevel = 'High Fatigue';

      // Update session jika trial sudah 8
      if (allTrials.length === 8) {
        await supabase
          .from('fatigue_sessions')
          .update({
            completed_at: new Date().toISOString(),
            avg_reaction_ms: avgReaction,
            fatigue_level: fatigueLevel,
          })
          .eq('id', sessionId);
      }
    }

    return NextResponse.json(
      { 
        success: true, 
        message: 'Data trial berhasil disimpan',
        data: {
          trial: trialData,
          session_id: sessionId,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: `Server error: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  }
}
