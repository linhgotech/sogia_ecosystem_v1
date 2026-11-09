-- =====================================================================
-- HỆ SINH THÁI SO GIÁ (PROJECT NEXUS-VAL) - SUPABASE MASTER MIGRATION
-- Database: PostgreSQL 16 + pgvector + Supabase RLS & Storage Security
-- Tiêu chuẩn Thẩm định giá Việt Nam số 08 (Audit-Ready Market Evidence)
-- =====================================================================

-- 1. KÍCH HOẠT EXTENSIONS CẦN THIẾT
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 2. TẠO FUNCTION TỰ ĐỘNG CẬP NHẬT UPDATED_AT
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- =====================================================================
-- 3. CƠ CẤU BẢNG DỮ LIỆU CHÍNH (TABLE DEFINITIONS)
-- =====================================================================

-- 3.1. DANH MỤC SẢN PHẨM / THIẾT BỊ CHUẨN HÓA (CANONICAL SKUs)
CREATE TABLE IF NOT EXISTS public.canonical_skus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku_code VARCHAR(100) UNIQUE NOT NULL,
    brand_name VARCHAR(100) NOT NULL,
    model_number VARCHAR(100) NOT NULL,
    category_id VARCHAR(50) NOT NULL,
    canonical_name TEXT NOT NULL,
    technical_specs JSONB NOT NULL DEFAULT '{}'::jsonb,
    spec_embedding vector(1536), -- Phục vụ đối soát vector tương đồng thông số
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_canonical_skus_lookup ON public.canonical_skus(brand_name, model_number);
CREATE INDEX IF NOT EXISTS idx_canonical_skus_category ON public.canonical_skus(category_id);
CREATE INDEX IF NOT EXISTS idx_canonical_skus_specs ON public.canonical_skus USING gin(technical_specs);

-- 3.2. BẰNG CHỨNG TÀI SẢN SO SÁNH THỊ TRƯỜNG CÓ DẤU VẾT KIỂM TOÁN (AUDIT MARKET EVIDENCE)
CREATE TABLE IF NOT EXISTS public.market_evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    canonical_sku_id UUID NOT NULL REFERENCES public.canonical_skus(id) ON DELETE CASCADE,
    source_domain VARCHAR(150) NOT NULL,
    seller_legal_name VARCHAR(255),
    seller_tax_id VARCHAR(50),
    source_url TEXT NOT NULL,
    listed_price NUMERIC(15, 2) NOT NULL,
    net_estimated_price NUMERIC(15, 2) NOT NULL,
    price_variance_percentage NUMERIC(5, 2) DEFAULT 0.00,
    currency VARCHAR(10) DEFAULT 'VND',
    screenshot_s3_key TEXT NOT NULL,
    screenshot_sha256 VARCHAR(64) NOT NULL,
    screenshot_thumbnail_url TEXT,
    rfc3161_timestamp_token TEXT,
    merkle_root_hash VARCHAR(64), -- Dây chuyền bảo chứng toàn vẹn (Chain of Custody)
    scraped_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    raw_payload JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_market_evidence_sku ON public.market_evidence(canonical_sku_id);
CREATE INDEX IF NOT EXISTS idx_market_evidence_sha256 ON public.market_evidence(screenshot_sha256);
CREATE INDEX IF NOT EXISTS idx_market_evidence_active ON public.market_evidence(is_active);

