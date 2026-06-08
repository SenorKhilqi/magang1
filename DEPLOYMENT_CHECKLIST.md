# ✅ Final Deployment Checklist

Gunakan checklist ini untuk memastikan sistem siap deploy.

---

## 📋 FASE 1: Database Setup

- [ ] Buka https://app.supabase.com
- [ ] Login / Create account
- [ ] Create new project
- [ ] Tunggu project selesai dibuat (2-3 menit)
- [ ] Buka **SQL Editor**
- [ ] Create **New Query**
- [ ] Copy semua kode dari `database.sql`
- [ ] Paste ke SQL editor
- [ ] Klik **Run** atau `Ctrl+Enter`
- [ ] Verifikasi: Lihat "Success" message
- [ ] Verifikasi: Tables muncul di Database section

**Tables yang harus ada:**
- [ ] `users`
- [ ] `sensor_logs`
- [ ] `data_kelelahan`
- [ ] `sensor_fatigue_mapping`

**Views yang harus ada:**
- [ ] `ringkasan_kelelahan`
- [ ] `ringkasan_sensor_harian`
- [ ] `ringkasan_sensor_perjam`
- [ ] `dashboard_utama`
- [ ] `statistik_lengkap_sistem`

---

## 🔑 FASE 2: Get Credentials

- [ ] Buka project di Supabase
- [ ] Klik **Settings** (bottom left)
- [ ] Buka **API** section
- [ ] Copy **Project URL** → simpan di `.env.local` sebagai `NEXT_PUBLIC_SUPABASE_URL`
- [ ] Copy **Anon Key** → simpan di `.env.local` sebagai `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Verify credentials tidak ada typo

**.env.local harus seperti ini:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...very-long-string...
```

---

## 💻 FASE 3: Local Development Setup

### Install Dependencies
- [ ] Buka terminal di project root
- [ ] Jalankan: `npm install`
- [ ] Tunggu sampai selesai (5-10 menit)
- [ ] Verifikasi: `npm list @supabase/supabase-js` → should show version
- [ ] Verifikasi: `npm list recharts` → should show version

### Verify Configuration
- [ ] `.env.local` sudah ada dan terisi
- [ ] File `database.sql` sudah di-execute di Supabase
- [ ] File `lib/supabase.ts` ada dan tidak ada error

### Run Development Server
- [ ] Terminal: `npm run dev`
- [ ] Verifikasi: Lihat "ready on http://localhost:3000"
- [ ] Buka browser: http://localhost:3000
- [ ] Verifikasi: Dashboard page muncul (tidak blank)
- [ ] Verifikasi: Lihat 2 tabs: "Sensor Data" dan "Work Fatigue"

---

## 🧪 FASE 4: Test API Endpoints

### Setup Postman
- [ ] Download Postman (postman.com)
- [ ] Buka Postman
- [ ] Klik **Import**
- [ ] Pilih file `IoT_Data_Logger.postman_collection.json`
- [ ] Verifikasi: Collection muncul dengan 2 folders (Sensor + Fatigue)

### Test Sensor Endpoint
- [ ] Di Postman: Expand "Sensor Data" folder
- [ ] Pilih "POST - Send Single Sensor Data"
- [ ] Klik **Send**
- [ ] Verifikasi response: `"success": true`
- [ ] Verifikasi: `"status": 201`
- [ ] Buka dashboard: Data harus muncul di tab Sensor Data

### Test Fatigue Endpoint
- [ ] Di Postman: Expand "Fatigue Monitoring" folder
- [ ] Pilih "POST - Send Fatigue Data (Trial 1)"
- [ ] Klik **Send**
- [ ] Verifikasi response: `"success": true`
- [ ] Verifikasi: `"status": 201`
- [ ] Buka dashboard: Data harus muncul di tab Work Fatigue

### Test Multiple Data
- [ ] Postman: "Batch Testing" folder
- [ ] Jalankan "Send 5 Sensor Data Points" (5x)
- [ ] Jalankan "Send 8 Trial Fatigue Data" (8x)
- [ ] Dashboard: Charts harus muncul dengan data

---

## 📊 FASE 5: Verify Dashboard

### Sensor Tab
- [ ] [ ] Sidebar visible dengan 3 cards (Total Records, Latest Value, Average)
- [ ] Chart ada dan tidak blank
- [ ] Chart menampilkan line dengan data points
- [ ] Data Table ada dengan 3-5 baris
- [ ] Timestamp format: "8/6/2026, 10:30:45" (sesuai locale)

### Fatigue Tab
- [ ] Sidebar visible dengan 3 cards (Total Tests, Errors, Avg Reaction)
- [ ] Bar chart ada dan tidak blank
- [ ] Data Table ada dengan columns: NIK, Nama, Trial, Reaction, Status
- [ ] Status badge: OK (hijau) atau ERROR (merah)

