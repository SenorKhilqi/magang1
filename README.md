# 🚀 IoT + Work Fatigue Monitoring System

Sistem terintegrasi untuk **Real-time IoT Sensor Data Logging** dan **Work Fatigue Monitoring** menggunakan Next.js 16, Supabase, dan Recharts.

## ✨ Features

### 📊 IoT Sensor Data Logger
- Real-time sensor data ingestion dari IoT devices (ESP32, Arduino)
- Data visualization dengan interactive line charts
- Historical data tracking dan analytics
- API endpoint untuk sensor data

### 😴 Work Fatigue Monitoring
- Reaction time testing (8 trials)
- Automatic fatigue level determination
- Performance tracking dan trends
- API endpoint untuk fatigue data

### 📈 Unified Dashboard
- Dual-tab interface (Sensor Data & Work Fatigue)
- Real-time updates via Supabase subscriptions
- Summary statistics dan analytics
- Responsive design untuk mobile

## 🎯 Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: Supabase (PostgreSQL)
- **Visualization**: Recharts
- **Real-time**: Supabase Realtime Subscriptions
- **API**: Next.js Route Handlers

## 📦 Quick Start

### 1. Clone & Install

```bash
git clone <repo-url>
cd my-app
npm install
```

### 2. Setup Supabase

1. Buka https://app.supabase.com
2. Create new project
3. Buka SQL Editor → New Query
4. Copy-paste isi `database.sql`
5. Click Run

### 3. Configure Environment

```bash
# Copy template
cp .env.example .env.local

# Edit .env.local dengan credentials Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run Development Server

```bash
npm run dev
```

Buka http://localhost:3000 di browser Anda.

## 🔌 API Endpoints

### Sensor Endpoint: `POST /api/sensor`

Kirim data sensor IoT:

```bash
curl -X POST http://localhost:3000/api/sensor \
  -H "Content-Type: application/json" \
  -d '{"sensor_value": 35.5, "sensor_type": "temperature"}'
```

### Fatigue Endpoint: `POST /api/fatigue`

Kirim data work fatigue:

```bash
curl -X POST http://localhost:3000/api/fatigue \
  -H "Content-Type: application/json" \
  -d '{
    "nik": "123456",
    "nama": "John Doe",
    "pt": "PT ABC",
    "mode": "normal",
    "trial": 1,
    "reaction_ms": 850
  }'
```

## 📚 Documentation

| File | Deskripsi |
|------|-----------|
| [SYSTEM_SUMMARY.md](./SYSTEM_SUMMARY.md) | Overview sistem & status |
| [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) | API & integration guide ⭐ |
| [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) | Step-by-step checklist |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | Database reference |
| [MICROCONTROLLER_EXAMPLES.md](./MICROCONTROLLER_EXAMPLES.md) | Hardware code examples |
| [database.sql](./database.sql) | SQL schema untuk Supabase |

## 🧪 Testing

### Postman Collection

Import `IoT_Data_Logger.postman_collection.json` untuk pre-configured requests:

- Sensor data endpoints
- Fatigue data endpoints
- Batch testing scenarios
- Error handling tests

### Manual Testing

1. Dashboard: http://localhost:3000
2. Send data via curl/Postman
3. Verify di database & dashboard

## 🚀 Deployment

### Vercel (Recommended)

1. Push code ke GitHub
2. Connect repo di vercel.com
3. Set environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

### Netlify / Other Platforms

Follow platform-specific deployment guides untuk set env variables.

## 📱 Hardware Integration

### ESP32 Example

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

void sendSensorData(float value) {
  HTTPClient http;
  http.begin("https://your-domain.com/api/sensor");
  http.addHeader("Content-Type", "application/json");
  
  String json = "{\"sensor_value\": " + String(value) + "}";
  http.POST(json);
  http.end();
}
```

Lihat `MICROCONTROLLER_EXAMPLES.md` untuk lengkap examples.

## 📊 Database Schema

### Tables

| Table | Purpose |
|-------|---------|
| `users` | Master pengguna/karyawan |
| `sensor_logs` | Data sensor IoT |
| `data_kelelahan` | Work fatigue test results |
| `sensor_fatigue_mapping` | Integrasi data sensor & fatigue |

### Views

| View | Purpose |
|------|---------|
| `ringkasan_kelelahan` | Summary fatigue per user |
| `ringkasan_sensor_harian` | Daily sensor statistics |
| `dashboard_utama` | Dashboard aggregated data |
| `statistik_lengkap_sistem` | System-wide statistics |

## ✅ Verification Checklist

- [ ] Database created di Supabase
- [ ] `.env.local` configured dengan credentials
- [ ] `npm install` completed
- [ ] `npm run dev` running
- [ ] Dashboard accessible di localhost:3000
- [ ] API endpoints tested & working
- [ ] Sample data inserted & visible
- [ ] Real-time updates working
- [ ] Ready for production

## 🆘 Troubleshooting

**Database connection error:**
→ Check `.env.local` credentials

**API returns 400:**
→ Check request payload format (lihat INTEGRATION_GUIDE.md)

**Dashboard blank:**
→ Open browser console untuk error details

**Real-time not updating:**
→ Enable Realtime di Supabase Settings

**Build fails:**
→ Run `npm install` lagi

## 📞 Support

Baca dokumentasi di folder ini:
- Specific issue? → INTEGRATION_GUIDE.md
- Setup problems? → DEPLOYMENT_CHECKLIST.md  
- Database help? → DATABASE_SCHEMA.md
- Hardware help? → MICROCONTROLLER_EXAMPLES.md

## 📝 Project Structure

```
my-app/
├── app/
│   ├── api/
│   │   ├── sensor/route.ts
│   │   └── fatigue/route.ts
│   ├── page.tsx
│   └── layout.tsx
├── components/
│   └── SensorDashboard.tsx
├── lib/
│   └── supabase.ts
├── database.sql
├── package.json
└── [documentation files]
```

## 🎓 Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Recharts Documentation](https://recharts.org)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 📄 License

MIT

## 👨‍💻 Author

Created: 2026-06-08

---

**Ready to deploy? 🚀**

Mulai dengan: [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)
