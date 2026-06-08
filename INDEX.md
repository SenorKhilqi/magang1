# 📚 IoT Data Logger - Documentation Index

Panduan lengkap dan dokumentasi proyek IoT Data Logger.

## 🚀 Start Here

**Jika ini pertama kali Anda membuka proyek, baca dalam urutan ini:**

1. **[QUICKSTART.md](./QUICKSTART.md)** ⚡
   - Checklist cepat untuk setup
   - 30-45 menit ke production
   - Best untuk yang ingin langsung coba

2. **[README_IOT.md](./README_IOT.md)** 📖
   - Overview project
   - Features & tech stack
   - Quick reference

3. **[SETUP.md](./SETUP.md)** 🔧
   - Setup Supabase lengkap
   - Konfigurasi environment
   - Detailed troubleshooting

---

## 📋 Dokumentasi Lengkap

### For Frontend Developers

- **[app/page.tsx](./app/page.tsx)** - Dashboard utama
  - Real-time data fetching
  - Metadata dan layout

- **[components/SensorDashboard.tsx](./components/SensorDashboard.tsx)** - Dashboard component
  - Summary cards (total, latest, average)
  - Line chart dengan Recharts
  - Data table dengan real-time subscription
  - ~300 lines, well-commented

- **[app/layout.tsx](./app/layout.tsx)** - Root layout
  - Metadata setup
  - Global styles

- **[app/globals.css](./app/globals.css)** - Global styles
  - Tailwind CSS configuration
  - Custom utilities

### For Backend/API Developers

- **[app/api/sensor/route.ts](./app/api/sensor/route.ts)** - API endpoint
  - POST /api/sensor handler
  - Input validation
  - Supabase insert
  - Error handling

- **[lib/supabase.ts](./lib/supabase.ts)** - Supabase client
  - Client initialization
  - Environment variables validation

### For Database Administrators

- **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)** 🗄️
  - Tabel schema lengkap
  - RLS policies
  - Query examples
  - Performance optimization
  - Data migration tips
  - Index strategy

### For Embedded/IoT Engineers

- **[MICROCONTROLLER_EXAMPLES.md](./MICROCONTROLLER_EXAMPLES.md)** 🔌
  - ESP32 Arduino IDE example (production-ready)
  - Arduino UNO + Ethernet Shield
  - Python untuk Raspberry Pi
  - Testing dengan cURL/Postman
  - Troubleshooting guide

- **[IoT_Data_Logger.postman_collection.json](./IoT_Data_Logger.postman_collection.json)** - Postman collection
  - Pre-configured requests
  - Valid & invalid test cases
  - Batch testing
  - Import ke Postman: Ctrl+I atau File → Import

### Configuration

- **[.env.example](./.env.example)** - Template environment
  - Copy ke `.env.local`
  - Isi dengan credentials Supabase

- **[.env.local](./.env.local)** - Local environment (gitignored)
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

- **[package.json](./package.json)** - Dependencies
  - Next.js 16
  - React 19
  - @supabase/supabase-js
  - recharts
  - Tailwind CSS 4
  - TypeScript 5

### Project Files

- **[tsconfig.json](./tsconfig.json)** - TypeScript config
- **[next.config.ts](./next.config.ts)** - Next.js config
- **[tailwind.config.mjs](./tailwind.config.mjs)** - Tailwind config
- **[postcss.config.mjs](./postcss.config.mjs)** - PostCSS config
- **[eslint.config.mjs](./eslint.config.mjs)** - ESLint config

---

## 🎯 Quick Commands

```bash
# Setup
npm install

# Development
npm run dev              # Start dev server (localhost:3000)

# Building
npm run build           # Build for production
npm start               # Start production server

# Linting
npm run lint            # Run ESLint
```

---

## 📂 Folder Structure

```
my-app/
├── app/                          # Next.js App Router
│   ├── api/sensor/route.ts       # POST /api/sensor endpoint
│   ├── page.tsx                  # Dashboard page
│   ├── layout.tsx                # Root layout
│   └── globals.css               # Global styles
├── components/
│   └── SensorDashboard.tsx        # Main dashboard component
├── lib/
│   └── supabase.ts               # Supabase client setup
├── public/                        # Static files
├── .env.local                    # Environment variables
├── .env.example                  # Environment template
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── next.config.ts                # Next.js config
├── tailwind.config.mjs           # Tailwind config
├── postcss.config.mjs            # PostCSS config
├── eslint.config.mjs             # ESLint config
├── .gitignore                    # Git ignore rules
├── QUICKSTART.md                 # ⭐ Start here!
├── SETUP.md                      # Full setup guide
├── DATABASE_SCHEMA.md            # Database reference
├── MICROCONTROLLER_EXAMPLES.md   # Hardware examples
├── README_IOT.md                 # Project overview
├── IoT_Data_Logger.postman_collection.json  # API testing
└── INDEX.md                      # File ini
```

