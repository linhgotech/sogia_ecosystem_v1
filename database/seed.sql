-- SEED DATA CHO HỆ SINH THÁI SO GIÁ (VALDEX & SOIDEAL)
-- Tuân thủ Tiêu chuẩn Thẩm định giá Việt Nam số 08 (Tối thiểu 3 tài sản so sánh)

INSERT INTO canonical_skus (id, sku_code, brand_name, model_number, category_id, canonical_name, technical_specs)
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
),
(
    'a3000000-0000-0000-0000-000000000003',
    'VAL-CONS-EXCAV-KOMATSU-PC200-8',
    'Komatsu',
    'PC200-8',
    'may-xay-dung',
    'Máy xúc đào bánh xích Komatsu PC200-8 Gầu 0.8m3',
    '{
        "operating_weight_kg": 20010,
        "bucket_capacity_m3": 0.8,
        "engine_power_kw": 110,
        "max_digging_depth_mm": 6620,
        "emission_standard": "Tier 3"
    }'::jsonb
)
ON CONFLICT (sku_code) DO NOTHING;

-- TÀI SẢN SO SÁNH 1 CHO YANMAR EF494T (NPP Cơ Giới Miền Tây)
INSERT INTO market_evidence (
    id, canonical_sku_id, source_domain, seller_legal_name, seller_tax_id, source_url, 
    listed_price, net_estimated_price, price_variance_percentage, currency, 
    screenshot_s3_key, screenshot_sha256, rfc3161_timestamp_token, scraped_at, is_active
) VALUES (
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
-- TÀI SẢN SO SÁNH 2 CHO YANMAR EF494T (Tổng Kho Nông Cơ Đại Nam)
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
-- TÀI SẢN SO SÁNH 3 CHO YANMAR EF494T (Máy Nông Nghiệp Tân Hưng Thịnh)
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
