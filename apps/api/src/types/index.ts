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
  source_domain: string;
  seller_legal_name: string;
  seller_tax_id?: string;
  source_url: string;
  listed_price: number;
  net_estimated_price: number;
  price_variance_percentage: number;
  currency: string;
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
  category_id: string;
  canonical_name: string;
  technical_specs: TechnicalSpecs;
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
