-- ====================================================================
-- HỆ SINH THÁI SO GIÁ (PROJECT NEXUS-VAL) - TOÀN BỘ CƠ SỞ DỮ LIỆU
-- PostgreSQL 16 + pgvector + Row Level Security (RLS) + Audit Provenance
-- Mở rộng đa ngành: Bất động sản, Xe ô tô, Xe máy, Máy móc, Hàng hóa
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- -------------------------------------------------------------
-- 1. BẢNG PHÂN HỆ NGƯỜI DÙNG & XÁC THỰC (USERS & AUTH)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    salt VARCHAR(100) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(50),
    role VARCHAR(30) DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN', 'APPRAISER', 'AUDITOR')),
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- -------------------------------------------------------------
-- 2. BẢNG MÃ OTP XÁC THỰC EMAIL / GMAIL (EMAIL OTP AUTHENTICATION)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_otps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    otp_code VARCHAR(10) NOT NULL,
    purpose VARCHAR(50) NOT NULL CHECK (purpose IN ('LOGIN', 'REGISTER', 'SAVE_SOURCE', 'PASSWORD_RESET')),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    attempts_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_otps_lookup ON user_otps(email, otp_code, is_used);

-- -------------------------------------------------------------
-- 3. BẢNG PHÂN NHÓM DANH MỤC QUẢN LÝ (CATEGORIES HIERARCHY)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    parent_id VARCHAR(50) REFERENCES categories(id) ON DELETE SET NULL,
    icon VARCHAR(50) DEFAULT 'Folder',
    description TEXT,
    has_valuation BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed các phân nhóm ngành nghề chính
INSERT INTO categories (id, name, slug, icon, description, has_valuation, sort_order) VALUES
('bat-dong-san', 'Bất Động Sản', 'bat-dong-san', 'Building2', 'Nhà phố, đất nền, căn hộ chung cư, biệt thự, kho xưởng', TRUE, 1),
('xe-o-to', 'Xe Ô Tô', 'xe-o-to', 'Car', 'Sedan, SUV, Crossover, bán tải, xe điện chính hãng', TRUE, 2),
('xe-may', 'Xe Máy', 'xe-may', 'Bike', 'Xe tay ga cao cấp, xe côn tay, xe số, xe máy điện', TRUE, 3),
('may-moc-thiet-bi', 'Máy Móc & Thiết Bị Cơ Giới', 'may-moc-thiet-bi', 'Tractor', 'Máy kéo nông nghiệp, máy xúc, máy công trình công nghiệp', TRUE, 4),
('dien-tu-cong-nghe', 'Điện Tử & Thiết Bị Số', 'dien-tu-cong-nghe', 'Smartphone', 'Điện thoại, laptop, tai nghe, thiết bị thông minh', FALSE, 5),
('hang-tieu-dung', 'Hàng Tiêu Dùng & Đời Sống', 'hang-tieu-dung', 'ShoppingBag', 'Gia dụng thông minh, đồ bếp, thiết bị tiện ích gia đình', FALSE, 6)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;

-- -------------------------------------------------------------
-- 4. BẢNG TÀI SẢN & SẢN PHẨM CHUẨN HÓA (CANONICAL ASSETS / SKUs)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS canonical_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku_code VARCHAR(100) UNIQUE NOT NULL,
    category_id VARCHAR(50) NOT NULL REFERENCES categories(id),
    brand_name VARCHAR(100) NOT NULL,
    model_number VARCHAR(150) NOT NULL,
    canonical_name TEXT NOT NULL,
    condition VARCHAR(50) DEFAULT 'NEW' CHECK (condition IN ('NEW', 'LIKE_NEW', 'USED', 'REFURBISHED')),
    manufacturing_year INT,
    base_valuation_price NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    technical_specs JSONB NOT NULL DEFAULT '{}'::jsonb,
    spec_embedding vector(1536),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_canonical_assets_category ON canonical_assets(category_id);