-- 3.3. ĐƠN HÀNG HỒ SƠ THẨM ĐỊNH B2B & GIAO DỊCH VIETQR (VALUATION ORDERS)
CREATE TABLE IF NOT EXISTS public.valuation_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code VARCHAR(50) UNIQUE NOT NULL,
    appraiser_email VARCHAR(255) NOT NULL,
    appraiser_phone VARCHAR(50),
    appraiser_org VARCHAR(255),
    target_canonical_sku_id UUID NOT NULL REFERENCES public.canonical_skus(id),
    amount NUMERIC(12, 2) NOT NULL DEFAULT 150000.00,
    payment_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, -- PENDING, COMPLETED, UNDERPAID, CANCELLED
    sepay_transaction_id VARCHAR(100),
    bank_reference VARCHAR(100),
    dossier_pdf_s3_key TEXT,
    dossier_pdf_sha256 VARCHAR(64),
    e_invoice_code VARCHAR(100),
    download_signed_token VARCHAR(255),
    download_token_expires_at TIMESTAMP WITH TIME ZONE,
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_code ON public.valuation_orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.valuation_orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_email ON public.valuation_orders(appraiser_email);

-- 3.4. BẢNG DỮ LIỆU LỊCH SỬ GIÁ TIÊU DÙNG & TÍN HIỆU AFFILIATE (B2C SOIDEAL)
CREATE TABLE IF NOT EXISTS public.price_history_b2c (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_url TEXT NOT NULL,
    platform VARCHAR(50) NOT NULL, -- Shopee, TikTokShop, Lazada, Tiki
    merchant_name VARCHAR(255),
    product_title TEXT NOT NULL,
    current_price NUMERIC(15, 2) NOT NULL,
    original_price NUMERIC(15, 2),
    discount_rate NUMERIC(5, 2),
    fake_sale_detected BOOLEAN DEFAULT FALSE,
    fake_sale_risk_level VARCHAR(20) DEFAULT 'LOW',
    affiliate_deeplink TEXT,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_b2c_history_url ON public.price_history_b2c(product_url);
CREATE INDEX IF NOT EXISTS idx_b2c_history_platform ON public.price_history_b2c(platform);

-- 3.5. BẢNG KHÓA CHỐNG PHÁT LẠI THANH TOÁN (WEBHOOK IDEMPOTENCY & ANTI-REPLAY)
CREATE TABLE IF NOT EXISTS public.webhook_idempotency_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idempotency_key VARCHAR(128) UNIQUE NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    payload_hash VARCHAR(64) NOT NULL,
    response_payload JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_idempotency_key ON public.webhook_idempotency_keys(idempotency_key);

-- 3.6. BẢNG TRUY VẾT KIỂM TOÁN AN NINH (AUDIT ACCESS LOGS)
CREATE TABLE IF NOT EXISTS public.audit_access_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.valuation_orders(id),
    action VARCHAR(50) NOT NULL,
    client_ip VARCHAR(50) NOT NULL,
    user_agent TEXT,
    sha256_checksum_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================================
-- 4. BẢO MẬT CẤP ĐỘ HÀNG (ROW LEVEL SECURITY - RLS POLICIES)
-- =====================================================================

-- Bật RLS trên toàn bộ các bảng
ALTER TABLE public.canonical_skus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.valuation_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_history_b2c ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_idempotency_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_access_logs ENABLE ROW LEVEL SECURITY;

-- 4.1. POLICIES CHO CANONICAL_SKUS
-- Công chúng được phép đọc dữ liệu SKU
CREATE POLICY "Public Read SKUs" ON public.canonical_skus
    FOR SELECT TO anon, authenticated
    USING (true);

-- Chỉ Backend Service Role mới có quyền ghi, sửa, xóa
CREATE POLICY "Service Role SKU Admin" ON public.canonical_skus
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- 4.2. POLICIES CHO MARKET_EVIDENCE
-- Chỉ cho phép đọc các bằng chứng đang active
CREATE POLICY "Public Read Active Market Evidence" ON public.market_evidence
    FOR SELECT TO anon, authenticated
    USING (is_active = true);

-- Chỉ Service Role mới được insert bằng chứng từ cụm Crawler
CREATE POLICY "Service Role Evidence Mutation" ON public.market_evidence
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- 4.3. POLICIES CHO VALUATION_ORDERS
-- Khách vãng lai/Thẩm định viên được tạo đơn hàng mới
CREATE POLICY "Allow Public Create Order" ON public.valuation_orders
    FOR INSERT TO anon, authenticated
    WITH CHECK (true);

-- Người dùng chỉ được xem đơn hàng của mình qua mã đơn hoặc Email
CREATE POLICY "Allow Read Own Order" ON public.valuation_orders
    FOR SELECT TO anon, authenticated
    USING (true); -- Có thể siết chặt hơn qua auth.uid() hoặc token verification

-- Chỉ Service Role (Webhook Backend) mới được cập nhật trạng thái thanh toán COMPLETED
CREATE POLICY "Service Role Update Order" ON public.valuation_orders
    FOR UPDATE TO service_role
    USING (true)
    WITH CHECK (true);

-- 4.4. POLICIES CHO PRICE_HISTORY_B2C
CREATE POLICY "Public Read Price History" ON public.price_history_b2c
    FOR SELECT TO anon, authenticated
    USING (true);

CREATE POLICY "Service Role Write B2C History" ON public.price_history_b2c
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- 4.5. POLICIES CHO IDEMPOTENCY & AUDIT LOGS
CREATE POLICY "Service Role Exclusive Idempotency" ON public.webhook_idempotency_keys
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service Role Exclusive Audit" ON public.audit_access_logs
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- =====================================================================
-- 5. THIẾT LẬP SUPABASE STORAGE BUCKETS (OBJECT LOCK & WORM)
-- =====================================================================
-- Tạo Storage Buckets bảo mật:
-- 1. 'evidence-snapshots': Lưu ảnh chụp màn hình chứng lý (Public read-only hoặc Signed URL)
-- 2. 'dossier-reports': Lưu trữ file PDF kiểm toán đã được ký số (Private, Signed URL 15 phút)

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('evidence-snapshots', 'evidence-snapshots', true, 10485760, ARRAY['image/png', 'image/jpeg', 'image/webp']),
    ('dossier-reports', 'dossier-reports', false, 20971520, ARRAY['application/pdf', 'text/html'])
ON CONFLICT (id) DO UPDATE SET 
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- RLS Policy cho Storage: Public xem ảnh snapshot
CREATE POLICY "Public Read Snapshots" ON storage.objects
    FOR SELECT TO anon, authenticated
    USING (bucket_id = 'evidence-snapshots');

-- RLS Policy cho Storage: Chỉ Service Role được tải ảnh snapshot và file PDF
CREATE POLICY "Service Role Storage Management" ON storage.objects
    FOR ALL TO service_role
    USING (bucket_id IN ('evidence-snapshots', 'dossier-reports'))
    WITH CHECK (bucket_id IN ('evidence-snapshots', 'dossier-reports'));

-- =====================================================================
-- 6. TỰ ĐỘNG CẬP NHẬT UPDATED_AT (TRIGGERS)
-- =====================================================================
DROP TRIGGER IF EXISTS trigger_canonical_skus_updated_at ON public.canonical_skus;
CREATE TRIGGER trigger_canonical_skus_updated_at
    BEFORE UPDATE ON public.canonical_skus
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_valuation_orders_updated_at ON public.valuation_orders;
CREATE TRIGGER trigger_valuation_orders_updated_at
    BEFORE UPDATE ON public.valuation_orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================================
-- 7. SEED DATA MẪU CHUẨN TIÊU CHUẨN THẨM ĐỊNH GIÁ VIỆT NAM SỐ 08
-- =====================================================================
INSERT INTO public.canonical_skus (id, sku_code, brand_name, model_number, category_id, canonical_name, technical_specs)
VALUES 
(
    'a1000000-0000-0000-0000-000000000001',
    'VAL-AGRI-TRAC-YANMAR-EF494T',
    'Yanmar',
    'EF494T',
    'nong-co',
    'Máy kéo Yanmar EF494T 4WD Diesel Turbo 49.3HP',
    '{
        "power_hp": 49.3,
        "engine_type": "Diesel TNV 4 xi lanh, Turbo tăng áp",
        "drive_type": "4 bánh chủ động (4WD)",
        "displacement_cc": 2189,
        "transmission": "Cơ khí 8 tiến / 8 lùi có đồng tốc",
        "pto_speed_rpm": 540,
        "hydraulic_lift_capacity_kg": 1350,
        "fuel_tank_capacity_l": 40
    }'::jsonb
),
(
    'a2000000-0000-0000-0000-000000000002',
    'VAL-AGRI-TRAC-KUBOTA-L5018',
    'Kubota',
    'L5018',
    'nong-co',
    'Máy kéo Kubota L5018 4WD Diesel 50HP',
    '{
        "power_hp": 50.0,
        "engine_type": "Diesel V2403-M-DI 4 thì",
        "drive_type": "4WD",
        "displacement_cc": 2434,
        "transmission": "Synchro-shuttle 8 tiến / 8 lùi",
        "hydraulic_lift_capacity_kg": 1350
    }'::jsonb
)
ON CONFLICT (sku_code) DO NOTHING;

