# Quick Start Checklist

Checklist cepat untuk mengatur dan menjalankan IoT Data Logger.

## ✅ Pre-Setup

- [ ] Install Node.js v18+ dan npm
- [ ] Memiliki akun Supabase (gratis di supabase.com)
- [ ] Code editor (VS Code recommended)

## ✅ Supabase Setup

- [ ] Create new project di app.supabase.com
- [ ] Tunggu project selesai dibuat (~2-3 menit)
- [ ] Copy Project URL
- [ ] Copy Anon Key
- [ ] Buka SQL Editor dan paste schema (dari SETUP.md)
- [ ] Jalankan SQL untuk membuat tabel `sensor_logs`
- [ ] Verify tabel muncul di Database section

## ✅ Project Setup

- [ ] Clone atau buka project
- [ ] Jalankan `npm install`
- [ ] Edit file `.env.local`:
  ```
  NEXT_PUBLIC_SUPABASE_URL=<paste_url>
  NEXT_PUBLIC_SUPABASE_ANON_KEY=<paste_key>
  ```
- [ ] Verify dependencies installed dengan `npm list`

## ✅ Verification

- [ ] Jalankan `npm run dev`
- [ ] Buka http://localhost:3000
- [ ] Dashboard muncul (mungkin kosong data dulu)
- [ ] Tidak ada error di console

## ✅ Testing

- [ ] Test API dengan cURL:
  ```bash
  curl -X POST http://localhost:3000/api/sensor \
    -H "Content-Type: application/json" \
    -d '{"sensor_value": 42.5}'
  ```
- [ ] Lihat response: `"success": true`
- [ ] Cek Supabase: data muncul di tabel `sensor_logs`
- [ ] Refresh dashboard: data muncul di tabel dan chart

## ✅ Sensor Integration

- [ ] Choose hardware: ESP32, Arduino, Raspberry Pi
- [ ] Install required libraries (lihat MICROCONTROLLER_EXAMPLES.md)
- [ ] Copy contoh kode untuk hardware Anda
- [ ] Update WiFi credentials dan server URL
- [ ] Upload ke hardware
- [ ] Monitor Serial output
- [ ] Verify data masuk ke Supabase

## ✅ Production Ready

- [ ] Deploy frontend ke Vercel/Netlify
- [ ] Set environment variables di hosting platform
- [ ] Setup domain/SSL certificate
- [ ] Test endpoint dengan domain (bukan localhost)
- [ ] Setup monitoring dan alerts (optional)
- [ ] Configure sensor untuk mengirim ke production URL

## 📞 Need Help?

Baca dokumentasi:
- `SETUP.md` - Setup lengkap dan troubleshooting
- `DATABASE_SCHEMA.md` - Schema reference
- `MICROCONTROLLER_EXAMPLES.md` - Contoh kode untuk berbagai platform
- `README_IOT.md` - Overview project

---

**Estimated time to complete**: 30-45 minutes