CREATE INDEX IF NOT EXISTS idx_canonical_assets_lookup ON canonical_assets(brand_name, model_number);
CREATE INDEX IF NOT EXISTS idx_canonical_assets_specs ON canonical_assets USING gin(technical_specs);

-- -------------------------------------------------------------
-- 5. BẢNG NGUỒN CHỨNG LÝ THỊ TRƯỜNG & KIỂM ĐỊNH ĐẠO ĐỨC (MARKET EVIDENCE)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS market_evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    canonical_asset_id UUID NOT NULL REFERENCES canonical_assets(id) ON DELETE CASCADE,
    category_id VARCHAR(50) NOT NULL REFERENCES categories(id),
    source_domain VARCHAR(150) NOT NULL,
    source_platform VARCHAR(100) NOT NULL,
    seller_legal_name VARCHAR(255) NOT NULL,
    seller_tax_id VARCHAR(50),
    seller_phone VARCHAR(50),
    seller_address TEXT,
    source_url TEXT NOT NULL,
    listed_price NUMERIC(18, 2) NOT NULL,
    net_estimated_price NUMERIC(18, 2) NOT NULL,
    price_variance_percentage NUMERIC(6, 2) DEFAULT 0.00,
    currency VARCHAR(10) DEFAULT 'VND',
    -- Các chỉ số kiểm định đạo đức và chứng thực chân thực
    provenance_score INT DEFAULT 90 CHECK (provenance_score BETWEEN 0 AND 100),
    fact_check_status VARCHAR(50) DEFAULT 'VERIFIED' CHECK (fact_check_status IN ('VERIFIED', 'UNDER_REVIEW', 'SUSPICIOUS_PRICE', 'SEEDING_DETECTED')),
    truth_verification_flags JSONB DEFAULT '{"dns_valid": true, "tax_id_verified": true, "is_hallucinated": false}'::jsonb,
    screenshot_s3_key TEXT,
    screenshot_sha256 VARCHAR(64) NOT NULL,
    rfc3161_timestamp_token TEXT,
    scraped_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_market_evidence_asset ON market_evidence(canonical_asset_id);
CREATE INDEX IF NOT EXISTS idx_market_evidence_domain ON market_evidence(source_domain);
CREATE INDEX IF NOT EXISTS idx_market_evidence_sha256 ON market_evidence(screenshot_sha256);
CREATE INDEX IF NOT EXISTS idx_market_evidence_score ON market_evidence(provenance_score);

