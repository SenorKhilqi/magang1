-- =====================================================
-- WORK FATIGUE MONITORING SYSTEM
-- ESP32 + SUPABASE + NEXT.JS
-- =====================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =====================================================
-- USERS
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nik VARCHAR(50) UNIQUE NOT NULL,
    nama TEXT NOT NULL,
    pt TEXT NOT NULL,
    email TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- FATIGUE SESSION
-- =====================================================

CREATE TABLE IF NOT EXISTS fatigue_sessions (
    id BIGSERIAL PRIMARY KEY,

    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    mode TEXT NOT NULL
        CHECK (mode IN ('Light', 'Sound', 'Random')),

    started_at TIMESTAMPTZ DEFAULT NOW(),

    completed_at TIMESTAMPTZ,

    avg_reaction_ms NUMERIC(10,2),

    fatigue_level TEXT,

    total_trials INTEGER DEFAULT 8
);

CREATE INDEX IF NOT EXISTS idx_fatigue_sessions_user
ON fatigue_sessions(user_id);

-- =====================================================
-- FATIGUE TRIALS
-- =====================================================

CREATE TABLE IF NOT EXISTS fatigue_trials (
    id BIGSERIAL PRIMARY KEY,

    session_id BIGINT NOT NULL
        REFERENCES fatigue_sessions(id)
        ON DELETE CASCADE,

    trial_number INTEGER NOT NULL
        CHECK (trial_number BETWEEN 1 AND 8),

    reaction_ms INTEGER NOT NULL,

    status TEXT GENERATED ALWAYS AS (
        CASE
            WHEN reaction_ms > 1000 THEN 'error'
            ELSE 'ok'
        END
    ) STORED,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trials_session
ON fatigue_trials(session_id);

-- =====================================================
-- SENSOR LOGS
-- =====================================================

CREATE TABLE IF NOT EXISTS sensor_logs (
    id BIGSERIAL PRIMARY KEY,

    sensor_type TEXT NOT NULL,

    sensor_value NUMERIC(10,2) NOT NULL,

    device_id TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sensor_created
ON sensor_logs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_sensor_type
ON sensor_logs(sensor_type);

-- =====================================================
-- SENSOR FATIGUE MAPPING
-- =====================================================

CREATE TABLE IF NOT EXISTS sensor_fatigue_mapping (
    id BIGSERIAL PRIMARY KEY,

    fatigue_session_id BIGINT
        REFERENCES fatigue_sessions(id)
        ON DELETE CASCADE,

    sensor_log_id BIGINT
        REFERENCES sensor_logs(id)
        ON DELETE CASCADE,

    correlation_score NUMERIC(5,2),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- FATIGUE SUMMARY VIEW
-- =====================================================

CREATE OR REPLACE VIEW fatigue_summary AS
SELECT
    u.nik,
    u.nama,
    u.pt,

    fs.id AS session_id,
    fs.mode,

    COUNT(ft.id) AS total_trial,

    AVG(ft.reaction_ms)::NUMERIC(10,2)
        AS avg_reaction_ms,

    MAX(ft.created_at)
        AS last_trial_time,

    CASE
        WHEN AVG(ft.reaction_ms) BETWEEN 150 AND 239
            THEN 'Normal'

        WHEN AVG(ft.reaction_ms) BETWEEN 240 AND 400
            THEN 'Low Fatigue'

        WHEN AVG(ft.reaction_ms) BETWEEN 401 AND 579
            THEN 'Moderate Fatigue'

        WHEN AVG(ft.reaction_ms) >= 580
            THEN 'High Fatigue'

        ELSE 'Invalid'
    END AS fatigue_level

FROM fatigue_sessions fs
JOIN users u
    ON u.id = fs.user_id
LEFT JOIN fatigue_trials ft
    ON ft.session_id = fs.id

GROUP BY
    u.nik,
    u.nama,
    u.pt,
    fs.id,
    fs.mode;

-- =====================================================
-- SENSOR DAILY SUMMARY
-- =====================================================

CREATE OR REPLACE VIEW sensor_daily_summary AS
SELECT
    DATE(created_at) AS tanggal,

    sensor_type,

    COUNT(*) AS total_data,

    AVG(sensor_value)::NUMERIC(10,2)
        AS rata_rata,

    MIN(sensor_value)::NUMERIC(10,2)
        AS minimum,

    MAX(sensor_value)::NUMERIC(10,2)
        AS maksimum

FROM sensor_logs

GROUP BY
    DATE(created_at),
    sensor_type;

-- =====================================================
-- DASHBOARD VIEW
-- =====================================================

CREATE OR REPLACE VIEW dashboard_view AS
SELECT
    u.nama,
    u.nik,
    u.pt,

    fs.mode,

    fs.avg_reaction_ms,

    fs.fatigue_level,

    fs.started_at,

    fs.completed_at

FROM fatigue_sessions fs
JOIN users u
    ON u.id = fs.user_id

ORDER BY fs.started_at DESC;

-- =====================================================
-- ENABLE RLS
-- =====================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE fatigue_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE fatigue_trials ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensor_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensor_fatigue_mapping ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLICIES USERS
-- =====================================================

DROP POLICY IF EXISTS users_select_policy ON users;

CREATE POLICY users_select_policy
ON users
FOR SELECT
USING (true);

DROP POLICY IF EXISTS users_insert_policy ON users;

CREATE POLICY users_insert_policy
ON users
FOR INSERT
WITH CHECK (true);

-- =====================================================
-- POLICIES FATIGUE SESSIONS
-- =====================================================

DROP POLICY IF EXISTS fatigue_sessions_select_policy
ON fatigue_sessions;

CREATE POLICY fatigue_sessions_select_policy
ON fatigue_sessions
FOR SELECT
USING (true);

DROP POLICY IF EXISTS fatigue_sessions_insert_policy
ON fatigue_sessions;

CREATE POLICY fatigue_sessions_insert_policy
ON fatigue_sessions
FOR INSERT
WITH CHECK (true);

-- =====================================================
-- POLICIES FATIGUE TRIALS
-- =====================================================

DROP POLICY IF EXISTS fatigue_trials_select_policy
ON fatigue_trials;

CREATE POLICY fatigue_trials_select_policy
ON fatigue_trials
FOR SELECT
USING (true);

DROP POLICY IF EXISTS fatigue_trials_insert_policy
ON fatigue_trials;

CREATE POLICY fatigue_trials_insert_policy
ON fatigue_trials
FOR INSERT
WITH CHECK (true);

-- =====================================================
-- POLICIES SENSOR LOGS
-- =====================================================

DROP POLICY IF EXISTS sensor_logs_select_policy
ON sensor_logs;

CREATE POLICY sensor_logs_select_policy
ON sensor_logs
FOR SELECT
USING (true);

DROP POLICY IF EXISTS sensor_logs_insert_policy
ON sensor_logs;

CREATE POLICY sensor_logs_insert_policy
ON sensor_logs
FOR INSERT
WITH CHECK (true);

-- =====================================================
-- DATA TESTING
-- =====================================================

INSERT INTO users (nik, nama, pt)
VALUES
('123456', 'John Doe', 'PT ABC')
ON CONFLICT (nik) DO NOTHING;