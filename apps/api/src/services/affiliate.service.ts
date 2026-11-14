import crypto from 'crypto';
import { AffiliateConfigItem } from '../types';
import { dbSyncService } from './db-sync.service';
import { storeService } from './store.service';

export class AffiliateService {
  private configs: Map<string, AffiliateConfigItem> = new Map();
  private seedList: AffiliateConfigItem[] = [];

  constructor() {
    this.initDefaultConfigs();
    storeService.registerDefaultAffiliates(
      this.seedList.map(({ id, created_at, updated_at, ...rest }) => rest)
    );
  }

  private initDefaultConfigs() {
    const defaults: AffiliateConfigItem[] = [
      {
        id: 'aff-bds-01',
        category_id: 'bat-dong-san',
        category_name: 'Bất Động Sản',
        platform_name: 'Batdongsan.com.vn & Vay Thế Chấp',
        partner_legal_name: 'PropertyGuru Group & Đối Tác Tài Chính VPBank/Techcombank',
        base_url_pattern: 'https://batdongsan.com.vn/du-an?aff_ref=SOGIA_{SUB_ID}&sku={SKU}',
        tracking_param_name: 'aff_ref',
        subid_template: 'sogia_bds_{timestamp}',
        commission_rate_percentage: 1.5,
        cookie_ttl_days: 60,
        is_active: true,
        created_at: '2026-11-01T08:00:00Z',
        updated_at: '2026-11-10T08:00:00Z'
      },
      {
        id: 'aff-car-02',
        category_id: 'xe-o-to',
        category_name: 'Xe Ô Tô',
        platform_name: 'Chợ Tốt Xe & Đại Lý Chính Hãng',
        partner_legal_name: 'Carousell Group & Mạng Lưới Showroom Ủy Quyền',
        base_url_pattern: 'https://xe.chotot.com/mua-ban-oto?utm_source=sogia&sub_id={SUB_ID}&model={SKU}',
        tracking_param_name: 'sub_id',
        subid_template: 'sogia_car_{timestamp}',
        commission_rate_percentage: 2.0,
        cookie_ttl_days: 30,
        is_active: true,
        created_at: '2026-11-01T08:00:00Z',
        updated_at: '2026-11-10T08:00:00Z'
      },
      {
        id: 'aff-moto-03',
        category_id: 'xe-may',
        category_name: 'Xe Máy',
        platform_name: 'Hệ Thống HEAD Honda & Yamaha Town',
        partner_legal_name: 'Mạng Lưới Đại Lý Xe Máy Toàn Quốc',
        base_url_pattern: 'https://sogia.vn/redirect?category=xe-may&target=dealer&sku={SKU}&sub_id={SUB_ID}',
        tracking_param_name: 'sub_id',
        subid_template: 'sogia_moto_{timestamp}',
        commission_rate_percentage: 2.5,
        cookie_ttl_days: 30,
        is_active: true,
        created_at: '2026-11-01T08:00:00Z',
        updated_at: '2026-11-10T08:00:00Z'
      },
      {
        id: 'aff-machinery-04',
        category_id: 'may-moc-thiet-bi',
        category_name: 'Máy Móc & Cơ Giới',
        platform_name: 'Tổng Kho Cơ Giới & Nông Nghiệp VN',
        partner_legal_name: 'Công Ty Cổ Phần Nông Nghiệp Đại Nam & Kubota VN',
        base_url_pattern: 'https://sogia.vn/redirect?category=may-moc&target=tong_kho&sku={SKU}&sub_id={SUB_ID}',
        tracking_param_name: 'sub_id',
        subid_template: 'sogia_machinery_{timestamp}',
        commission_rate_percentage: 1.2,
        cookie_ttl_days: 90,
        is_active: true,
        created_at: '2026-11-01T08:00:00Z',
        updated_at: '2026-11-10T08:00:00Z'
      },
      {
        id: 'aff-tech-05',
        category_id: 'dien-tu-cong-nghe',
        category_name: 'Điện Tử & Thiết Bị Số',
        platform_name: 'Shopee Mall Flagship Store',
        partner_legal_name: 'SEA Group & Nhãn Hàng Công Nghệ Ủy Quyền',
        base_url_pattern: 'https://shope.ee/affiliate_redirect?sku={SKU}&sub_id={SUB_ID}&aff_track_id=SOGIA_{SUB_ID}',
        tracking_param_name: 'sub_id',
        subid_template: 'sogia_tech_{timestamp}',
        commission_rate_percentage: 3.5,
        cookie_ttl_days: 30,
        is_active: true,
        created_at: '2026-11-01T08:00:00Z',
        updated_at: '2026-11-10T08:00:00Z'
      },
      {
        id: 'aff-consumer-06',
        category_id: 'hang-tieu-dung',
        category_name: 'Hàng Tiêu Dùng & Gia Dụng',
        platform_name: 'Tổng Kho Sỉ Miền Nam & Bắc Bộ',
        partner_legal_name: 'Liên Minh Các Tổng Kho Sỉ Cấp 1 Toàn Quốc',
        base_url_pattern: 'https://sogia.vn/redirect?category=tieu-dung&target=kho_si&sku={SKU}&sub_id={SUB_ID}',
        tracking_param_name: 'sub_id',
        subid_template: 'sogia_consumer_{timestamp}',
        commission_rate_percentage: 5.0,
        cookie_ttl_days: 30,
        is_active: true,
        created_at: '2026-11-01T08:00:00Z',
        updated_at: '2026-11-10T08:00:00Z'
      }
    ];

    this.seedList = defaults;
    for (const c of defaults) {
      this.configs.set(c.id, c);
    }
  }

