// =============================================================
// DOMAIN TYPES: HỆ SINH THÁI SO GIÁ (PROJECT NEXUS-VAL)
// Multi-Industry Valuation, Information Ethics & Affiliate Network
// =============================================================

export type AssetCategoryId =
  | 'bat-dong-san'
  | 'xe-o-to'
  | 'xe-may'
  | 'may-moc-thiet-bi'
  | 'dien-tu-cong-nghe'
  | 'hang-tieu-dung'
  | 'nong-co';

export interface CategoryItem {
  id: AssetCategoryId | string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  has_valuation: boolean;
  sort_order: number;
}

export interface RealEstateSpecs {
  area_m2: number;
  price_per_m2?: number;
  property_type: 'CAN_HO' | 'NHA_PHO' | 'DAT_NEN' | 'BIET_THU' | 'KHO_XUONG';
  legal_status: 'SO_HONG' | 'SO_DO' | 'HDMB' | 'CHO_SO';
  location_province: string;
  location_district: string;
  location_address?: string;
  bedrooms?: number;
  bathrooms?: number;
  direction?: string;
  road_width_m?: number;
  [key: string]: any;
}

export interface AutomotiveSpecs {
  brand: string;
  model: string;
  manufacturing_year: number;
  odo_km: number;
  transmission: 'TU_DONG' | 'SO_SAN';
  fuel_type: 'XANG' | 'DAU' | 'DIEN' | 'HYBRID';
  body_type: 'SEDAN' | 'SUV' | 'CROSSOVER' | 'MPV' | 'PICKUP' | 'HATCHBACK';
  origin: 'LAP_RAP_TRONG_NUOC' | 'NHAP_KHAU';
  engine_displacement?: string;
  [key: string]: any;
}

export interface MotorcycleSpecs {
  brand: string;
  model: string;
  manufacturing_year: number;
  odo_km: number;
  engine_displacement_cc: number;
  vehicle_type: 'XE_TAY_GA' | 'XE_CON_TAY' | 'XE_SO' | 'XE_MAY_DIEN';
  paperwork_status: 'CHINH_CHU_SANG_TEN' | 'UY_QUYEN' | 'GIAY_TO_HOP_LE';
  [key: string]: any;
}

export interface TechnicalSpecs {
  power_hp?: number;
  engine_type?: string;
  drive_type?: string;
  displacement_cc?: number;
  transmission?: string;
  operating_weight_kg?: number;
  bucket_capacity_m3?: number;
  [key: string]: any;
}

export interface MarketEvidenceItem {
  id: string;
  canonical_sku_id: string;
  category_id?: string;
  source_domain: string;
  source_platform?: string;
  seller_legal_name: string;
  seller_tax_id?: string;
  seller_phone?: string;
  seller_address?: string;
  source_url: string;
  listed_price: number;
  net_estimated_price: number;
  price_variance_percentage: number;
  currency: string;
  provenance_score?: number; // 0 - 100
  fact_check_status?: 'VERIFIED' | 'UNDER_REVIEW' | 'SUSPICIOUS_PRICE' | 'SEEDING_DETECTED';
  truth_verification_flags?: {
    dns_valid?: boolean;
    tax_id_verified?: boolean;
    is_hallucinated?: boolean;
    has_contact_phone?: boolean;
  };
  screenshot_s3_key: string;
  screenshot_sha256: string;
  screenshot_thumbnail_url?: string;
  rfc3161_timestamp_token: string;
  scraped_at: string;
  is_active: boolean;
}

export interface CanonicalSkuItem {
  id: string;
  sku_code: string;
  brand_name: string;
  model_number: string;
  category_id: AssetCategoryId | string;
  canonical_name: string;
  condition?: 'NEW' | 'LIKE_NEW' | 'USED' | 'REFURBISHED';
  manufacturing_year?: number;
  base_valuation_price?: number;
  technical_specs: TechnicalSpecs | RealEstateSpecs | AutomotiveSpecs | MotorcycleSpecs;
  evidences: MarketEvidenceItem[];
  created_at: string;
}

export interface ValuationOrderItem {
  id: string;
  order_code: string;
  appraiser_email: string;
  appraiser_phone?: string;
  appraiser_org?: string;
  target_canonical_sku_id: string;
  amount: number;
  payment_status: 'PENDING' | 'COMPLETED' | 'UNDERPAID' | 'CANCELLED';
  sepay_transaction_id?: string;
  bank_reference?: string;
  dossier_pdf_s3_key?: string;
  dossier_pdf_sha256?: string;
  e_invoice_code?: string;
  paid_at?: string;
  created_at: string;
}

export interface SePayWebhookPayload {
  id?: number;
  gateway?: string;
  transactionDate?: string;
  accountNumber?: string;
  subAccount?: string;
  code?: string;
  content: string;
  transferType?: string;
  description?: string;
  transferAmount: number;
  referenceCode?: string;
  accumulated?: number;
}

// -------------------------------------------------------------
// MODULE: USER & AUTHENTICATION & OTP
// -------------------------------------------------------------
export type UserRole = 'USER' | 'ADMIN' | 'APPRAISER';

