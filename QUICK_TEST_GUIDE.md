# Quick Test Guide - New Schema

Panduan cepat untuk testing interface yang sudah disesuaikan dengan database schema baru.

## ⚡ 5-Minute Quickstart

### Step 1: Deploy Database (2 minutes)

1. Buka [Supabase Console](https://app.supabase.com/)
2. Pilih project Anda
3. Klik **SQL Editor** → **New Query**
4. Copy-paste seluruh isi file `database.sql`
5. Klik **Run**

Expected output: 20+ queries executed successfully

### Step 2: Configure Environment (1 minute)

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Get nilai dari Supabase → Settings → API → Project URL & Anon Key

### Step 3: Start Dev Server (1 minute)

```bash
npm run dev
```

Output: `Local: http://localhost:3000`

### Step 4: Test Sensor API (1 minute)

Open Postman atau terminal:

```bash
curl -X POST http://localhost:3000/api/sensor \
  -H "Content-Type: application/json" \
  -d '{
    "sensor_value": 35.5,
    "sensor_type": "temperature",
    "device_id": "esp32-001"
  }'
```

Expected: `201 Created` dengan data yang disimpan

---

## 🧪 Full Test Scenario

### Scenario: Complete Fatigue Monitoring Session

Kirim 8 trials secara berurutan untuk complete session:

#### Trial 1-8 Request

```bash
#!/bin/bash

for trial in {1..8}; do
  reaction=$((250 + RANDOM % 50))  # Random 250-300ms
  
  curl -X POST http://localhost:3000/api/fatigue \
    -H "Content-Type: application/json" \
    -d "{
      \"nik\": \"123456\",
      \"nama\": \"John Doe\",
      \"pt\": \"PT ABC Indonesia\",
      \"mode\": \"Light\",
      \"trial_number\": $trial,
      \"reaction_ms\": $reaction
    }"
  
  echo "Trial $trial sent"
  sleep 1
done
```

Expected Results:
- Trial 1: Creates session + inserts trial
- Trial 2-7: Inserts to existing session
- Trial 8: Inserts trial + calculates avg + sets fatigue_level + marks completed

### Check in Supabase

**Fatigue Sessions Table:**
```
id: 1
user_id: (uuid)
mode: Light
started_at: 2025-01-01 10:00:00
completed_at: 2025-01-01 10:00:08
avg_reaction_ms: 272.5
fatigue_level: Low Fatigue
total_trials: 8
```

**Fatigue Trials Table:**
```
id: 1, session_id: 1, trial_number: 1, reaction_ms: 250, status: ok
id: 2, session_id: 1, trial_number: 2, reaction_ms: 280, status: ok
...
id: 8, session_id: 1, trial_number: 8, reaction_ms: 278, status: ok
```

---

## 📊 Dashboard Verification

### Tab 1: Sensor Data 📈

1. Open http://localhost:3000
2. Stay on **Sensor Data** tab
3. Send some sensor requests:

```bash
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/sensor \
    -H "Content-Type: application/json" \
    -d "{
      \"sensor_value\": $((20 + i * 5)),
      \"sensor_type\": \"temperature\",
      \"device_id\": \"sensor-$i\"
    }"
  sleep 0.5
done
```

**Verify:**
- ✅ Summary cards update (Total Records, Latest Value, Average)
- ✅ LineChart shows data points
- ✅ Data Table populates with records
- ✅ Real-time updates visible

### Tab 2: Work Fatigue 😴

1. Click **Fatigue Monitoring** tab
2. Run the 8-trial scenario above
3. Watch dashboard update in real-time

**Verify:**
- ✅ "Total Sessions" counter increments
- ✅ After trial 8: session appears in table
- ✅ Fatigue Level badge appears with color
- ✅ Mode shows as "Light"
- ✅ Trials shows "8/8"

---

## 🔍 Troubleshooting

### Issue: "Cannot find module '@supabase/supabase-js'"

**Solution:**
```bash
npm install @supabase/supabase-js recharts
npm run dev
```

### Issue: Database returns 401 or permission denied

**Solution:**
1. Check `.env.local` has correct URL & key
2. Verify Supabase RLS policies (should allow all in dev)
3. Check database.sql has `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` + policies

### Issue: API returns 400 error

**Solution:**
- Check request payload matches new schema:
  - Sensor: needs `sensor_type`
  - Fatigue: uses `trial_number` (not `trial`), modes are Light/Sound/Random
  - Mode must be exact case

### Issue: No real-time updates in dashboard

**Solution:**
1. Check browser console for errors
2. Verify Supabase real-time enabled
3. Confirm subscription to correct table names
4. Check RLS policies allow SELECT

---

## 📋 Differences from Old Schema

| Aspect | Old | New |
|--------|-----|-----|
| Fatigue Table | `data_kelelahan` (flat) | `fatigue_sessions` + `fatigue_trials` (normalized) |
| User Mgmt | Manual | Auto-create in `users` table |
| Session | Per trial | Per (user + mode + day) |
| Trial Field | `trial` | `trial_number` |
| Modes | "normal", etc | "Light", "Sound", "Random" |
| Fatigue Level | Manual | Auto-calculated |
| Avg Reaction | Manual aggregate | Stored in session |
| Device ID | N/A | Optional in sensor_logs |

---

## 🎯 Success Criteria

✅ All tests pass if you see:

```
Sensor Data:
  - LineChart with 5+ data points
  - Summary shows Total Records = 5+
  - Table shows device IDs

Fatigue Monitoring:
  - After 8 trials: Table shows session
  - Fatigue Level badge = "Low Fatigue" or similar
  - Mode = "Light"
  - Trials = "8/8"
```

---

## 🚀 Next: Hardware Integration

Once dashboard works locally:

1. **ESP32/Arduino Code**: Use `/api/sensor` endpoint
2. **Send Sensor Data**: Every 5-10 seconds
3. **Monitor Dashboard**: Watch real-time updates
4. **Fatigue Monitoring**: Use separate app for trial input

Example ESP32 code:

```cpp
void sendSensorData() {
  float temperature = readTemperature();
  
  String payload = "{\"sensor_value\": " + String(temperature) + 
                   ", \"sensor_type\": \"temperature\", \"device_id\": \"esp32-01\"}";
  
  HTTPClient http;
  http.begin("http://192.168.1.100:3000/api/sensor");
  http.addHeader("Content-Type", "application/json");
  int httpCode = http.POST(payload);
  
  Serial.println("Response: " + String(httpCode));
  http.end();
}
```

---

**Ready to Test! Let's go 🚀**
