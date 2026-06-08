# Schema Update Summary - Interface Adjustment

## Overview

Interface telah diupdate untuk sesuai dengan database schema terbaru yang menggunakan struktur **session-based** untuk fatigue monitoring.

---

## 🔄 Perubahan Utama

### Database Structure (Normalization)

**SEBELUM (Flat Structure):**
```
data_kelelahan table:
  - id, nik, nama, pt, mode, trial, reaction_ms, status, timestamp
```

**SESUDAH (Session-Based):**
```
fatigue_sessions table:
  - id, user_id, mode, started_at, completed_at, avg_reaction_ms, fatigue_level, total_trials

fatigue_trials table:
  - id, session_id, trial_number, reaction_ms, status (generated), created_at

users table:
  - id, nik, nama, pt, email, created_at
```

**Keuntungan struktur baru:**
- ✅ Normalized data (no duplication)
- ✅ Better query performance
- ✅ Auto-calculate avg_reaction_ms & fatigue_level
- ✅ Support multiple modes per user per day
- ✅ Session-level statistics

---

## 📝 File Changes

### 1. `app/api/fatigue/route.ts` ✅

**Changes:**
- Changed from flat table insert → session-based logic
- Auto-create `users` if not exists
- Auto-create/reuse `fatigue_sessions` for user + mode + today
- Insert trials into `fatigue_trials` table
- Auto-calculate fatigue level when trial 8 completed
- Moved field: `trial` → `trial_number`
- Moved modes: `"normal"` → `"Light"`, `"Sound"`, `"Random"`

**New Logic Flow:**
```
1. Validate payload (nik, nama, pt, mode, trial_number 1-8, reaction_ms)
2. Find or create user in users table
3. Find or create session (today, same mode)
4. Insert trial into fatigue_trials
5. If 8 trials reached: calculate avg & fatigue_level, mark completed
```

**Updated Request Payload:**
```json
{
  "nik": "123456",
  "nama": "John Doe",
  "pt": "PT ABC Indonesia",
  "mode": "Light",        // Changed from "normal" - must be Light/Sound/Random
  "trial_number": 1,      // Changed from "trial"
  "reaction_ms": 250
}
```

---

### 2. `app/api/sensor/route.ts` ✅

**Changes:**
- Added validation for `sensor_type` (required)
- Added optional `device_id` parameter
- Now inserts all 3 fields (sensor_type, sensor_value, device_id)

**Updated Request Payload:**
```json
{
  "sensor_value": 35.5,
  "sensor_type": "temperature",
  "device_id": "esp32-001"  // Optional, defaults to "default"
}
```

---

### 3. `components/SensorDashboard.tsx` ✅

**Major Changes:**

#### Tab 1: Sensor Data 📊
- ✅ Updated `SensorLog` interface (added `device_id`, `sensor_type`)
- ✅ Fetches from `sensor_logs` table
- ✅ Added `sensor_daily_summary` view display
- ✅ Real-time subscription to `sensor_logs` INSERT events
- ✅ Shows device info in table & summary

#### Tab 2: Work Fatigue 😴
- ✅ Changed from flat `FatigueData` → `FatigueSummary` interface
- ✅ Fetches from `fatigue_summary` view (pre-calculated)
- ✅ Displays: NIK, Nama, Mode, Total Trials/8, Avg Reaction, Fatigue Level
- ✅ Color-coded fatigue badges: 🟢 Normal → 🟡 Low → 🟠 Moderate → 🔴 High
- ✅ Real-time subscription to `fatigue_trials` INSERT (refreshes summary)
- ✅ Bar chart shows avg reaction per session

**New Interfaces:**
```typescript
interface SensorLog {
  id: number;
  sensor_type: string;
  sensor_value: number;
  device_id: string;
  created_at: string;
}

interface FatigueSummary {
  nik: string;
  nama: string;
  pt: string;
  session_id: number;
  mode: string;
  total_trial: number;
  avg_reaction_ms: number;
  last_trial_time: string;
  fatigue_level: string;
}

interface SensorDailySummary {
  tanggal: string;
  sensor_type: string;
  total_data: number;
  rata_rata: number;
  minimum: number;
  maksimum: number;
}
```

---

### 4. `IoT_Data_Logger.postman_collection.json` ✅

**Updated Requests:**
- ✅ Sensor requests: added `device_id` and `sensor_type`
- ✅ Fatigue requests: changed `trial` → `trial_number`, modes → Light/Sound/Random
- ✅ Added individual trial requests (1-8 sequence)
- ✅ Added session completion scenario
- ✅ Updated error test cases (invalid mode, out of range trial)

**Testing Flow:**
```
POST Trial 1 (Light Mode)
  ↓
POST Trial 2 (Light Mode)
  ↓
...
  ↓
POST Trial 8 (Light Mode) → Session COMPLETE
  ↓
Check dashboard for avg_reaction_ms & fatigue_level
```

---

### 5. `INTEGRATION_GUIDE.md` ✅

