-- SQL скрипт для создания таблиц в Supabase
-- Выполните этот скрипт в SQL Editor вашей Supabase базы данных

-- Создание таблицы пользователей
CREATE TABLE users (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    qr_code_quota INTEGER NOT NULL DEFAULT 10,
    used_quota INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

-- Создание уникального индекса для email
CREATE UNIQUE INDEX users_email_unique ON users USING BTREE (email);

-- Создание таблицы QR кодов
CREATE TABLE qr_codes (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR NOT NULL,
    name TEXT NOT NULL,
    destination_url TEXT NOT NULL,
    short_code TEXT UNIQUE NOT NULL,
    category TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    scan_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    
    -- Внешний ключ на таблицу users
    CONSTRAINT qr_codes_user_id_users_id_fk 
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Создание уникального индекса для short_code
CREATE UNIQUE INDEX qr_codes_short_code_unique ON qr_codes USING BTREE (short_code);

-- Создание таблицы сканирований
CREATE TABLE scans (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    qr_code_id VARCHAR NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    country TEXT,
    city TEXT,
    device TEXT,
    browser TEXT,
    os TEXT,
    referer TEXT,
    scanned_at TIMESTAMP NOT NULL DEFAULT now(),
    
    -- Внешний ключ на таблицу qr_codes
    CONSTRAINT scans_qr_code_id_qr_codes_id_fk 
        FOREIGN KEY (qr_code_id) REFERENCES qr_codes (id) ON DELETE CASCADE
);

-- Создание таблицы ключей активации
CREATE TABLE activation_keys (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    key_code TEXT UNIQUE NOT NULL,
    qr_code_quantity INTEGER NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT false,
    used_by VARCHAR,
    expires_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    used_at TIMESTAMP,
    
    -- Внешний ключ на таблицу users
    CONSTRAINT activation_keys_used_by_users_id_fk 
        FOREIGN KEY (used_by) REFERENCES users (id)
);

-- Создание уникального индекса для key_code
CREATE UNIQUE INDEX activation_keys_key_code_unique ON activation_keys USING BTREE (key_code);

-- Включение Row Level Security (RLS) для безопасности
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE activation_keys ENABLE ROW LEVEL SECURITY;

-- Создание политик RLS (пользователи могут видеть только свои данные)
CREATE POLICY "Users can view their own data" ON users
    FOR ALL USING (auth.uid()::text = id);

CREATE POLICY "Users can view their own QR codes" ON qr_codes
    FOR ALL USING (auth.uid()::text = user_id);

CREATE POLICY "Users can view scans of their QR codes" ON scans
    FOR ALL USING (
        qr_code_id IN (
            SELECT id FROM qr_codes WHERE user_id = auth.uid()::text
        )
    );

CREATE POLICY "Users can view their activation keys" ON activation_keys
    FOR ALL USING (auth.uid()::text = used_by);

-- Создание функции для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Создание триггера для автоматического обновления updated_at в qr_codes
CREATE TRIGGER update_qr_codes_updated_at 
    BEFORE UPDATE ON qr_codes 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Комментарии к таблицам
COMMENT ON TABLE users IS 'Таблица пользователей системы';
COMMENT ON TABLE qr_codes IS 'Таблица QR кодов';
COMMENT ON TABLE scans IS 'Таблица сканирований QR кодов';
COMMENT ON TABLE activation_keys IS 'Таблица ключей активации';