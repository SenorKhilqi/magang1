# IoT + Work Fatigue Monitoring System - Integration Guide

Panduan lengkap untuk sistem terintegrasi IoT Data Logger dan Work Fatigue Monitor.

## 📋 Daftar Isi

1. [Overview](#overview)
2. [Setup Database](#setup-database)
3. [API Endpoints](#api-endpoints)
4. [Dashboard Features](#dashboard-features)
5. [Testing](#testing)
6. [Deployment](#deployment)

---

## 🎯 Overview

Sistem ini mengintegrasikan dua fitur utama:

### 1. **IoT Sensor Data Logger** 📊
- Menerima data sensor real-time dari ESP32/Arduino
- Menyimpan ke tabel `sensor_logs`
- API: `POST /api/sensor`

### 2. **Work Fatigue Monitor** 😴
- Mencatat reaction time dari 8 trial percobaan
- Menggunakan struktur **session-based**: fatigue_sessions (master) + fatigue_trials (detail)
- Modes: `Light`, `Sound`, `Random`
- Fatigue Level dihitung otomatis:
  - 150-239ms: Normal
  - 240-400ms: Low Fatigue
  - 401-579ms: Moderate Fatigue
  - 580+ms: High Fatigue
- API: `POST /api/fatigue`

### 3. **Unified Dashboard** 📈
- Tab untuk sensor data
- Tab untuk fatigue monitoring
- Real-time updates via Supabase Realtime
- Analytics & statistics

---

## 🗄️ Setup Database

### 1. Jalankan SQL Schema

Buka Supabase → SQL Editor → New Query → Copy-paste kode dari `database.sql` → Run

File `database.sql` sudah berisi:
- ✅ Tabel `users` - Master data pengguna (nik, nama, pt, email)
- ✅ Tabel `fatigue_sessions` - Session percobaan fatigue (user_id, mode, avg_reaction_ms, fatigue_level)
- ✅ Tabel `fatigue_trials` - Detail trial dalam session (trial_number 1-8, reaction_ms, status)
- ✅ Tabel `sensor_logs` - Data sensor IoT (sensor_type, sensor_value, device_id)
- ✅ Tabel `sensor_fatigue_mapping` - Link sensor dengan fatigue session
- ✅ View `fatigue_summary` - Summary per session dengan fatigue level
- ✅ View `sensor_daily_summary` - Daily sensor aggregation
- ✅ View `dashboard_view` - Dashboard ready data
- ✅ RLS Policies - Keamanan

### 2. Verifikasi Tabel

Di Supabase Dashboard:
```
Database → public → Tables:
  ✓ users
  ✓ sensor_logs
  ✓ data_kelelahan
  ✓ sensor_fatigue_mapping
```

---

## 🔌 API Endpoints

### Endpoint 1: POST `/api/sensor`

**Kirim data sensor IoT**

#### Request Body:
```json
{
  "sensor_value": 35.5
}
```

#### Optional Fields:
```json
{
  "sensor_value": 35.5,
  "sensor_type": "temperature"
}
```

#### Response Success (201):
```json
{
  "success": true,
  "message": "Data sensor berhasil disimpan",
  "data": [
    {
      "id": 1,
      "sensor_value": 35.5,
      "sensor_type": "temperature",
      "created_at": "2026-06-08T10:30:45.123Z"
    }
  ]
}
```

#### Example cURL:
```bash
curl -X POST http://localhost:3000/api/sensor \
  -H "Content-Type: application/json" \
  -d '{"sensor_value": 35.5, "sensor_type": "temperature"}'
```

---

### 2. Verifikasi Tabel

Di Supabase Dashboard:
```
Database → public → Tables:
  ✓ users
  ✓ fatigue_sessions
  ✓ fatigue_trials
  ✓ sensor_logs
  ✓ sensor_fatigue_mapping
  
Database → public → Views:
  ✓ fatigue_summary
  ✓ sensor_daily_summary
  ✓ dashboard_view
```

---

## 🔌 API Endpoints

### Endpoint 1: POST `/api/sensor`

**Kirim data sensor IoT**

#### Request Body:
```json
{
  "sensor_value": 35.5,
  "sensor_type": "temperature",
  "device_id": "esp32-001"
}
```

#### Required Fields:
| Field | Type | Deskripsi |
|-------|------|-----------|
| `sensor_value` | Number | Nilai sensor (temperature, humidity, dll) |
| `sensor_type` | String | Tipe sensor (temperature, humidity, pressure, etc) |

#### Optional Fields:
| Field | Type | Default |
|-------|------|---------|
| `device_id` | String | "default" |

#### Response Success (201):
```json
{
  "success": true,
  "message": "Data sensor berhasil disimpan",
  "data": [
    {
      "id": 1,
      "sensor_type": "temperature",
      "sensor_value": 35.5,
      "device_id": "esp32-001",
      "created_at": "2026-06-08T10:30:45.123Z"
    }
  ]
}
```

#### Example cURL:
```bash
curl -X POST http://localhost:3000/api/sensor \
  -H "Content-Type: application/json" \
  -d '{
    "sensor_value": 35.5,
    "sensor_type": "temperature",
    "device_id": "esp32-001"
  }'
```

---

### Endpoint 2: POST `/api/fatigue`

**Kirim data work fatigue monitoring (trial reaction time)**

#### Request Body:
```json
{
  "nik": "123456",
  "nama": "John Doe",
  "pt": "PT ABC Indonesia",
  "mode": "Light",
  "trial_number": 1,
  "reaction_ms": 850
}
```

#### Required Fields:
| Field | Type | Values | Deskripsi |
|-------|------|--------|-----------|
| `nik` | String | - | NIK/ID karyawan |
| `nama` | String | - | Nama lengkap |
| `pt` | String | - | Perusahaan/Institusi |
| `mode` | String | `Light`, `Sound`, `Random` | Mode stimulus |
| `trial_number` | Integer | 1-8 | Nomor trial percobaan |
| `reaction_ms` | Integer | > 0 | Reaction time (milliseconds) |

#### How It Works:
1. **First Trial**: Sistem membuat session baru untuk user + mode hari ini
2. **Trial 2-7**: Menambah ke session yang sama
3. **Trial 8**: Auto-complete session, hitung avg_reaction_ms & fatigue_level

#### Fatigue Level Calculation:
```
Avg Reaction Time:
  150-239ms   → 🟢 Normal
  240-400ms   → 🟡 Low Fatigue
  401-579ms   → 🟠 Moderate Fatigue
  580+ms      → 🔴 High Fatigue
```

#### Response Success (201):
```json
{
  "success": true,
  "message": "Data trial berhasil disimpan",
  "data": {
    "trial": [
      {
        "id": 42,
        "session_id": 5,
        "trial_number": 1,
        "reaction_ms": 850,
        "status": "ok",
        "created_at": "2026-06-08T10:30:45.123Z"
      }
    ],
    "session_id": 5
  }
}
```

#### Example cURL (Trial 1):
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

#### Example JavaScript (Complete 8 trials):
```javascript
// Send all 8 trials for a complete session
async function completeFatigueSession() {
  const reactionTimes = [250, 280, 265, 270, 290, 275, 285, 278]; // Example times

  for (let trial = 1; trial <= 8; trial++) {
    const response = await fetch('/api/fatigue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nik: '123456',
        nama: 'John Doe',
        pt: 'PT ABC Indonesia',
        mode: 'Light',
        trial_number: trial,
        reaction_ms: reactionTimes[trial - 1]
      })
    });

    const result = await response.json();
    console.log(`Trial ${trial}:`, result);
    
    if (trial === 8) {
      console.log('Session completed! Check dashboard for fatigue_level');
    }
    
    // Wait 1 second between trials
    await new Promise(r => setTimeout(r, 1000));
  }
}

completeFatigueSession();
```

---

## 📊 Dashboard Features

### Tab 1: Sensor Data 📈

**Summary Cards:**
- Total Records
- Latest Value (dengan sensor type)
- Average Value
- Last Update

**Line Chart:**
- Visualisasi sensor values over time (50 latest)
- Interactive tooltips
- Real-time updates

**Data Table:**
- ID, Type, Value, Device ID, Timestamp
- 20 records terbaru
- Real-time subscription via `sensor_logs` table

**Daily Summary:**
- Aggregation per tanggal & sensor type
- Total, Rata-rata, Min, Max
- 30 hari terakhir

---

### Tab 2: Work Fatigue 😴

**Fatigue Stats:**
- Total Sessions
- Best Avg Reaction Time (fastest)
- Worst Avg Reaction Time (slowest)

**Bar Chart:**
- Average reaction time per session
- Grouped by nama + mode
- Color-coded by fatigue level

**Sessions Table:**
- NIK, Nama, Mode (Light/Sound/Random)
- Trials Completed (x/8)
- Avg Reaction Time (ms)
- Fatigue Level (🟢 Normal / 🟡 Low / 🟠 Moderate / 🔴 High)
- Last Trial Time
- 50 sessions terbaru via `fatigue_summary` view

---

## 🧪 Testing

### Cara 1: Menggunakan Postman

1. Import file `IoT_Data_Logger.postman_collection.json`
2. Gunakan pre-built requests
3. Klik "Send"

### Cara 2: Menggunakan cURL

#### Test Sensor Endpoint:
```bash
# Single data point
curl -X POST http://localhost:3000/api/sensor \
  -H "Content-Type: application/json" \
  -d '{
    "sensor_value": 35.2,
    "sensor_type": "temperature",
    "device_id": "esp32-001"
  }'

# Multiple data points (loop)
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/sensor \
    -H "Content-Type: application/json" \
    -d "{\"sensor_value\": $((RANDOM % 40 + 20)), \"sensor_type\": \"temperature\"}"
  sleep 1
done
```

#### Test Fatigue Endpoint (Complete Session):
```bash
# Trial 1-8 loop
for trial in {1..8}; do
  reaction=$((250 + RANDOM % 50))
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
  sleep 1
done
```

### Cara 3: Menggunakan Python

```python
import requests
import json
import time

# Test sensor
url_sensor = "http://localhost:3000/api/sensor"
for i in range(5):
    response = requests.post(
        url_sensor,
        json={
            "sensor_value": 20 + i * 5,
            "sensor_type": "temperature",
            "device_id": f"sensor-{i}"
        }
    )
    print(f"Sensor: {response.json()}")
    time.sleep(1)

# Test fatigue
url_fatigue = "http://localhost:3000/api/fatigue"
response = requests.post(
    url_fatigue,
    json={
        "nik": "123456",
        "nama": "John Doe",
        "pt": "PT ABC",
        "mode": "normal",
        "trial": 1,
        "reaction_ms": 850
    }
)
print(f"Fatigue: {response.json()}")
```

---

## 🚀 Deployment

### Vercel Deployment (Recommended)

1. **Push ke GitHub:**
   ```bash
   git add .
   git commit -m "IoT Fatigue Monitoring System"
   git push origin main
   ```

2. **Deploy ke Vercel:**
   - Buka vercel.com
   - Import GitHub repo
   - Set environment variables:
     ```
     NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
     ```

3. **Test Production:**
   ```bash
   curl -X POST https://your-domain.vercel.app/api/sensor \
     -H "Content-Type: application/json" \
     -d '{"sensor_value": 35.5}'
   ```

---

## 📱 Hardware Integration

### ESP32 untuk Sensor IoT

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

void setup() {
  WiFi.begin("SSID", "PASSWORD");
  while (WiFi.status() != WL_CONNECTED) delay(500);
}

void loop() {
  float temp = readTemperature(); // dari sensor
  
  HTTPClient http;
  http.begin("https://your-domain/api/sensor");
  http.addHeader("Content-Type", "application/json");
  
  String json = "{\"sensor_value\": " + String(temp) + "}";
  http.POST(json);
  http.end();
  
  delay(5000);
}
```

### Python untuk Fatigue Monitor

```python
import requests
import time

def send_fatigue_data(nik, nama, pt, mode, trial, reaction_ms):
    url = "https://your-domain/api/fatigue"
    payload = {
        "nik": nik,
        "nama": nama,
        "pt": pt,
        "mode": mode,
        "trial": trial,
        "reaction_ms": reaction_ms
    }
    response = requests.post(url, json=payload)
    return response.json()

# Send 8 trial data
for trial in range(1, 9):
    reaction_time = 800 + trial * 50  # Example
    result = send_fatigue_data(
        nik="123456",
        nama="John Doe",
        pt="PT ABC",
        mode="normal",
        trial=trial,
        reaction_ms=reaction_time
    )
    print(f"Trial {trial}: {result}")
    time.sleep(2)
```

---

## 📊 Database Views untuk Analytics

### View 1: ringkasan_kelelahan
Akses statistik kelelahan per user:
```sql
SELECT * FROM ringkasan_kelelahan;
```

### View 2: ringkasan_sensor_harian
Akses statistik sensor per hari:
```sql
SELECT * FROM ringkasan_sensor_harian;
```

### View 3: dashboard_utama
Data untuk dashboard:
```sql
SELECT * FROM dashboard_utama;
```

---

## ✅ Checklist Deployment

- [ ] Database schema sudah di-create di Supabase
- [ ] `.env.local` sudah diisi dengan credentials
- [ ] `npm install` selesai tanpa error
- [ ] `npm run dev` berjalan di localhost:3000
- [ ] Dashboard accessible dan menampilkan
- [ ] Sensor endpoint tested & berfungsi
- [ ] Fatigue endpoint tested & berfungsi
- [ ] Data muncul di Supabase tables
- [ ] Real-time subscription aktif
- [ ] Production build: `npm run build` sukses

---

## 🆘 Troubleshooting

| Issue | Solusi |
|-------|--------|
| Database connection error | Check `.env.local` credentials |
| Sensor data tidak tersimpan | Verify RLS policies di Supabase |
| Real-time updates tidak aktif | Ensure Realtime enabled di Supabase |
| API returns 400 | Check request payload format |
| Chart kosong | Pastikan data sudah di-insert ke DB |

---

**Happy monitoring! 🎉**