**Updated Documentation:**
- ✅ Table structure references updated
- ✅ API endpoint payload examples updated
- ✅ Fatigue level calculation range added (150-579ms thresholds)
- ✅ cURL examples updated with new fields
- ✅ JavaScript examples updated
- ✅ Dashboard features descriptions updated
- ✅ Testing scenarios updated

---

## 🧪 Testing Checklist

### Before Testing:
- [ ] Database schema deployed (run `database.sql` in Supabase)
- [ ] Environment variables configured (`.env.local`)
- [ ] Dependencies installed (`npm install`)
- [ ] TypeScript compiles without errors (`npx tsc --noEmit`)

### Sensor Data Testing:
- [ ] POST to `/api/sensor` with `sensor_type` & `device_id`
- [ ] Verify data appears in `sensor_logs` table
- [ ] Check Dashboard → Sensor Data tab
- [ ] Verify real-time updates work

### Fatigue Monitoring Testing:
- [ ] POST Trial 1-8 to `/api/fatigue` with `mode: "Light"`
- [ ] Verify each trial in `fatigue_trials` table
- [ ] Check session created in `fatigue_sessions` table
- [ ] After trial 8: verify `completed_at`, `avg_reaction_ms`, `fatigue_level` populated
- [ ] Check Dashboard → Fatigue Monitoring tab
- [ ] Verify fatigue level badge colored correctly

### Real-time Verification:
- [ ] Send sensor data while watching dashboard
- [ ] Verify LineChart updates in real-time
- [ ] Complete fatigue session while watching
- [ ] Verify session appears in table immediately

---

## ⚙️ Configuration Required

### `.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Database Preparation
```sql
-- Run database.sql in Supabase SQL Editor
-- Creates all tables, views, indexes, and RLS policies
```

---

## 📊 Views Available

### `fatigue_summary` View
```sql
SELECT
  u.nik, u.nama, u.pt,
  fs.id AS session_id,
  fs.mode,
  COUNT(ft.id) AS total_trial,
  AVG(ft.reaction_ms) AS avg_reaction_ms,
  MAX(ft.created_at) AS last_trial_time,
  CASE
    WHEN AVG(ft.reaction_ms) BETWEEN 150 AND 239 THEN 'Normal'
    WHEN AVG(ft.reaction_ms) BETWEEN 240 AND 400 THEN 'Low Fatigue'
    WHEN AVG(ft.reaction_ms) BETWEEN 401 AND 579 THEN 'Moderate Fatigue'
    WHEN AVG(ft.reaction_ms) >= 580 THEN 'High Fatigue'
    ELSE 'Invalid'
  END AS fatigue_level
FROM fatigue_sessions fs
JOIN users u ON u.id = fs.user_id
LEFT JOIN fatigue_trials ft ON ft.session_id = fs.id
GROUP BY u.nik, u.nama, u.pt, fs.id, fs.mode
```

### `sensor_daily_summary` View
```sql
SELECT
  DATE(created_at) AS tanggal,
  sensor_type,
  COUNT(*) AS total_data,
  AVG(sensor_value)::NUMERIC(10,2) AS rata_rata,
  MIN(sensor_value)::NUMERIC(10,2) AS minimum,
  MAX(sensor_value)::NUMERIC(10,2) AS maksimum
FROM sensor_logs
GROUP BY DATE(created_at), sensor_type
```

---

## 🚀 API Endpoints

### POST `/api/sensor`
```bash
curl -X POST http://localhost:3000/api/sensor \
  -H "Content-Type: application/json" \
  -d '{
    "sensor_value": 35.5,
    "sensor_type": "temperature",
    "device_id": "esp32-001"
  }'
```

### POST `/api/fatigue` (Single Trial)
```bash
curl -X POST http://localhost:3000/api/fatigue \
  -H "Content-Type: application/json" \
  -d '{
    "nik": "123456",
    "nama": "John Doe",
    "pt": "PT ABC Indonesia",
    "mode": "Light",
    "trial_number": 1,
    "reaction_ms": 250
  }'
```

---

## 📚 Next Steps

1. **Deploy Database**: Run `database.sql` in Supabase
2. **Test APIs**: Use Postman collection or cURL
3. **Monitor Dashboard**: Watch real-time updates
4. **Integrate Hardware**: Connect ESP32/Arduino sensors
5. **Deploy to Production**: Follow deployment checklist

---

## ✅ Validation

All TypeScript types have been verified:
```bash
✅ npx tsc --noEmit
✅ No compilation errors
✅ All imports resolved
✅ Interfaces match database schema
```

---

## 📞 Support

For issues with the new schema:
1. Check `database.sql` - verify all views exist
2. Verify `.env.local` configuration
3. Check API responses in Postman
4. Review dashboard error messages
5. Check Supabase logs for RLS policy errors

---

**Updated**: 2025 Interface Schema Alignment
**Status**: ✅ Complete & Ready for Testing
