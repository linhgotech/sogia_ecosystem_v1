import crypto from 'crypto';
import {
  AffiliateConfigItem,
  CanonicalSkuItem,
  CategoryItem,
  SoGiaScanLog,
  UserItem,
  UserOtpItem,
  UserSavedSourceItem,
  ValuationOrderItem
} from '../types';
import { supabaseService } from './supabase.service';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(val?: string | null): val is string {
  return Boolean(val && UUID_REGEX.test(val.trim()));
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export class DbSyncService {
  private missingScanTableWarned = false;
  private bootstrapPromise: Promise<void> | null = null;

  public get isEnabled(): boolean {
    return supabaseService.isConfigured && Boolean(supabaseService.getClient());
  }

  private client() {
    const client = supabaseService.getClient();
    if (!client) {
      throw new Error('Supabase client chưa được cấu hình (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).');
    }
    return client;
  }

  private mapDbUser(row: any): UserItem {
    return {
      id: row.id,
      email: row.email,
      password_hash: row.password_hash,
      salt: row.salt,
      full_name: row.full_name,
      phone: row.phone || undefined,
      role: row.role || 'USER',
      is_active: row.is_active !== false,
      is_verified: Boolean(row.is_verified),
      avatar_url: row.avatar_url || undefined,
      created_at: row.created_at || new Date().toISOString(),
      last_login_at: row.last_login_at || undefined
    };
  }

  private mapDbSavedSource(row: any): UserSavedSourceItem {
    return {
      id: row.id,
      user_id: row.user_id,
      evidence_id: row.evidence_key || row.evidence_id || row.id,
      canonical_asset_id: row.canonical_sku_id || row.canonical_asset_id || 'GENERAL',
      product_name: row.product_name || row.market_evidence?.seller_legal_name || 'Nguồn sản phẩm đã lưu',
      category_id: row.category_id || row.market_evidence?.category_id || 'hang-tieu-dung',
      seller_name: row.seller_name || row.market_evidence?.seller_legal_name || 'Nhà cung cấp xác thực',
      source_url: row.source_url || row.market_evidence?.source_url || '',
      saved_price: Number(row.saved_price || 0),
      current_price: Number(row.current_price ?? row.saved_price ?? 0),
      user_notes: row.user_notes || '',
      tags: Array.isArray(row.tags) ? row.tags : [],
      alert_on_price_change: row.alert_on_price_change !== false,
      provenance_score: Number(row.provenance_score ?? row.market_evidence?.provenance_score ?? 90),
      sha256_proof: row.sha256_proof || row.market_evidence?.screenshot_sha256 || '',
      saved_at: row.created_at || new Date().toISOString()
    };
  }

  private mapDbAffiliate(row: any, categories: CategoryItem[]): AffiliateConfigItem {
    const cat = categories.find((c) => c.id === row.category_id);
    return {
      id: row.id,
      category_id: row.category_id || 'dien-tu-cong-nghe',
      category_name: cat ? cat.name : row.category_id || 'Chưa phân nhóm',
      platform_name: row.platform_name,
      partner_legal_name: row.partner_legal_name,
      base_url_pattern: row.base_url_pattern,
      tracking_param_name: row.tracking_param_name || 'sub_id',
      subid_template: row.subid_template || 'sogia_{category}_{timestamp}',
      commission_rate_percentage: Number(row.commission_rate_percentage || 0),
      cookie_ttl_days: Number(row.cookie_ttl_days || 30),
      is_active: row.is_active !== false,
      created_at: row.created_at || new Date().toISOString(),
      updated_at: row.updated_at || row.created_at || new Date().toISOString()
    };
  }

  private mapDbOrder(row: any, canonicalSkuCodeFallback?: string): ValuationOrderItem {
    return {
      id: row.id,
      order_code: row.order_code,
      appraiser_email: row.appraiser_email,
      appraiser_phone: row.appraiser_phone || undefined,
      appraiser_org: row.appraiser_org || undefined,
      target_canonical_sku_id: row.sku_code || canonicalSkuCodeFallback || row.target_canonical_asset_id || 'UNKNOWN',
      amount: Number(row.amount || 0),
      payment_status: row.payment_status || 'PENDING',
      sepay_transaction_id: row.sepay_transaction_id || undefined,
      bank_reference: row.bank_reference || undefined,
      dossier_pdf_s3_key: row.dossier_pdf_s3_key || undefined,
      dossier_pdf_sha256: row.dossier_pdf_sha256 || undefined,
      e_invoice_code: row.e_invoice_code || undefined,
      paid_at: row.paid_at || undefined,
      created_at: row.created_at || new Date().toISOString()
    };
  }

  // ==================== STARTUP BOOTSTRAP ====================

  async ensureBootstrapped(
    categories: CategoryItem[],
    seedSkus: CanonicalSkuItem[],
    seedAffiliates: Array<Omit<AffiliateConfigItem, 'id' | 'created_at' | 'updated_at'>>
  ): Promise<void> {
    if (!this.isEnabled) return;
    if (this.bootstrapPromise) return this.bootstrapPromise;

    this.bootstrapPromise = (async () => {
      try {
        const db = this.client();

        // 1. Upsert categories
        if (categories.length > 0) {
          const catRows = categories.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            icon: c.icon,
            description: c.description,
            has_valuation: c.has_valuation,
            is_active: true,
            sort_order: c.sort_order
          }));
          const { error: catErr } = await db.from('categories').upsert(catRows, { onConflict: 'id' });
          if (catErr) console.warn('[Supabase Sync] Categories upsert warning:', catErr.message);
        }

        // 2. Seed canonical_assets & market_evidence nếu thiếu mã SKU
        const { data: existingAssets } = await db.from('canonical_assets').select('id, sku_code');
        const existingMap = new Map<string, string>(
          (existingAssets || []).map((a: any) => [a.sku_code, a.id])
        );

        for (const sku of seedSkus) {
          let assetUuid = existingMap.get(sku.sku_code);
          if (!assetUuid) {
            const newId = isUuid(sku.id) ? sku.id : crypto.randomUUID();
            const { data: inserted, error: insErr } = await db
              .from('canonical_assets')
              .insert({
                id: newId,
                sku_code: sku.sku_code,
                category_id: sku.category_id,
                brand_name: sku.brand_name,
                model_number: sku.model_number,
                canonical_name: sku.canonical_name,
                condition: sku.condition || 'NEW',
                manufacturing_year: sku.manufacturing_year || null,
                base_valuation_price: sku.base_valuation_price || 0,
                technical_specs: sku.technical_specs || {}
              })
              .select('id')
              .single();

            if (!insErr && inserted?.id) {
              assetUuid = inserted.id;
              existingMap.set(sku.sku_code, inserted.id);
            } else if (insErr) {
              console.warn(`[Supabase Sync] Seed asset ${sku.sku_code} warning:`, insErr.message);
            }
          }

          if (assetUuid && sku.evidences?.length > 0) {
            const { count } = await db
              .from('market_evidence')
              .select('id', { count: 'exact', head: true })
              .eq('canonical_asset_id', assetUuid);

            if ((count ?? 0) === 0) {
              const evRows = sku.evidences.map((ev) => ({
                id: isUuid(ev.id) ? ev.id : crypto.randomUUID(),
                canonical_asset_id: assetUuid,
                category_id: ev.category_id || sku.category_id,
                source_domain: ev.source_domain,
                source_platform: ev.source_platform || ev.source_domain,
                seller_legal_name: ev.seller_legal_name,
                seller_tax_id: ev.seller_tax_id || null,
                seller_phone: ev.seller_phone || null,
                seller_address: ev.seller_address || null,
                source_url: ev.source_url,
                listed_price: ev.listed_price,
                net_estimated_price: ev.net_estimated_price,
                price_variance_percentage: ev.price_variance_percentage,
                currency: ev.currency || 'VND',
                provenance_score: ev.provenance_score ?? 90,
                fact_check_status: ev.fact_check_status || 'VERIFIED',
                truth_verification_flags: ev.truth_verification_flags || {
                  dns_valid: true,
                  tax_id_verified: true,
                  is_hallucinated: false
                },
                screenshot_s3_key: ev.screenshot_s3_key || 'verified/evidence.png',
                screenshot_sha256:
                  ev.screenshot_sha256 ||
                  crypto.createHash('sha256').update(`${sku.sku_code}:${ev.source_url}`).digest('hex'),
                rfc3161_timestamp_token: ev.rfc3161_timestamp_token || null,
                scraped_at: ev.scraped_at || new Date().toISOString(),
                is_active: ev.is_active !== false
              }));

              const { error: evErr } = await db.from('market_evidence').insert(evRows);
              if (evErr) {
                console.warn(`[Supabase Sync] Seed evidence ${sku.sku_code} warning:`, evErr.message);
              }
            }
          }
        }

        // 3. Seed affiliate_configurations CHỈ KHI bảng đang trống (0 dòng)
        const { count: affCount } = await db
          .from('affiliate_configurations')
          .select('id', { count: 'exact', head: true });

        if ((affCount ?? 0) === 0 && seedAffiliates.length > 0) {
          const affRows = seedAffiliates.map((cfg) => ({
            id: crypto.randomUUID(),
            category_id: cfg.category_id,
            platform_name: cfg.platform_name,
            partner_legal_name: cfg.partner_legal_name,
            base_url_pattern: cfg.base_url_pattern,
            tracking_param_name: cfg.tracking_param_name,
            subid_template: cfg.subid_template,
            commission_rate_percentage: cfg.commission_rate_percentage,
            cookie_ttl_days: cfg.cookie_ttl_days,
            is_active: cfg.is_active
          }));
          const { error: affErr } = await db.from('affiliate_configurations').insert(affRows);
          if (affErr) console.warn('[Supabase Sync] Seed affiliates warning:', affErr.message);
        }

        // 4. Optional environment-driven Admin bootstrap (không hardcode user/password demo)
        const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
        const adminPass = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
        const adminName = process.env.ADMIN_BOOTSTRAP_NAME?.trim() || 'Quản Trị Viên Hệ Thống';

        if (adminEmail && adminPass && adminPass.length >= 6) {
          const existingAdmin = await this.findUserByEmail(adminEmail);
          if (!existingAdmin) {
            const salt = crypto.randomBytes(16).toString('hex');
            const passwordHash = crypto.scryptSync(adminPass, salt, 32).toString('hex');
            await this.createUser({
              id: crypto.randomUUID(),
              email: adminEmail,
              password_hash: passwordHash,
              salt,
              full_name: adminName,
              role: 'ADMIN',
              is_active: true,
              is_verified: true,
              created_at: new Date().toISOString()
            });
            console.log(`[Supabase Sync] Đã khởi tạo tài khoản Admin từ biến môi trường: ${adminEmail}`);
          } else if (existingAdmin.role !== 'ADMIN') {
            await this.updateUser(existingAdmin.id, { role: 'ADMIN', is_active: true, is_verified: true });
          }
        }
      } catch (err: any) {
        console.warn('[Supabase Sync] Bootstrap notice:', err?.message || err);
      }
    })();

    return this.bootstrapPromise;
  }

  // ==================== USERS ====================

  async findUserByEmail(email: string): Promise<UserItem | null> {
    const db = this.client();
    const { data, error } = await db
      .from('users')
      .select('*')
      .eq('email', normalizeEmail(email))
      .maybeSingle();

    if (error) {
      throw new Error(`Lỗi truy vấn người dùng Supabase: ${error.message}`);
    }
    return data ? this.mapDbUser(data) : null;
  }

  async findUserById(id: string): Promise<UserItem | null> {
    if (!isUuid(id)) return null;
    const db = this.client();
    const { data, error } = await db.from('users').select('*').eq('id', id).maybeSingle();
    if (error) {
      throw new Error(`Lỗi truy vấn hồ sơ Supabase: ${error.message}`);
    }
    return data ? this.mapDbUser(data) : null;
  }

  async createUser(user: UserItem): Promise<UserItem> {
    const db = this.client();
    const payload = {
      id: isUuid(user.id) ? user.id : crypto.randomUUID(),
      email: normalizeEmail(user.email),
      password_hash: user.password_hash,
      salt: user.salt,
      full_name: user.full_name,
      phone: user.phone || null,
      role: user.role || 'USER',
      is_active: user.is_active !== false,
      is_verified: Boolean(user.is_verified),
      avatar_url: user.avatar_url || null,
      created_at: user.created_at || new Date().toISOString(),
      last_login_at: user.last_login_at || null
    };

    const { data, error } = await db.from('users').insert(payload).select('*').single();
    if (error) {
      throw new Error(`Không thể lưu người dùng lên Supabase: ${error.message}`);
    }
    return this.mapDbUser(data);
  }

  async updateUser(
    id: string,
    patch: Partial<{
      full_name: string;
      phone: string | null;
      password_hash: string;
      salt: string;
      role: string;
      is_active: boolean;
      is_verified: boolean;
      last_login_at: string;
      avatar_url: string;
    }>
  ): Promise<UserItem | null> {
    const db = this.client();
    const { data, error } = await db
      .from('users')
      .update(patch)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new Error(`Không thể cập nhật người dùng trên Supabase: ${error.message}`);
    }
    return data ? this.mapDbUser(data) : null;
  }

  async listUsers(): Promise<UserItem[]> {
    const db = this.client();
    const { data, error } = await db
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Không thể tải danh sách người dùng từ Supabase: ${error.message}`);
    }
    return (data || []).map((row) => this.mapDbUser(row));
  }

  // ==================== USER OTPS ====================

  async createOtp(otp: UserOtpItem): Promise<UserOtpItem> {
    const db = this.client();
    const email = normalizeEmail(otp.email);

    await db
      .from('user_otps')
      .update({ is_used: true })
      .eq('email', email)
      .eq('purpose', otp.purpose)
      .eq('is_used', false);

    const { data, error } = await db
      .from('user_otps')
      .insert({
        id: isUuid(otp.id) ? otp.id : crypto.randomUUID(),
        email,
        user_id: isUuid(otp.user_id) ? otp.user_id : null,
        otp_code: otp.otp_code,
        purpose: otp.purpose,
        expires_at: otp.expires_at,
        is_used: false,
        attempts_count: 0,
        created_at: otp.created_at
      })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Không thể lưu mã OTP vào Supabase: ${error.message}`);
    }

    return {
      id: data.id,
      email: data.email,
      user_id: data.user_id || undefined,
      otp_code: data.otp_code,
      purpose: data.purpose,
      expires_at: data.expires_at,
      is_used: data.is_used,
      attempts_count: data.attempts_count,
      created_at: data.created_at
    };
  }

  async findLatestActiveOtp(email: string, purpose: UserOtpItem['purpose']): Promise<UserOtpItem | null> {
    const db = this.client();
    const { data, error } = await db
      .from('user_otps')
      .select('*')
      .eq('email', normalizeEmail(email))
      .eq('purpose', purpose)
      .eq('is_used', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new Error(`Không thể kiểm tra mã OTP trên Supabase: ${error.message}`);
    }
    if (!data) return null;

    return {
      id: data.id,
      email: data.email,
      user_id: data.user_id || undefined,
      otp_code: data.otp_code,
      purpose: data.purpose,
      expires_at: data.expires_at,
      is_used: data.is_used,
      attempts_count: data.attempts_count || 0,
      created_at: data.created_at
    };
  }

  async updateOtpState(id: string, patch: { attempts_count?: number; is_used?: boolean }): Promise<void> {
    const db = this.client();
    const { error } = await db.from('user_otps').update(patch).eq('id', id);
    if (error) {
      throw new Error(`Không thể cập nhật trạng thái OTP trên Supabase: ${error.message}`);
    }
  }

  // ==================== USER SAVED SOURCES ====================

  async upsertSavedSource(item: {
    userId: string;
    evidenceId: string;
    canonicalAssetId: string;
    productName: string;
    categoryId: string;
    sellerName: string;
    sourceUrl: string;
    savedPrice: number;
    currentPrice?: number;
    userNotes?: string;
    tags?: string[];
    alertOnPriceChange?: boolean;
    provenanceScore?: number;
    sha256Proof?: string;
  }): Promise<UserSavedSourceItem> {
    const db = this.client();

    let canonicalUuid: string | null = isUuid(item.canonicalAssetId) ? item.canonicalAssetId : null;
    if (!canonicalUuid && item.canonicalAssetId) {
      canonicalUuid = await this.findCanonicalAssetUuidBySkuCode(item.canonicalAssetId);
    }

    const rowPayload = {
      user_id: item.userId,
      evidence_id: isUuid(item.evidenceId) ? item.evidenceId : null,
      canonical_asset_id: canonicalUuid,
      evidence_key: item.evidenceId,
      canonical_sku_id: item.canonicalAssetId || 'GENERAL',
      product_name: item.productName,
      category_id: item.categoryId,
      seller_name: item.sellerName,
      source_url: item.sourceUrl,
      saved_price: item.savedPrice,
      current_price: item.currentPrice ?? item.savedPrice,
      user_notes: item.userNotes || '',
      tags: item.tags || [],
      alert_on_price_change: item.alertOnPriceChange !== false,
      provenance_score: item.provenanceScore ?? 90,
      sha256_proof: item.sha256Proof || ''
    };

    const { data: existing, error: lookupErr } = await db
      .from('user_saved_sources')
      .select('id')
      .eq('user_id', item.userId)
      .eq('evidence_key', item.evidenceId)
      .maybeSingle();

    if (lookupErr) {
      if (lookupErr.message.includes('evidence_key')) {
        throw new Error(
          'Bảng user_saved_sources trên Supabase chưa được nâng cấp cột. Vui lòng chạy script database/supabase_sync_upgrade.sql trong Supabase SQL Editor.'
        );
      }
      throw new Error(`Không thể kiểm tra nguồn đã lưu trên Supabase: ${lookupErr.message}`);
    }

    if (existing?.id) {
      const { data: updated, error: updErr } = await db
        .from('user_saved_sources')
        .update({
          current_price: rowPayload.current_price,
          saved_price: rowPayload.saved_price,
          user_notes: rowPayload.user_notes,
          tags: rowPayload.tags,
          alert_on_price_change: rowPayload.alert_on_price_change
        })
        .eq('id', existing.id)
        .select('*')
        .single();

      if (updErr) {
        throw new Error(`Không thể cập nhật nguồn đã lưu trên Supabase: ${updErr.message}`);
      }
      return this.mapDbSavedSource(updated);
    }

    const { data: inserted, error: insErr } = await db
      .from('user_saved_sources')
      .insert({
        id: crypto.randomUUID(),
        ...rowPayload,
        created_at: new Date().toISOString()
      })
      .select('*')
      .single();

    if (insErr) {
      if (insErr.message.includes('null value in column') || insErr.message.includes('evidence_key')) {
        throw new Error(
          'Bảng user_saved_sources trên Supabase cần chạy script database/supabase_sync_upgrade.sql trước khi lưu nguồn từ /so-gia.'
        );
      }
      throw new Error(`Không thể lưu nguồn lên Supabase: ${insErr.message}`);
    }

    return this.mapDbSavedSource(inserted);
  }

  async listSavedSourcesByUser(userId: string): Promise<UserSavedSourceItem[]> {
    const db = this.client();
    const { data, error } = await db
      .from('user_saved_sources')
      .select('*, market_evidence(source_url, seller_legal_name, provenance_score, screenshot_sha256, category_id)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Không thể tải nguồn đã lưu từ Supabase: ${error.message}`);
    }
    return (data || []).map((row) => this.mapDbSavedSource(row));
  }

  async deleteSavedSource(userId: string, idOrEvidenceId: string): Promise<boolean> {
    const db = this.client();

    if (isUuid(idOrEvidenceId)) {
      const { data: byId, error } = await db
        .from('user_saved_sources')
        .delete()
        .eq('user_id', userId)
        .eq('id', idOrEvidenceId)
        .select('id');

      if (!error && byId && byId.length > 0) return true;
    }

    const { data: byKey, error: keyErr } = await db
      .from('user_saved_sources')
      .delete()
      .eq('user_id', userId)
      .eq('evidence_key', idOrEvidenceId)
      .select('id');

    if (keyErr) {
      throw new Error(`Không thể xóa nguồn đã lưu trên Supabase: ${keyErr.message}`);
    }
    return Boolean(byKey && byKey.length > 0);
  }

  async bulkDeleteSavedSources(userId: string, ids: string[]): Promise<number> {
    let deletedCount = 0;
    const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
    const uuidIds = uniqueIds.filter((i) => isUuid(i));
    const keyIds = uniqueIds.filter((i) => !isUuid(i));

    const db = this.client();

    if (uuidIds.length > 0) {
      const { data } = await db
        .from('user_saved_sources')
        .delete()
        .eq('user_id', userId)
        .in('id', uuidIds)
        .select('id');
      deletedCount += data?.length || 0;
    }

    if (keyIds.length > 0) {
      const { data } = await db
        .from('user_saved_sources')
        .delete()
        .eq('user_id', userId)
        .in('evidence_key', keyIds)
        .select('id');
      deletedCount += data?.length || 0;
    }

    return deletedCount;
  }

  async countAllSavedSources(): Promise<number> {
    const db = this.client();
    const { count, error } = await db
      .from('user_saved_sources')
      .select('id', { count: 'exact', head: true });
    if (error) return 0;
    return count ?? 0;
  }

  // ==================== AFFILIATE CONFIGURATIONS ====================

  async listAffiliateConfigs(categories: CategoryItem[]): Promise<AffiliateConfigItem[]> {
    const db = this.client();
    const { data, error } = await db
      .from('affiliate_configurations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Không thể tải cấu hình affiliate từ Supabase: ${error.message}`);
    }
    return (data || []).map((row) => this.mapDbAffiliate(row, categories));
  }

  async createAffiliateConfig(
    input: {
      category_id: string;
      platform_name: string;
      partner_legal_name: string;
      base_url_pattern: string;
      tracking_param_name?: string;
      subid_template?: string;
      commission_rate_percentage?: number;
      cookie_ttl_days?: number;
      is_active?: boolean;
    },
    categories: CategoryItem[]
  ): Promise<AffiliateConfigItem> {
    const db = this.client();
    const { data, error } = await db
      .from('affiliate_configurations')
      .insert({
        id: crypto.randomUUID(),
        category_id: input.category_id,
        platform_name: input.platform_name,
        partner_legal_name: input.partner_legal_name,
        base_url_pattern: input.base_url_pattern,
        tracking_param_name: input.tracking_param_name || 'sub_id',
        subid_template: input.subid_template || `sogia_${input.category_id}_{timestamp}`,
        commission_rate_percentage: Number(input.commission_rate_percentage ?? 2.5),
        cookie_ttl_days: Number(input.cookie_ttl_days ?? 30),
        is_active: input.is_active !== undefined ? Boolean(input.is_active) : true
      })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Không thể tạo cấu hình affiliate trên Supabase: ${error.message}`);
    }
    return this.mapDbAffiliate(data, categories);
  }

  async updateAffiliateConfig(
    id: string,
    updates: Partial<AffiliateConfigItem>,
    categories: CategoryItem[]
  ): Promise<AffiliateConfigItem> {
    const db = this.client();
    const patch: Record<string, any> = {
      updated_at: new Date().toISOString()
    };
    const allowedFields = [
      'category_id',
      'platform_name',
      'partner_legal_name',
      'base_url_pattern',
      'tracking_param_name',
      'subid_template',
      'commission_rate_percentage',
      'cookie_ttl_days',
      'is_active'
    ] as const;

    for (const key of allowedFields) {
      if (updates[key] !== undefined) {
        patch[key] = updates[key];
      }
    }

    const { data, error } = await db
      .from('affiliate_configurations')
      .update(patch)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new Error(`Không thể cập nhật cấu hình affiliate trên Supabase: ${error.message}`);
    }
    if (!data) {
      throw new Error(`Không tìm thấy cấu hình affiliate ID: ${id}`);
    }
    return this.mapDbAffiliate(data, categories);
  }

  async deleteAffiliateConfig(id: string): Promise<boolean> {
    const db = this.client();
    const { data, error } = await db
      .from('affiliate_configurations')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      throw new Error(`Không thể xóa cấu hình affiliate trên Supabase: ${error.message}`);
    }
    if (!data || data.length === 0) {
      throw new Error(`Không tìm thấy cấu hình affiliate ID: ${id}`);
    }
    return true;
  }

  // ==================== CANONICAL ASSETS & ORDERS & SCANS ====================

  async findCanonicalAssetUuidBySkuCode(skuCode: string): Promise<string | null> {
    const db = this.client();
    const { data } = await db
      .from('canonical_assets')
      .select('id')
      .ilike('sku_code', skuCode.trim())
      .maybeSingle();
    return data?.id || null;
  }

  async countCanonicalAssets(): Promise<number> {
    const db = this.client();
    const { count, error } = await db
      .from('canonical_assets')
      .select('id', { count: 'exact', head: true });
    if (error) return 0;
    return count ?? 0;
  }

  async createScanLog(scan: Omit<SoGiaScanLog, 'id' | 'created_at'>): Promise<SoGiaScanLog> {
    const fallbackLog: SoGiaScanLog = {
      id: crypto.randomUUID(),
      ...scan,
      created_at: new Date().toISOString()
    };

    try {
      const db = this.client();
      const { data, error } = await db
        .from('so_gia_scan_logs')
        .insert({
          id: fallbackLog.id,
          user_id: isUuid(scan.user_id) ? scan.user_id : null,
          search_query: scan.search_query,
          category_id: scan.category_id || null,
          products_synced: scan.products_synced,
          fake_sale_detected: Boolean(scan.fake_sale_detected),
          lowest_price: scan.lowest_price,
          highest_price: scan.highest_price,
          created_at: fallbackLog.created_at
        })
        .select('*')
        .single();

      if (error) {
        if (!this.missingScanTableWarned && error.message.includes('so_gia_scan_logs')) {
          this.missingScanTableWarned = true;
          console.warn(
            '[Supabase Sync] Bảng so_gia_scan_logs chưa tồn tại. Chạy database/supabase_sync_upgrade.sql để lưu lịch sử quét.'
          );
        }
        return fallbackLog;
      }

      return {
        id: data.id,
        user_id: data.user_id || undefined,
        search_query: data.search_query,
        category_id: data.category_id || undefined,
        products_synced: data.products_synced,
        fake_sale_detected: Boolean(data.fake_sale_detected),
        lowest_price: Number(data.lowest_price || 0),
        highest_price: Number(data.highest_price || 0),
        created_at: data.created_at
      };
    } catch {
      return fallbackLog;
    }
  }

  async listScans(): Promise<SoGiaScanLog[]> {
    try {
      const db = this.client();
      const { data, error } = await db
        .from('so_gia_scan_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) return [];
      return (data || []).map((row: any) => ({
        id: row.id,
        user_id: row.user_id || undefined,
        search_query: row.search_query,
        category_id: row.category_id || undefined,
        products_synced: Number(row.products_synced || 0),
        fake_sale_detected: Boolean(row.fake_sale_detected),
        lowest_price: Number(row.lowest_price || 0),
        highest_price: Number(row.highest_price || 0),
        created_at: row.created_at
      }));
    } catch {
      return [];
    }
  }

  async createOrder(order: ValuationOrderItem): Promise<ValuationOrderItem> {
    const db = this.client();
    let assetUuid: string | null = isUuid(order.target_canonical_sku_id)
      ? order.target_canonical_sku_id
      : await this.findCanonicalAssetUuidBySkuCode(order.target_canonical_sku_id);

    const { data, error } = await db
      .from('valuation_orders')
      .insert({
        id: isUuid(order.id) ? order.id : crypto.randomUUID(),
        order_code: order.order_code,
        appraiser_email: order.appraiser_email,
        appraiser_phone: order.appraiser_phone || null,
        appraiser_org: order.appraiser_org || null,
        target_canonical_asset_id: assetUuid,
        sku_code: order.target_canonical_sku_id,
        amount: order.amount,
        payment_status: order.payment_status,
        sepay_transaction_id: order.sepay_transaction_id || null,
        bank_reference: order.bank_reference || null,
        dossier_pdf_s3_key: order.dossier_pdf_s3_key || null,
        dossier_pdf_sha256: order.dossier_pdf_sha256 || null,
        e_invoice_code: order.e_invoice_code || null,
        paid_at: order.paid_at || null,
        created_at: order.created_at
      })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Không thể tạo đơn hàng thẩm định trên Supabase: ${error.message}`);
    }
    return this.mapDbOrder(data, order.target_canonical_sku_id);
  }

  async findOrderByCode(orderCode: string): Promise<ValuationOrderItem | null> {
    const db = this.client();
    const { data, error } = await db
      .from('valuation_orders')
      .select('*, canonical_assets(sku_code)')
      .ilike('order_code', orderCode.trim())
      .maybeSingle();

    if (error || !data) return null;
    return this.mapDbOrder(data, data.canonical_assets?.sku_code);
  }

  async updateOrderByCode(
    orderCode: string,
    patch: Partial<{
      payment_status: string;
      sepay_transaction_id: string;
      bank_reference: string;
      dossier_pdf_sha256: string;
      dossier_pdf_s3_key: string;
      e_invoice_code: string;
      paid_at: string;
    }>
  ): Promise<ValuationOrderItem | null> {
    const db = this.client();
    const { data, error } = await db
      .from('valuation_orders')
      .update(patch)
      .ilike('order_code', orderCode.trim())
      .select('*, canonical_assets(sku_code)')
      .maybeSingle();

    if (error) {
      throw new Error(`Không thể cập nhật thanh toán đơn hàng trên Supabase: ${error.message}`);
    }
    return data ? this.mapDbOrder(data, data.canonical_assets?.sku_code) : null;
  }

  async listOrders(): Promise<ValuationOrderItem[]> {
    const db = this.client();
    const { data, error } = await db
      .from('valuation_orders')
      .select('*, canonical_assets(sku_code)')
      .order('created_at', { ascending: false })
      .limit(500);

    if (error) return [];
    return (data || []).map((row: any) => this.mapDbOrder(row, row.canonical_assets?.sku_code));
  }
}

export const dbSyncService = new DbSyncService();
