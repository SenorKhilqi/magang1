# IoT Data Logger System

Sistem logging dan visualisasi data sensor real-time menggunakan Next.js 16, Supabase, dan Recharts.

## ✨ Features

- 📊 **Real-time Dashboard** dengan grafik dan statistik
- 🔄 **Live Updates** menggunakan Supabase Realtime Subscriptions
- 📈 **Line Chart Visualization** untuk trend analysis
- 📋 **Data Table** dengan sorting dan pagination
- 🚀 **API Endpoint** untuk terima data dari mikrokontroler (ESP32, Arduino)
- 🎨 **Beautiful UI** dengan Tailwind CSS
- 🔒 **Secure** dengan RLS policies

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Supabase

Ikuti panduan di [SETUP.md](./SETUP.md) untuk:
- Membuat project Supabase
- Membuat tabel `sensor_logs`
- Mendapatkan credentials

### 3. Configure Environment

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── sensor/route.ts      # POST endpoint untuk sensor data
│   ├── page.tsx                 # Main dashboard page
│   ├── layout.tsx               # Root layout
│   └── globals.css              # Global styles
├── components/
│   └── SensorDashboard.tsx       # Dashboard component
├── lib/
│   └── supabase.ts              # Supabase client
├── .env.local                   # Environment variables
├── SETUP.md                     # Setup guide
└── DATABASE_SCHEMA.md           # Database schema reference
```

## 📡 API Usage

### POST /api/sensor

Kirim data sensor ke endpoint ini.

**Request:**
```json
{
  "sensor_value": 42.5
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Data sensor berhasil disimpan",
  "data": [{"id": 1, "sensor_value": 42.5, "created_at": "..."}]
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/sensor \
  -H "Content-Type: application/json" \
  -d '{"sensor_value": 35.2}'
```

## 🔧 Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: Supabase (PostgreSQL)
- **Charts**: Recharts
- **API**: Next.js Route Handlers

## 📚 Documentation

- [SETUP.md](./SETUP.md) - Panduan setup lengkap
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - Referensi schema database

## 🎯 Next Steps

1. Setup Supabase (ikuti SETUP.md)
2. Konfigurasi `.env.local`
3. Jalankan `npm install` dan `npm run dev`
4. Test endpoint `/api/sensor` dengan cURL atau Postman
5. Deploy ke Vercel atau platform lainnya

## 📞 Support

Untuk troubleshooting, lihat bagian "Troubleshooting" di [SETUP.md](./SETUP.md)

---

**Happy coding! 🚀**
