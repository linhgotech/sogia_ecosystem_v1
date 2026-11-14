-- ====================================================================
-- HỆ SINH THÁI SO GIÁ - SCRIPT NÂNG CẤP ĐỒNG BỘ SUPABASE POSTGRESQL
-- Chạy an toàn (Idempotent) trên Supabase SQL Editor cho DB đã khởi tạo
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Nâng cấp bảng user_saved_sources để lưu đồng bộ cả nguồn chuẩn & nguồn động /so-gia
ALTER TABLE user_saved_sources ALTER COLUMN evidence_id DROP NOT NULL;
ALTER TABLE user_saved_sources ALTER COLUMN canonical_asset_id DROP NOT NULL;
ALTER TABLE user_saved_sources DROP CONSTRAINT IF EXISTS user_saved_sources_user_id_evidence_id_key;

ALTER TABLE user_saved_sources ADD COLUMN IF NOT EXISTS evidence_key VARCHAR(200);
ALTER TABLE user_saved_sources ADD COLUMN IF NOT EXISTS canonical_sku_id VARCHAR(150);
ALTER TABLE user_saved_sources ADD COLUMN IF NOT EXISTS product_name TEXT;
ALTER TABLE user_saved_sources ADD COLUMN IF NOT EXISTS category_id VARCHAR(50);
ALTER TABLE user_saved_sources ADD COLUMN IF NOT EXISTS seller_name VARCHAR(255);
ALTER TABLE user_saved_sources ADD COLUMN IF NOT EXISTS source_url TEXT;
ALTER TABLE user_saved_sources ADD COLUMN IF NOT EXISTS current_price NUMERIC(18, 2);
ALTER TABLE user_saved_sources ADD COLUMN IF NOT EXISTS provenance_score INT DEFAULT 90;
ALTER TABLE user_saved_sources ADD COLUMN IF NOT EXISTS sha256_proof VARCHAR(128);

CREATE UNIQUE INDEX IF NOT EXISTS idx_saved_sources_user_evidence_key
    ON user_saved_sources(user_id, evidence_key) WHERE evidence_key IS NOT NULL;

-- 2. Nâng cấp bảng valuation_orders để lưu sku_code trực tiếp nếu cần
ALTER TABLE valuation_orders ALTER COLUMN target_canonical_asset_id DROP NOT NULL;
ALTER TABLE valuation_orders ADD COLUMN IF NOT EXISTS sku_code VARCHAR(150);

-- 3. Tạo bảng nhật ký quét So Giá thực tế (so_gia_scan_logs)
CREATE TABLE IF NOT EXISTS so_gia_scan_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    search_query TEXT NOT NULL,
    category_id VARCHAR(50),
    products_synced INT NOT NULL DEFAULT 0,
    fake_sale_detected BOOLEAN DEFAULT FALSE,
    lowest_price NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    highest_price NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_so_gia_scans_created ON so_gia_scan_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_so_gia_scans_user ON so_gia_scan_logs(user_id);

-- 4. Bật RLS & chính sách an toàn cho các bảng mới/bổ sung
ALTER TABLE so_gia_scan_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_configurations ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'users' AND policyname = 'Users can view own profile'
    ) THEN
        CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'users' AND policyname = 'Users can update own profile'
    ) THEN
        CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'affiliate_configurations' AND policyname = 'Allow public read active affiliate configs'
    ) THEN
        CREATE POLICY "Allow public read active affiliate configs" ON affiliate_configurations FOR SELECT USING (is_active = TRUE);
    END IF;
END $$;

-- 5. Đồng bộ 6 danh mục ngành hàng hệ thống (không tạo user demo)
INSERT INTO categories (id, name, slug, icon, description, has_valuation, sort_order) VALUES
('bat-dong-san', 'Bất Động Sản', 'bat-dong-san', 'Building2', 'Nhà phố, đất nền, căn hộ chung cư, biệt thự, kho xưởng', TRUE, 1),
('xe-o-to', 'Xe Ô Tô', 'xe-o-to', 'Car', 'Sedan, SUV, Crossover, bán tải, xe điện chính hãng', TRUE, 2),
('xe-may', 'Xe Máy', 'xe-may', 'Bike', 'Xe tay ga cao cấp, xe côn tay, xe số, xe máy điện', TRUE, 3),
('may-moc-thiet-bi', 'Máy Móc & Thiết Bị Cơ Giới', 'may-moc-thiet-bi', 'Tractor', 'Máy kéo nông nghiệp, máy xúc, máy công trình công nghiệp', TRUE, 4),
('dien-tu-cong-nghe', 'Điện Tử & Thiết Bị Số', 'dien-tu-cong-nghe', 'Smartphone', 'Điện thoại, laptop, tai nghe, thiết bị thông minh', FALSE, 5),
('hang-tieu-dung', 'Hàng Tiêu Dùng & Đời Sống', 'hang-tieu-dung', 'ShoppingBag', 'Gia dụng thông minh, đồ bếp, thiết bị tiện ích gia đình', FALSE, 6)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    has_valuation = EXCLUDED.has_valuation,
    sort_order = EXCLUDED.sort_order;