  async getAllConfigs(): Promise<AffiliateConfigItem[]> {
    if (dbSyncService.isEnabled) {
      await storeService.ensureSynced();
      const dbConfigs = await dbSyncService.listAffiliateConfigs(storeService.getCategories());
      this.configs.clear();
      for (const cfg of dbConfigs) {
        this.configs.set(cfg.id, cfg);
      }
      return dbConfigs;
    }
    return Array.from(this.configs.values());
  }

  getConfigById(id: string): AffiliateConfigItem | null {
    return this.configs.get(id) || null;
  }

  getConfigByCategory(categoryId: string): AffiliateConfigItem | null {
    for (const c of this.configs.values()) {
      if (c.category_id === categoryId && c.is_active) {
        return c;
      }
    }
    return null;
  }

  async createConfig(
    data: Omit<AffiliateConfigItem, 'id' | 'created_at' | 'updated_at'>
  ): Promise<AffiliateConfigItem> {
    if (dbSyncService.isEnabled) {
      await storeService.ensureSynced();
      const created = await dbSyncService.createAffiliateConfig(data, storeService.getCategories());
      this.configs.set(created.id, created);
      return created;
    }

    const id = crypto.randomUUID();
    const categories = storeService.getCategories();
    const matchedCat = categories.find((c) => c.id === data.category_id);
    const newConfig: AffiliateConfigItem = {
      id,
      ...data,
      category_name: data.category_name || matchedCat?.name || data.category_id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.configs.set(id, newConfig);
    return newConfig;
  }

  async updateConfig(id: string, patch: Partial<AffiliateConfigItem>): Promise<AffiliateConfigItem> {
    if (dbSyncService.isEnabled) {
      const updated = await dbSyncService.updateAffiliateConfig(id, patch, storeService.getCategories());
      this.configs.set(updated.id, updated);
      return updated;
    }

    const existing = this.getConfigById(id);
    if (!existing) {
      throw new Error(`Cấu hình Affiliate với ID ${id} không tồn tại.`);
    }

    const updated = {
      ...existing,
      ...patch,
      updated_at: new Date().toISOString()
    };
    this.configs.set(id, updated);
    return updated;
  }

  async deleteConfig(id: string): Promise<boolean> {
    if (dbSyncService.isEnabled) {
      const removed = await dbSyncService.deleteAffiliateConfig(id);
      this.configs.delete(id);
      return removed;
    }
    return this.configs.delete(id);
  }

  /**
   * Sinh liên kết Affiliate động theo mẫu cấu hình quản trị
   */
  buildAffiliateUrl(params: {
    categoryId: string;
    sku: string;
    subId?: string;
  }): string {
    const config = this.getConfigByCategory(params.categoryId);
    const timestamp = Date.now();
    const effectiveSubId = params.subId || `sogia_${params.categoryId}_${timestamp}`;

    if (!config || !config.is_active) {
      return `/api/v1/so-gia/redirect?category=${params.categoryId}&sku=${encodeURIComponent(params.sku)}&subid=${effectiveSubId}`;
    }

    return config.base_url_pattern
      .replace('{SKU}', encodeURIComponent(params.sku))
      .replace('{SUB_ID}', encodeURIComponent(effectiveSubId))
      .replace('{TIMESTAMP}', String(timestamp));
  }
}

export const affiliateService = new AffiliateService();
