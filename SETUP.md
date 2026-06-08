# IoT Data Logger - Setup Guide

Panduan lengkap untuk setup dan menjalankan sistem IoT Data Logger dengan Supabase dan Next.js.

## 📋 Daftar Isi
1. [Prasyarat](#prasyarat)
2. [Setup Supabase](#setup-supabase)
3. [Setup Project](#setup-project)
4. [Konfigurasi Environment](#konfigurasi-environment)
5. [Menjalankan Aplikasi](#menjalankan-aplikasi)
6. [Testing API](#testing-api)
7. [Struktur Proyek](#struktur-proyek)

---

## 🔧 Prasyarat

- Node.js v18+ dan npm/yarn
- Akun Supabase (gratis di https://app.supabase.com)
- Git (opsional)

---

## 🚀 Setup Supabase

### 1. Buat Project Baru di Supabase

1. Kunjungi [https://app.supabase.com](https://app.supabase.com) dan login
2. Klik "New project"
3. Pilih organisasi dan isi detail project:
   - **Project name**: `iot-data-logger` (atau nama lain sesuai pilihan)
   - **Database Password**: Buat password yang kuat
   - **Region**: Pilih region terdekat (misal: Southeast Asia)
4. Tunggu project selesai dibuat (±2-3 menit)

### 2. Buat Tabel `sensor_logs`

Setelah project selesai dibuat, ikuti langkah ini:

1. Buka **SQL Editor** di sidebar kiri
2. Klik "New Query"
3. Copy-paste SQL berikut:

```sql
-- Create sensor_logs table
CREATE TABLE sensor_logs (
  id BIGSERIAL PRIMARY KEY,
  sensor_value NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()) NOT NULL
);

-- Create index untuk query yang lebih cepat
CREATE INDEX idx_sensor_logs_created_at ON sensor_logs(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE sensor_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public READ access
CREATE POLICY "allow_read_sensor_logs"
ON sensor_logs
FOR SELECT
TO PUBLIC
USING (true);

-- Policy: Allow public INSERT access
CREATE POLICY "allow_insert_sensor_logs"
ON sensor_logs
FOR INSERT
TO PUBLIC
WITH CHECK (true);
```

4. Klik "Run" atau tekan `Ctrl+Enter`
5. Tunggu tabel berhasil dibuat

### 3. Dapatkan Credentials Supabase

1. Buka menu **Settings** → **API**
2. Copy nilai berikut:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Anon Key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 📦 Setup Project

### 1. Install Dependencies

Jalankan perintah berikut di terminal:

```bash
npm install
# atau jika menggunakan yarn
yarn install
```

Dependencies yang akan diinstall:
- `@supabase/supabase-js` - Client library untuk Supabase
- `recharts` - Library untuk visualisasi data
- TypeScript, Tailwind CSS, dan ESLint (sudah ada)

### 2. Konfigurasi Environment

#### A. File `.env.local`

Buat atau edit file `.env.local` di root project (sudah ada template):

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here-very-long-string
```

**Ganti nilai di atas dengan credentials Supabase Anda yang sebenarnya.**

⚠️ **PENTING**:
- Jangan commit file `.env.local` ke git
- File ini hanya untuk local development
- Untuk production, gunakan environment variables melalui platform hosting (Vercel, Netlify, dll)

#### B. Konfigurasi di File

Struktur file konfigurasi Supabase:

```
lib/
├── supabase.ts          ← Client Supabase
```

---

## ▶️ Menjalankan Aplikasi

### 1. Development Mode

Jalankan development server:

```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000`

### 2. Build untuk Production

```bash
npm run build
npm start
```

---

## 🧪 Testing API

### Endpoint: POST `/api/sensor`

Kirim data sensor ke endpoint ini.

#### Menggunakan cURL:

```bash
curl -X POST http://localhost:3000/api/sensor \
  -H "Content-Type: application/json" \
  -d '{"sensor_value": 42.5}'
```

#### Menggunakan JavaScript/Fetch:

```javascript
const response = await fetch('/api/sensor', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    sensor_value: 42.5,
  }),
});

const result = await response.json();
console.log(result);
```

#### Menggunakan Python (untuk ESP32/Arduino):

```python
import requests
import json

url = "http://your-domain.com/api/sensor"
headers = {"Content-Type": "application/json"}
payload = {"sensor_value": 35.2}

response = requests.post(url, json=payload, headers=headers)
print(response.json())
```

#### Menggunakan Arduino/ESP32:

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "http://your-domain.com/api/sensor";

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected");
}

void loop() {
  if (WiFi.connected()) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");
    
    // Baca sensor value (contoh)
    float sensorValue = analogRead(A0) / 10.0;
    
    String payload = "{\"sensor_value\": " + String(sensorValue) + "}";
    int httpResponseCode = http.POST(payload);
    
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println(httpResponseCode);
      Serial.println(response);
    }
    http.end();
  }
  
  delay(5000); // Kirim setiap 5 detik
}
```

#### Response Sukses (201):

```json
{
  "success": true,
  "message": "Data sensor berhasil disimpan",
  "data": [
    {
      "id": 1,
      "sensor_value": 42.5,
      "created_at": "2026-06-08T10:30:45.123Z"
    }
  ]
}
```

#### Response Error (400):

```json
{
  "error": "Invalid payload. sensor_value must be a number."
}
```

---

## 📁 Struktur Proyek

```
my-app/
├── app/
│   ├── api/
│   │   └── sensor/
│   │       └── route.ts          ← API endpoint POST /api/sensor
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  ← Main page dengan SensorDashboard
├── components/
│   └── SensorDashboard.tsx        ← Dashboard component (tabel + chart)
├── lib/
│   └── supabase.ts               ← Supabase client configuration
├── public/
├── .env.example                  ← Template environment variables
├── .env.local                    ← Local environment variables (gitignored)
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── SETUP.md                      ← File ini
```

---

## 🎯 Features & Functionalities

### Dashboard (`/app/page.tsx`)

✅ **Summary Card**:
- Total records
- Latest sensor value
- Average value
- Last update timestamp

✅ **Line Chart** (menggunakan Recharts):
- Visualisasi sensor values over time
- Interactive tooltips
- Responsive design

✅ **Data Table**:
- Display all sensor logs
- Real-time updates via Supabase subscription
- Paginated display (latest 100 records)

### API Endpoint (`/api/sensor`)

✅ **POST /api/sensor**:
- Accept JSON payload: `{ "sensor_value": number }`
- Validate input
- Store to Supabase `sensor_logs` table
- Return success/error response
- Automatic timestamp

---

## 🔒 Security Notes

1. **RLS (Row Level Security)** sudah enabled di Supabase
2. **Anon Key** aman untuk client-side (public key)
3. Server-side requests bisa menggunakan Service Role Key (untuk admin operations)
4. Jangan expose Service Role Key di client-side
5. Validate semua input di server

---

## 📊 Monitoring & Debugging

### Cek Data di Supabase

1. Buka Supabase Dashboard
2. Pilih table `sensor_logs`
3. Lihat semua records yang ter-insert

### Browser Console

Buka F12 → Console untuk melihat error messages dan logs

### Server Logs

Lihat terminal tempat `npm run dev` berjalan

---

## 🚀 Deployment

### Deploy ke Vercel (Recommended)

1. Push code ke GitHub
2. Buka [vercel.com](https://vercel.com)
3. Import GitHub repository
4. Set environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy!

### Deploy ke Netlify

Sama seperti Vercel, tapi pilih Netlify sebagai platform.

---

## 🆘 Troubleshooting

### Error: "Missing Supabase environment variables"

**Solusi**: Pastikan file `.env.local` sudah diisi dengan credentials yang benar.

### Error: "Database error: permission denied"

**Solusi**: Pastikan RLS policies sudah diatur dengan benar (lihat bagian "Buat Tabel")

### Chart tidak muncul

**Solusi**: 
- Pastikan data sudah ada di database
- Refresh halaman
- Cek browser console untuk error

### Real-time updates tidak bekerja

**Solusi**:
- Pastikan Supabase Realtime sudah enabled
- Cek connection di browser DevTools → Network

---

## 📚 Dokumentasi Tambahan

- [Supabase Docs](https://supabase.com/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [Recharts Docs](https://recharts.org)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

---

**Happy coding! 🎉**
