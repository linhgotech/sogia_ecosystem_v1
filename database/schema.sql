-- HỆ SINH THÁI SO GIÁ (SO GIA ECOSYSTEM)
-- Database Architecture: PostgreSQL 16 + pgvector
-- Tiêu chuẩn Thẩm định giá Việt Nam số 08 (Audit-Ready Market Evidence)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 1. BẢNG DANH MỤC THIẾT BỊ / SẢN PHẨM CHUẨN HÓA (CANONICAL SKUs)
CREATE TABLE IF NOT EXISTS canonical_skus (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku_code VARCHAR(100) UNIQUE NOT NULL,
    brand_name VARCHAR(100) NOT NULL,
    model_number VARCHAR(100) NOT NULL,
    category_id VARCHAR(50) NOT NULL,
    canonical_name TEXT NOT NULL,
    technical_specs JSONB NOT NULL DEFAULT '{}'::jsonb,
    spec_embedding vector(1536),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_canonical_skus_lookup ON canonical_skus(brand_name, model_number);
CREATE INDEX IF NOT EXISTS idx_canonical_skus_category ON canonical_skus(category_id);
CREATE INDEX IF NOT EXISTS idx_canonical_skus_specs ON canonical_skus USING gin(technical_specs);

-- 2. BẢNG TÀI SẢN SO SÁNH THỊ TRƯỜNG CÓ DẤU VẾT KIỂM TOÁN (AUDIT MARKET EVIDENCE)
CREATE TABLE IF NOT EXISTS market_evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    canonical_sku_id UUID NOT NULL REFERENCES canonical_skus(id) ON DELETE CASCADE,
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
    rfc3161_timestamp_token TEXT,
    scraped_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    raw_payload JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_market_evidence_sku ON market_evidence(canonical_sku_id);
CREATE INDEX IF NOT EXISTS idx_market_evidence_sha256 ON market_evidence(screenshot_sha256);
CREATE INDEX IF NOT EXISTS idx_market_evidence_domain ON market_evidence(source_domain);

-- 3. BẢNG GIAO DỊCH VIETQR & ĐƠN HÀNG HỒ SƠ THẨM ĐỊNH (B2B TRANSACTIONS)
CREATE TABLE IF NOT EXISTS valuation_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_code VARCHAR(50) UNIQUE NOT NULL,
    appraiser_email VARCHAR(255) NOT NULL,
    appraiser_phone VARCHAR(50),
    appraiser_org VARCHAR(255),
    target_canonical_sku_id UUID NOT NULL REFERENCES canonical_skus(id),
    amount NUMERIC(12, 2) NOT NULL DEFAULT 150000.00,
    payment_status VARCHAR(30) DEFAULT 'PENDING', -- PENDING, COMPLETED, UNDERPAID, CANCELLED
    sepay_transaction_id VARCHAR(100),
    bank_reference VARCHAR(100),
    dossier_pdf_s3_key TEXT,
    dossier_pdf_sha256 VARCHAR(64),
    e_invoice_code VARCHAR(100),
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_code ON valuation_orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_status ON valuation_orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_email ON valuation_orders(appraiser_email);

-- 4. BẢNG DỮ LIỆU LỊCH SỬ GIÁ TIÊU DÙNG & TÍN HIỆU AFFILIATE (B2C SOIDEAL)
CREATE TABLE IF NOT EXISTS price_history_b2c (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_url TEXT NOT NULL,
    platform VARCHAR(50) NOT NULL, -- Shopee, TikTokShop, Lazada, Tiki
    merchant_name VARCHAR(255),
    product_title TEXT NOT NULL,
    current_price NUMERIC(15, 2) NOT NULL,
    original_price NUMERIC(15, 2),
    discount_rate NUMERIC(5, 2),
    fake_sale_detected BOOLEAN DEFAULT FALSE,
    fake_sale_risk_level VARCHAR(20) DEFAULT 'LOW', -- LOW, MEDIUM, HIGH
    affiliate_deeplink TEXT,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_b2c_history_url ON price_history_b2c(product_url);
CREATE INDEX IF NOT EXISTS idx_b2c_history_platform ON price_history_b2c(platform);

-- 5. BẢNG LOG THẨM ĐỊNH VÀ TRUY VẾT KIỂM TOÁN (AUDIT TRAIL LOGS)
CREATE TABLE IF NOT EXISTS audit_access_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES valuation_orders(id),
    action VARCHAR(50) NOT NULL,
    client_ip VARCHAR(50) NOT NULL,
    user_agent TEXT,
    sha256_checksum_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
