import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validasi payload
    if (typeof body.sensor_value !== 'number' || !body.sensor_type) {
      return NextResponse.json(
        { error: 'Invalid payload. Required: sensor_value (number), sensor_type (string)' },
        { status: 400 }
      );
    }

    const { sensor_value, sensor_type, device_id } = body;

    // Insert data ke tabel sensor_logs
    const { data, error } = await supabase
      .from('sensor_logs')
      .insert([
        {
          sensor_type,
          sensor_value,
          device_id: device_id || 'default',
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) {
      return NextResponse.json(
        { error: `Database error: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        message: 'Data sensor berhasil disimpan',
        data: data,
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
