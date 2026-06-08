# IoT Data Logger Schema Reference

Dokumentasi lengkap schema dan konfigurasi database Supabase.

## 📊 Schema Tabel `sensor_logs`

### Struktur Tabel

| Column | Type | Constraints | Deskripsi |
|--------|------|-------------|-----------|
| `id` | BIGSERIAL | PRIMARY KEY | Unique identifier (auto-increment) |
| `sensor_value` | NUMERIC(10, 2) | NOT NULL | Nilai sensor (maks 99999999.99) |
| `created_at` | TIMESTAMP WITH TIME ZONE | NOT NULL DEFAULT NOW() | Waktu data tercatat (UTC) |

### SQL Create Statement

```sql
CREATE TABLE sensor_logs (
  id BIGSERIAL PRIMARY KEY,
  sensor_value NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()) NOT NULL
);
```

### Index

```sql
-- Index untuk query cepat berdasarkan timestamp
CREATE INDEX idx_sensor_logs_created_at ON sensor_logs(created_at DESC);
```

---

## 🔐 Row Level Security (RLS) Policies

### Policy 1: READ Access untuk Publik

```sql
CREATE POLICY "allow_read_sensor_logs"
ON sensor_logs
FOR SELECT
TO PUBLIC
USING (true);
```

**Deskripsi**: Semua user (termasuk anonymous) bisa membaca semua data.

### Policy 2: INSERT Access untuk Publik

```sql
CREATE POLICY "allow_insert_sensor_logs"
ON sensor_logs
FOR INSERT
TO PUBLIC
WITH CHECK (true);
```

**Deskripsi**: Semua user bisa insert data baru tanpa batasan.

---

## 📝 Contoh Data

### Insert Single Record

```sql
INSERT INTO sensor_logs (sensor_value)
VALUES (42.5);

-- Response akan otomatis menambahkan created_at dengan timestamp sekarang
```

### Insert Multiple Records

```sql
INSERT INTO sensor_logs (sensor_value)
VALUES 
  (35.2),
  (36.8),
  (37.5),
  (38.1),
  (39.2);
```

### Query Examples

#### Ambil 10 data terbaru

```sql
SELECT * FROM sensor_logs
ORDER BY created_at DESC
LIMIT 10;
```

#### Ambil data dalam 1 jam terakhir

```sql
SELECT * FROM sensor_logs
WHERE created_at >= NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;
```

#### Hitung rata-rata nilai sensor

```sql
SELECT 
  AVG(sensor_value) as average_value,
  MIN(sensor_value) as min_value,
  MAX(sensor_value) as max_value,
  COUNT(*) as total_records
FROM sensor_logs;
```

#### Hitung rata-rata per jam

```sql
SELECT 
  DATE_TRUNC('hour', created_at) as hour,
  AVG(sensor_value) as average_value,
  COUNT(*) as count
FROM sensor_logs
GROUP BY DATE_TRUNC('hour', created_at)
ORDER BY hour DESC;
```

---

## 🔧 Modifikasi Schema (Advanced)

### Tambah Kolom Unit/Tipe Sensor

Jika Anda ingin track tipe sensor, tambahkan kolom:

```sql
ALTER TABLE sensor_logs
ADD COLUMN sensor_type VARCHAR(50) DEFAULT 'temperature';

-- Update existing records
UPDATE sensor_logs
SET sensor_type = 'temperature'
WHERE sensor_type IS NULL;

-- Buat policy baru jika diperlukan
ALTER TABLE sensor_logs
ALTER COLUMN sensor_type SET NOT NULL;
```

### Tambah Kolom untuk Device ID

```sql
ALTER TABLE sensor_logs
ADD COLUMN device_id UUID UNIQUE;

-- Update RLS policy
CREATE POLICY "allow_insert_by_device"
ON sensor_logs
FOR INSERT
TO PUBLIC
WITH CHECK (device_id IS NOT NULL);
```

### Tambah Kolom untuk Location

```sql
ALTER TABLE sensor_logs
ADD COLUMN location VARCHAR(100);

CREATE INDEX idx_sensor_logs_location ON sensor_logs(location);
```

---

## 🗄️ Backup & Recovery

### Backup Manual

```bash
# Export data ke CSV dari Supabase UI
1. Buka Supabase Dashboard
2. Pilih table `sensor_logs`
3. Klik "Download as CSV"
```

### Restore dari SQL

```sql
-- Jika data terhapus, Supabase memiliki point-in-time recovery
-- Hubungi Supabase Support untuk restore
```

---

## 📈 Performance Optimization

### Recommended Indexes

```sql
-- Sudah ada
CREATE INDEX idx_sensor_logs_created_at ON sensor_logs(created_at DESC);

-- Tambahkan jika query sering filter by type
CREATE INDEX idx_sensor_logs_type ON sensor_logs(sensor_type);

-- Untuk search cepat dengan pagination
CREATE INDEX idx_sensor_logs_id ON sensor_logs(id DESC);
```

### Partitioning (untuk data sangat besar)

```sql
-- Partition berdasarkan bulan (untuk jutaan records)
CREATE TABLE sensor_logs_2026_06 PARTITION OF sensor_logs
FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');
```

---

## 🔄 Data Migration

### Migrasi dari Tabel Lama ke Baru

```sql
-- Jika Anda punya tabel lama, migrate data:
INSERT INTO sensor_logs (sensor_value, created_at)
SELECT 
  sensor_reading,
  recorded_at
FROM old_sensor_table;
```

---

## 📊 Statistics & Monitoring

### Total Records

```sql
SELECT COUNT(*) as total_records FROM sensor_logs;
```

### Storage Size

```sql
-- Di Supabase UI: Settings → Database → Storage
```

### Query Performance

```sql
-- Analyze query plan
EXPLAIN ANALYZE
SELECT * FROM sensor_logs
WHERE created_at >= NOW() - INTERVAL '1 day'
ORDER BY created_at DESC
LIMIT 100;
```

---

## ⚙️ Configuration Best Practices

1. **Naming Convention**:
   - Table names: `snake_case`, plural (`sensor_logs`)
   - Column names: `snake_case` (`sensor_value`, `created_at`)
   - Index names: `idx_[table]_[column]`

2. **Data Types**:
   - Temperature: NUMERIC(5,2) atau FLOAT
   - Integer counts: BIGINT
   - Timestamps: TIMESTAMP WITH TIME ZONE (always UTC)
   - Strings: VARCHAR(length)

3. **Indexes**:
   - Selalu index kolom yang sering di-filter
   - Index kolom yang sering di-sort (ORDER BY)
   - Hindari terlalu banyak index (slower writes)

4. **RLS Policies**:
   - Lebih baik RLS terlalu ketat daripada terlalu longgar
   - Test policies dengan different user roles
   - Log semua INSERT/UPDATE untuk audit

---

**Last Updated**: 2026-06-08