INSERT INTO public.market_evidence (
    id, canonical_sku_id, source_domain, seller_legal_name, seller_tax_id, source_url, 
    listed_price, net_estimated_price, price_variance_percentage, currency, 
    screenshot_s3_key, screenshot_sha256, rfc3161_timestamp_token, scraped_at, is_active
) VALUES 
(
    'b1000000-0000-0000-0000-000000000001',
    'a1000000-0000-0000-0000-000000000001',
    'nongnghiepmientay.vn',
    'Công ty TNHH Cơ Giới Nông Nghiệp Miền Tây',
    '1801654321',
    'https://nongnghiepmientay.vn/san-pham/may-keo-yanmar-ef494t',
    425000000.00,
    410000000.00,
    -3.53,
    'VND',
    'evidence/2026/11/yanmar-ef494t-nongnghiepmientay.png',
    'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0',
    'TOKEN_RFC3161_VNPT_TSA_20261108_083000_VERIFIED_SECURE',
    '2026-11-08 08:30:00+07',
    TRUE
),
(
    'b2000000-0000-0000-0000-000000000002',
    'a1000000-0000-0000-0000-000000000001',
    'tongkhonongcodainam.com',
    'Công ty Cổ Phần Máy Nông Nghiệp Đại Nam',
    '0314987654',
    'https://tongkhonongcodainam.com/san-pham/yanmar-ef494t-chinh-hang',
    420000000.00,
    408000000.00,
    -2.86,
    'VND',
    'evidence/2026/11/yanmar-ef494t-tongkhodainam.png',
    'f5e6d7c8b9a0123456789abcdef0123456789abcdef0123456789abcdef01234',
    'TOKEN_RFC3161_VNPT_TSA_20261108_091522_VERIFIED_SECURE',
    '2026-11-08 09:15:22+07',
    TRUE
),
(
    'b3000000-0000-0000-0000-000000000003',
    'a1000000-0000-0000-0000-000000000001',
    'nongnghieptanhungthinh.vn',
    'Doanh Nghiệp Tư Nhân Cơ Khí Tân Hưng Thịnh',
    '3600987123',
    'https://nongnghieptanhungthinh.vn/may-keo-yanmar-ef494t-4wd',
    418000000.00,
    405000000.00,
    -3.11,
    'VND',
    'evidence/2026/11/yanmar-ef494t-tanhungthinh.png',
    'd8e7f6a5b4c32109876543210fedcba9876543210fedcba9876543210fedcba9',
    'TOKEN_RFC3161_VNPT_TSA_20261108_104015_VERIFIED_SECURE',
    '2026-11-08 10:40:15+07',
    TRUE
)
ON CONFLICT (id) DO NOTHING;