---

## 🔄 Workflow

### First-Time Setup
1. Read [QUICKSTART.md](./QUICKSTART.md)
2. Create Supabase project (follow [SETUP.md](./SETUP.md))
3. Configure `.env.local`
4. Run `npm install && npm run dev`
5. Test API with Postman collection
6. Verify data in dashboard

### Adding a New Sensor
1. Use existing ESP32/Arduino code from [MICROCONTROLLER_EXAMPLES.md](./MICROCONTROLLER_EXAMPLES.md)
2. Update WiFi credentials and server URL
3. Upload to hardware
4. Monitor data in dashboard
5. Verify at [http://localhost:3000](http://localhost:3000)

### Deploying to Production
1. Deploy frontend to Vercel/Netlify
2. Set environment variables in hosting platform
3. Update sensor code to use production domain
4. Deploy sensors
5. Monitor from dashboard

### Monitoring & Debugging
- View logs: Supabase Dashboard → Database → sensor_logs
- Test API: Use Postman collection
- Frontend errors: Browser DevTools F12
- Real-time issues: Check Supabase Realtime connection

---

## 🆘 Troubleshooting

| Issue | Docs | Solution |
|-------|------|----------|
| Setup problems | [SETUP.md - Troubleshooting](./SETUP.md#-troubleshooting) | Common issues & fixes |
| Database errors | [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | Schema reference |
| Hardware connectivity | [MICROCONTROLLER_EXAMPLES.md - Troubleshooting](./MICROCONTROLLER_EXAMPLES.md#-troubleshooting) | MCU-specific fixes |
| Missing env vars | [SETUP.md - Konfigurasi Environment](./SETUP.md#-konfigurasi-environment) | How to get credentials |

---

## 🎓 Learning Resources

### For Next.js/TypeScript
- [Next.js 16 Docs](https://nextjs.org/docs)
- [React 19 Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### For Database/Backend
- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Supabase Realtime](https://supabase.com/docs/guides/realtime)

### For Frontend/Visualization
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Recharts Documentation](https://recharts.org)

### For IoT/Embedded
- [ESP32 Arduino Core](https://github.com/espressif/arduino-esp32)
- [Arduino Documentation](https://www.arduino.cc/en/Documentation)
- [Raspberry Pi Documentation](https://www.raspberrypi.com/documentation/)

---

## 📞 Getting Help

1. **Check troubleshooting guide** → Most issues sudah covered
2. **Search documentation** → Use Ctrl+F dalam markdown files
3. **Test with Postman** → Verify API works
4. **Check browser console** → Frontend errors
5. **Check Supabase logs** → Database issues
6. **Read example code** → MICROCONTROLLER_EXAMPLES.md

---

## ✅ Checklist Sebelum Deploy

- [ ] `.env.local` sudah configured dengan credentials
- [ ] `npm install` selesai tanpa error
- [ ] `npm run dev` berjalan di localhost:3000
- [ ] Dashboard menampilkan (walaupun tanpa data)
- [ ] API endpoint tested dengan Postman
- [ ] Data muncul di Supabase database
- [ ] Real-time subscription berfungsi
- [ ] Sensor code tested & berjalan
- [ ] ESLint passing: `npm run lint`
- [ ] Produksi: `npm run build` sukses

---

## 📝 File Sizes & Status

| File | Type | Size | Status |
|------|------|------|--------|
| SETUP.md | Documentation | ~15KB | ✅ Complete |
| DATABASE_SCHEMA.md | Reference | ~8KB | ✅ Complete |
| MICROCONTROLLER_EXAMPLES.md | Guide | ~12KB | ✅ Complete |
| SensorDashboard.tsx | Component | ~8KB | ✅ Complete |
| route.ts | API | ~2KB | ✅ Complete |
| supabase.ts | Config | <1KB | ✅ Complete |

---

## 🎉 Success Criteria

✅ Project sudah successfully set up ketika:
- Dashboard load tanpa error
- API endpoint respond dengan 201
- Data masuk ke Supabase
- Chart menampilkan data
- Real-time subscription aktif

Setelah itu, Anda siap untuk:
- 🚀 Deploy ke production
- 📡 Connect hardware sensors
- 📊 Monitor data in real-time
- 🔍 Analyze trends & patterns

---

**Last Updated**: June 8, 2026

Happy coding! 🚀