### Real-time Features
- [ ] Kirim data baru via Postman
- [ ] Lihat dashboard auto-update (tanpa refresh page)
- [ ] Data muncul di table paling atas (newest first)
- [ ] Chart update dengan data baru

---

## 🔍 FASE 6: Verify Database

### Check Supabase Tables
- [ ] Buka Supabase Dashboard
- [ ] **Database** → **public**
- [ ] Click `sensor_logs` → verifikasi data ada (3-5 rows)
- [ ] Click `data_kelelahan` → verifikasi data ada (8 rows)

### Check Views
- [ ] **SQL Editor** → **New Query**
- [ ] Copy-paste: `SELECT * FROM ringkasan_sensor_harian;`
- [ ] Klik **Run** → verifikasi hasil
- [ ] Copy-paste: `SELECT * FROM ringkasan_kelelahan;`
- [ ] Klik **Run** → verifikasi hasil

---

## 🚀 FASE 7: Production Build

- [ ] Terminal: `npm run build`
- [ ] Verifikasi: Lihat "compiled client successfully"
- [ ] Verifikasi: Tidak ada error (hanya warning OK)
- [ ] Terminal: `npm start`
- [ ] Buka browser: http://localhost:3000
- [ ] Verifikasi: Dashboard muncul dan berfungsi

---

## 🌐 FASE 8: Deploy ke Vercel (Optional tapi Recommended)

### Prepare GitHub
- [ ] Pastikan code sudah di-push ke GitHub
- [ ] Verify: `git status` → clean (no pending changes)

### Deploy
- [ ] Buka vercel.com
- [ ] Klik "New Project"
- [ ] Import GitHub repository
- [ ] Choose project settings
- [ ] Set **Environment Variables**:
  - [ ] `NEXT_PUBLIC_SUPABASE_URL=...`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`
- [ ] Klik **Deploy**
- [ ] Tunggu deploy selesai (2-5 menit)
- [ ] Buka live URL
- [ ] Verifikasi: Dashboard muncul
- [ ] Verifikasi: API endpoints berfungsi

### Test Production
- [ ] Postman: Update URL ke production domain
- [ ] Send test data
- [ ] Verify di production dashboard

---

## 📱 FASE 9: Hardware Integration (Optional)

### Untuk ESP32
- [ ] Copy code dari `MICROCONTROLLER_EXAMPLES.md`
- [ ] Update WiFi SSID & password
- [ ] Update server URL (localhost atau production)
- [ ] Upload ke ESP32
- [ ] Verify Serial monitor: menunjukkan connection success
- [ ] Verify: Data muncul di dashboard

### Untuk Python (Raspberry Pi)
- [ ] Install requests: `pip install requests`
- [ ] Copy code dari `MICROCONTROLLER_EXAMPLES.md`
- [ ] Update server URL
- [ ] Run: `python3 script.py`
- [ ] Verify: Data muncul di dashboard

---

## ✅ FASE 10: Final Verification

### Dashboard Functionality
- [ ] Sensor tab: Cards, Chart, Table semuanya berfungsi
- [ ] Fatigue tab: Cards, Chart, Table semuanya berfungsi
- [ ] Tab switching: Smooth transition
- [ ] Real-time: Auto-update ketika ada data baru
- [ ] Responsive: Good on mobile (test dengan DevTools)

### API Endpoints
- [ ] `/api/sensor` - POST working ✅
- [ ] `/api/fatigue` - POST working ✅
- [ ] Error handling - Return correct status codes ✅
- [ ] Validation - Reject invalid payloads ✅

### Database
- [ ] All tables created ✅
- [ ] All views working ✅
- [ ] RLS policies enabled ✅
- [ ] Data persisted correctly ✅

### Security
- [ ] `.env.local` gitignored ✅
- [ ] RLS policies restrict unauthorized access ✅
- [ ] No sensitive data in code ✅

---

## 🎉 SUCCESS CRITERIA

Sistem dianggap **READY** ketika:

✅ Database schema fully created di Supabase
✅ Both API endpoints respond correctly (200-201)
✅ Dashboard displays with data from both tables
✅ Real-time updates working
✅ Charts rendering properly
✅ All validation working
✅ No console errors
✅ Mobile responsive

---

## 📞 Jika Ada Masalah

| Issue | Solution | Docs |
|-------|----------|------|
| Database connection error | Check .env.local | INTEGRATION_GUIDE.md |
| API returns 400 | Check payload format | INTEGRATION_GUIDE.md |
| Dashboard blank | Check browser console | SETUP.md |
| Real-time not updating | Check Supabase Realtime | SETUP.md |
| Build fails | Run `npm install` | QUICKSTART.md |

---

## 📝 Notes

**Diisi oleh:** ____________  
**Tanggal Selesai:** ____________  
**Production URL:** ____________  
**Catatan:** 

```
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
```

---

**Status: ✅ READY FOR DEPLOYMENT**

Generated: 2026-06-08