export interface UserItem {
  id: string;
  email: string;
  password_hash: string;
  salt: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  is_verified?: boolean;
  avatar_url?: string;
  created_at: string;
  last_login_at?: string;
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  full_name: string;
  exp: number;
}

export interface UserOtpItem {
  id: string;
  email: string;
  user_id?: string;
  otp_code: string;
  purpose: 'LOGIN' | 'REGISTER' | 'SAVE_SOURCE' | 'PASSWORD_RESET';
  expires_at: string;
  is_used: boolean;
  attempts_count: number;
  created_at: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// -------------------------------------------------------------
// MODULE: SO GIA & INFORMATION ETHICS (TRUTH ENGINE)
// -------------------------------------------------------------
export interface SoGiaComparativeProduct {
  id: string;
  rank: number;
  sourceType:
    | 'WHOLESALE_LEVEL_1'
    | 'EXCLUSIVE_DISTRIBUTOR'
    | 'DIRECT_FACTORY'
    | 'OFFICIAL_MALL'
    | 'AUTHORIZED_DEALER'
    | 'MARKETPLACE_RETAIL'
    | 'OVERPRICED_STORE'
    | 'DIRECT_SELLER'
    | 'BROKER_OFFICE';
  sourceTypeName: string;
  sellerName: string;
  sellerBadge: string;
  productName: string;
  price: number;
  originalPrice: number;
  savings: number;
  savingsPercent: number;
  rating: number;
  totalSold: number;
  isLocked: boolean;
  lockReason?: string;
  productUrl?: string;
  wholesalerLocation: string;
  contactHotline?: string;
  verifiedWarranty: string;
  // Đạo đức thông tin & Chứng thực nguồn gốc thực tế
  provenanceScore: number; // 0 - 100
  factCheckStatus: 'VERIFIED' | 'UNDER_REVIEW' | 'SUSPICIOUS_PRICE' | 'SEEDING_DETECTED';
  truthFlags: {
    isHallucinated: boolean;
    dnsVerified: boolean;
    taxVerified: boolean;
    hasLegalStatus: boolean;
  };
  sha256Proof: string;
}

export interface SoGiaComparisonResult {
  searchQuery: string;
  category: string;
  categoryName: string;
  detectedBrand: string;
  platform: string;
  productTitle: string;
  currentMarketPrice: number;
  lowestPrice90Days: number;
  highestPrice90Days: number;
  averagePrice90Days: number;
  fakeSaleDetected: boolean;
  fakeSaleRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  fakeSaleReason?: string;
  priceHistory: Array<{ date: string; price: number }>;
  comparativeProducts: SoGiaComparativeProduct[];
  userUnlocked: boolean;
  totalSyncedSources: number;
  syncedAt: string;
  // Báo cáo đạo đức thông tin tổng thể
  informationEthicsReport: {
    truthEngineVersion: string;
    whitelistedDomainsCount: number;
    hallucinationFreeVerified: boolean;
    auditProvenanceChainHash: string;
  };
  // Trạng thái kiểm chứng nguồn uy tín toàn quốc
  verified?: boolean;
  found?: boolean;
  unverifiedReason?: string;
  suggestedQueries?: string[];
}

export interface SoGiaScanLog {
  id: string;
  user_id?: string;
  search_query: string;
  category_id?: string;
  products_synced: number;
  fake_sale_detected: boolean;
  lowest_price: number;
  highest_price: number;
  created_at: string;
}

// -------------------------------------------------------------
// MODULE: AFFILIATE NETWORK CONFIGURATIONS (GIAO DIỆN QUẢN TRỊ)
// -------------------------------------------------------------
export interface AffiliateConfigItem {
  id: string;
  category_id: string;
  category_name: string;
  platform_name: string;
  partner_legal_name: string;
  base_url_pattern: string;
  tracking_param_name: string;
  subid_template: string;
  commission_rate_percentage: number;
  cookie_ttl_days: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// -------------------------------------------------------------
// MODULE: USER SAVED SOURCES (LƯU NGUỒN CÓ GIÁ TRỊ)
// -------------------------------------------------------------
export interface UserSavedSourceItem {
  id: string;
  user_id: string;
  evidence_id: string;
  canonical_asset_id: string;
  product_name: string;
  category_id: string;
  seller_name: string;
  source_url: string;
  saved_price: number;
  current_price: number;
  user_notes?: string;
  tags?: string[];
  alert_on_price_change: boolean;
  provenance_score: number;
  sha256_proof: string;
  saved_at: string;
}

// -------------------------------------------------------------
// MODULE: ADMIN DASHBOARD STATS
// -------------------------------------------------------------
export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalScans: number;
  fakeDealsDetected: number;
  totalOrders: number;
  completedOrdersRevenue: number;
  totalSkus: number;
  totalAffiliateConfigs: number;
  totalSavedSources: number;
  crawlerStatus: 'ACTIVE' | 'IDLE';
  lastCrawlerRun: string;
}