-- -------------------------------------------------------------
-- 6. BẢNG CẤU HÌNH TIẾP THỊ LIÊN KẾT (AFFILIATE CONFIGURATIONS)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS affiliate_configurations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id VARCHAR(50) REFERENCES categories(id) ON DELETE SET NULL,
    platform_name VARCHAR(100) NOT NULL,
    partner_legal_name VARCHAR(255) NOT NULL,
    base_url_pattern TEXT NOT NULL,
    tracking_param_name VARCHAR(50) DEFAULT 'sub_id',
    subid_template VARCHAR(150) DEFAULT 'sogia_{category}_{timestamp}',
    commission_rate_percentage NUMERIC(5, 2) DEFAULT 2.50,
    cookie_ttl_days INT DEFAULT 30,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_affiliate_category ON affiliate_configurations(category_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_platform ON affiliate_configurations(platform_name);

-- -------------------------------------------------------------
-- 7. BẢNG NGUỒN ĐÃ LƯU CỦA NGƯỜI DÙNG (USER SAVED SOURCES / WATCHLIST)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_saved_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    evidence_id UUID REFERENCES market_evidence(id) ON DELETE SET NULL,
    canonical_asset_id UUID REFERENCES canonical_assets(id) ON DELETE SET NULL,
    evidence_key VARCHAR(200),
    canonical_sku_id VARCHAR(150),
    product_name TEXT,
    category_id VARCHAR(50),
    seller_name VARCHAR(255),
    source_url TEXT,
    saved_price NUMERIC(18, 2) NOT NULL,
    current_price NUMERIC(18, 2),
    provenance_score INT DEFAULT 90,
    sha256_proof VARCHAR(128),
    user_notes TEXT,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    alert_on_price_change BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_saved_sources_user ON user_saved_sources(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_saved_sources_user_evidence_key
    ON user_saved_sources(user_id, evidence_key) WHERE evidence_key IS NOT NULL;

-- -------------------------------------------------------------
-- 8. BẢNG NHẬT KÝ TRUY VẾT & CHỨNG LÝ ĐẠO ĐỨC (AUDIT PROVENANCE LOGS)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_provenance_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    evidence_id UUID REFERENCES market_evidence(id) ON DELETE CASCADE,
    algorithm_version VARCHAR(50) DEFAULT 'TruthEngine-v2.0',
    trust_score INT NOT NULL,
    url_health_status INT DEFAULT 200,
    dns_verified BOOLEAN DEFAULT TRUE,
    ssl_verified BOOLEAN DEFAULT TRUE,
    content_hash VARCHAR(64) NOT NULL,
    anti_fraud_flags JSONB DEFAULT '{}'::jsonb,
    checked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_provenance_evidence ON audit_provenance_logs(evidence_id);

-- -------------------------------------------------------------
-- 9. BẢNG ĐƠN HÀNG HỒ SƠ THẨM ĐỊNH & SEPAY VIETQR (B2B TRANSACTIONS)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS valuation_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_code VARCHAR(50) UNIQUE NOT NULL,
    appraiser_email VARCHAR(255) NOT NULL,
    appraiser_phone VARCHAR(50),
    appraiser_org VARCHAR(255),
    target_canonical_asset_id UUID REFERENCES canonical_assets(id) ON DELETE SET NULL,
    sku_code VARCHAR(150),
    amount NUMERIC(12, 2) NOT NULL DEFAULT 150000.00,
    payment_status VARCHAR(30) DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'COMPLETED', 'UNDERPAID', 'CANCELLED')),
    sepay_transaction_id VARCHAR(100),
    bank_reference VARCHAR(150),
    dossier_pdf_s3_key TEXT,
    dossier_pdf_sha256 VARCHAR(64),
    e_invoice_code VARCHAR(100),
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_valuation_orders_code ON valuation_orders(order_code);
CREATE INDEX IF NOT EXISTS idx_valuation_orders_status ON valuation_orders(payment_status);

-- -------------------------------------------------------------
-- 10. BẢNG NHẬT KÝ QUÉT SO GIÁ THỰC TẾ (SO GIA SCAN LOGS)
-- -------------------------------------------------------------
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

-- -------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES TRÊN SUPABASE
-- -------------------------------------------------------------
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_saved_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE valuation_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_otps ENABLE ROW LEVEL SECURITY;
ALTER TABLE so_gia_scan_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_configurations ENABLE ROW LEVEL SECURITY;

-- 1. Quyền đọc công khai cho danh mục và nguồn thị trường đã kiểm chứng
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE canonical_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_evidence ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read verified evidence" ON market_evidence
    FOR SELECT USING (is_active = TRUE AND provenance_score >= 60);

CREATE POLICY "Allow public read canonical assets" ON canonical_assets
    FOR SELECT USING (TRUE);

CREATE POLICY "Allow public read categories" ON categories
    FOR SELECT USING (is_active = TRUE);

-- 2. Quyền đọc/ghi danh mục nguồn đã lưu chỉ cho chủ sở hữu
CREATE POLICY "Users can manage own saved sources" ON user_saved_sources
    FOR ALL USING (auth.uid() = user_id);

-- 3. Quyền đọc đơn hàng của người mua
CREATE POLICY "Appraisers can view own orders" ON valuation_orders
    FOR SELECT USING (appraiser_email = auth.email());

-- 4. Quyền đọc/cập nhật hồ sơ của chính người dùng
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- 5. Quyền đọc công khai cấu hình affiliate đang hoạt động
CREATE POLICY "Allow public read active affiliate configs" ON affiliate_configurations
    FOR SELECT USING (is_active = TRUE);
