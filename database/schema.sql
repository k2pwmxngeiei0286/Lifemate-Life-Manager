-- =============================================================================
-- Lifemate Life Manager — Relational Database Schema (PostgreSQL / ANSI SQL)
-- หมายเหตุ (Rule 8): ไฟล์นี้เตรียมไว้ให้ผู้ใช้งานนำไปรันในฐานข้อมูลด้วยตนเองเท่านั้น
-- อ้างอิงมาตรฐาน: MarkDown/SQLCodingGuide.md
-- =============================================================================

-- 1. ตารางผู้ใช้งาน (รองรับหน้า Panda Login, โปรไฟล์ และภาษาที่ตั้งไว้)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT UNIQUE,
    password_hash TEXT NOT NULL, -- ต้องเก็บค่า Hash จาก bcrypt / Argon2 เท่านั้น (ห้ามเก็บ Plaintext)
    display_name TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
    preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'th')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. ตารางจัดการ Session / Refresh Token ของผู้ใช้
CREATE TABLE IF NOT EXISTS user_sessions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id
    ON user_sessions (user_id);

-- 3. ตารางกิจกรรมและนัดหมายในปฏิทิน (ตรงกับ EventItem)
CREATE TABLE IF NOT EXISTS events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    event_type TEXT NOT NULL CHECK (
        event_type IN ('personal', 'health', 'work', 'celebration')
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_user_date
    ON events (user_id, event_date, event_time);

-- 4. ตารางการ์ดบันทึกย่อ 4 สี (ตรงกับ Note)
CREATE TABLE IF NOT EXISTS notes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT '',
    color TEXT NOT NULL DEFAULT 'pink' CHECK (
        color IN ('pink', 'yellow', 'lavender', 'mint')
    ),
    note_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notes_user_created
    ON notes (user_id, created_at DESC);

-- 5. ตารางรายการสิ่งที่ต้องทำ / My intentions (ตรงกับ Todo)
CREATE TABLE IF NOT EXISTS todos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_todos_user_done
    ON todos (user_id, done, created_at);

-- 6. ตารางรายรับ-รายจ่าย (ตรงกับ Transaction)
-- ใช้ NUMERIC(12, 2) แทน Float เพื่อป้องกันทศนิยมคลาดเคลื่อนทางบัญชี
CREATE TABLE IF NOT EXISTS transactions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    transaction_date DATE NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('income', 'expense')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_date
    ON transactions (user_id, transaction_date DESC, id DESC);

-- 7. ตารางประวัติแชตกับผู้ช่วย Lumi (ตรงกับ Message)
CREATE TABLE IF NOT EXISTS assistant_messages (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender TEXT NOT NULL CHECK (sender IN ('ai', 'user')),
    text TEXT NOT NULL,
    action_label TEXT,
    created_ref_kind TEXT CHECK (created_ref_kind IN ('expense', 'todo', 'event')),
    created_ref_id BIGINT,
    reverted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (
        (created_ref_kind IS NULL AND created_ref_id IS NULL)
        OR (created_ref_kind IS NOT NULL AND created_ref_id IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_assistant_messages_user_created
    ON assistant_messages (user_id, created_at, id);

-- 8. ตารางเก็บสถานะการปิดแจ้งเตือนรายผู้ใช้
CREATE TABLE IF NOT EXISTS dismissed_notifications (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_key TEXT NOT NULL,
    dismissed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, notification_key)
);

-- =============================================================================
-- ตัวอย่างการเพิ่มผู้ใช้เริ่มต้น (ให้ผู้ใช้สร้างค่า password_hash จาก bcrypt/Argon2 แล้วนำมารันเอง)
-- INSERT INTO users (username, email, password_hash, display_name, plan, preferred_language)
-- VALUES ('avery', 'avery@example.com', '<BCRYPT_OR_ARGON2_HASH>', 'Avery Morgan', 'free', 'en');
-- =============================================================================
