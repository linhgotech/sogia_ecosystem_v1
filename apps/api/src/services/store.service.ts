import {
  CanonicalSkuItem,
  MarketEvidenceItem,
  ValuationOrderItem,
  UserItem,
  SoGiaScanLog
} from '../types';
import crypto from 'crypto';

class StoreService {
  private skus: Map<string, CanonicalSkuItem> = new Map();
  private evidences: Map<string, MarketEvidenceItem[]> = new Map();
  private orders: Map<string, ValuationOrderItem> = new Map();
  private users: Map<string, UserItem> = new Map();
  private scans: SoGiaScanLog[] = [];

  constructor() {
    this.initSeedData();
    this.initSeedUsers();
  }

  private hashPassword(password: string, salt: string): string {
    return crypto.scryptSync(password, salt, 32).toString('hex');
  }

  private initSeedUsers() {
    // 1. Regular User demo: user@sogia.vn / 123456
    const userSalt = 'sogia_user_salt_2026';
    const demoUser: UserItem = {
      id: 'u1000000-0000-0000-0000-000000000001',
      email: 'user@sogia.vn',
      password_hash: this.hashPassword('123456', userSalt),
      salt: userSalt,
      full_name: 'Nguyễn Văn So Giá',
      phone: '0901234567',
      role: 'USER',
      is_active: true,
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      created_at: '2026-11-01T08:00:00Z',
      last_login_at: new Date().toISOString()
    };
    this.users.set(demoUser.id, demoUser);
    this.users.set(demoUser.email.toLowerCase(), demoUser);

    // 2. Administrator demo: admin@sogia.vn / admin123
    const adminSalt = 'sogia_admin_salt_2026';
    const demoAdmin: UserItem = {
      id: 'u2000000-0000-0000-0000-000000000002',
      email: 'admin@sogia.vn',
      password_hash: this.hashPassword('admin123', adminSalt),
      salt: adminSalt,
      full_name: 'Quản Trị Viên Hệ Thống',
      phone: '0988888888',
      role: 'ADMIN',
      is_active: true,
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      created_at: '2026-10-15T08:00:00Z',
      last_login_at: new Date().toISOString()
    };
    this.users.set(demoAdmin.id, demoAdmin);
    this.users.set(demoAdmin.email.toLowerCase(), demoAdmin);

    // Seed some initial scan logs
    this.scans.push(
      {
        id: crypto.randomUUID(),
        user_id: demoUser.id,
        search_query: 'Máy hút bụi mini cầm tay 120W',
        products_synced: 7,
        fake_sale_detected: true,
        lowest_price: 195000,
        highest_price: 450000,
        created_at: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: crypto.randomUUID(),
        user_id: demoUser.id,
        search_query: 'Nồi chiên không dầu điện tử 6.5L',
        products_synced: 6,
        fake_sale_detected: true,
        lowest_price: 850000,
        highest_price: 1450000,
        created_at: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        id: crypto.randomUUID(),
        user_id: undefined,
        search_query: 'Tai nghe Bluetooth không dây ANC',
        products_synced: 6,
        fake_sale_detected: false,
        lowest_price: 320000,
        highest_price: 520000,
        created_at: new Date(Date.now() - 3600000 * 8).toISOString()
      }
    );
  }

  // -------------------------------------------------------------
  // USER METHODS
  // -------------------------------------------------------------
  findUserByEmail(email: string): UserItem | null {
    return this.users.get(email.toLowerCase().trim()) || null;
  }

  findUserById(id: string): UserItem | null {
    return this.users.get(id) || null;
  }

  createUser(data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
    role?: 'USER' | 'ADMIN';
  }): UserItem {
    const existing = this.findUserByEmail(data.email);
    if (existing) {
      throw new Error('Email này đã được đăng ký trong hệ thống.');
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const password_hash = this.hashPassword(data.password, salt);
    const id = crypto.randomUUID();

    const newUser: UserItem = {
      id,
      email: data.email.toLowerCase().trim(),
      password_hash,
      salt,
      full_name: data.full_name,
      phone: data.phone,
      role: data.role || 'USER',
      is_active: true,
      created_at: new Date().toISOString(),
      last_login_at: new Date().toISOString()
    };

    this.users.set(id, newUser);
    this.users.set(newUser.email, newUser);
    return newUser;
  }

  verifyPassword(user: UserItem, plainPassword: string): boolean {
    const hash = this.hashPassword(plainPassword, user.salt);
    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(user.password_hash));
  }

  updateUserLastLogin(userId: string): void {
    const user = this.findUserById(userId);
    if (user) {
      user.last_login_at = new Date().toISOString();
      this.users.set(user.id, user);
      this.users.set(user.email, user);
    }
  }

  getAllUsers(): UserItem[] {
    const seen = new Set<string>();
    const list: UserItem[] = [];
    for (const u of this.users.values()) {
      if (!seen.has(u.id)) {
        seen.add(u.id);
        list.push(u);
      }
    }
    return list;
  }

  // -------------------------------------------------------------
  // SCANS & STATS METHODS
  // -------------------------------------------------------------
  saveScanLog(log: Omit<SoGiaScanLog, 'id' | 'created_at'>): SoGiaScanLog {
    const newLog: SoGiaScanLog = {
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      ...log
    };
    this.scans.unshift(newLog);
    if (this.scans.length > 500) this.scans.pop();
    return newLog;
  }

  getAllScanLogs(): SoGiaScanLog[] {
    return this.scans;
  }

  private initSeedData() {
    // 1. Yanmar EF494T
    const yanmarSku: CanonicalSkuItem = {
      id: 'a1000000-0000-0000-0000-000000000001',
      sku_code: 'VAL-AGRI-TRAC-YANMAR-EF494T',
      brand_name: 'Yanmar',
      model_number: 'EF494T',
      category_id: 'nong-co',
      canonical_name: 'Máy kéo Yanmar EF494T 4WD Diesel Turbo 49.3HP',
      technical_specs: {
        power_hp: 49.3,
        engine_type: 'Diesel TNV 4 xi lanh, Turbo tăng áp',
        drive_type: '4 bánh chủ động (4WD)',
        displacement_cc: 2189,
        transmission: 'Cơ khí 8 tiến / 8 lùi có đồng tốc',
        pto_speed_rpm: 540,
        hydraulic_lift_capacity_kg: 1350,
        fuel_tank_capacity_l: 40
      },
      evidences: [],
      created_at: '2026-11-01T08:00:00Z'
    };

    const yanmarEvidences: MarketEvidenceItem[] = [
      {
        id: 'b1000000-0000-0000-0000-000000000001',
        canonical_sku_id: yanmarSku.id,
        source_domain: 'tongkhonongco.vn',
        seller_legal_name: 'Tổng Kho Cơ Giới Nông Nghiệp Việt Nam',
        seller_tax_id: '1801654321',
        source_url: 'https://tongkhonongco.vn/san-pham/may-keo-yanmar-ef494t',
        listed_price: 425000000,
        net_estimated_price: 410000000,
        price_variance_percentage: -3.53,
        currency: 'VND',
        screenshot_s3_key: 'evidence/2026/11/yanmar-ef494t-nongnghiep.png',
        screenshot_sha256: 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TOKEN_RFC3161_VNPT_TSA_20261108_083000_VERIFIED_SECURE',
        scraped_at: '2026-11-08T08:30:00+07:00',
        is_active: true
      },
      {
        id: 'b2000000-0000-0000-0000-000000000002',
        canonical_sku_id: yanmarSku.id,
        source_domain: 'tongkhonongcodainam.com',
        seller_legal_name: 'Công ty Cổ Phần Máy Nông Nghiệp Đại Nam',
        seller_tax_id: '0314987654',
        source_url: 'https://tongkhonongcodainam.com/san-pham/yanmar-ef494t-chinh-hang',
        listed_price: 420000000,
        net_estimated_price: 408000000,
        price_variance_percentage: -2.86,
        currency: 'VND',
        screenshot_s3_key: 'evidence/2026/11/yanmar-ef494t-tongkhodainam.png',
        screenshot_sha256: 'f5e6d7c8b9a0123456789abcdef0123456789abcdef0123456789abcdef01234',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TOKEN_RFC3161_VNPT_TSA_20261108_091522_VERIFIED_SECURE',
        scraped_at: '2026-11-08T09:15:22+07:00',
        is_active: true
      },
      {
        id: 'b3000000-0000-0000-0000-000000000003',
        canonical_sku_id: yanmarSku.id,
        source_domain: 'dailycokhithinhphat.vn',
        seller_legal_name: 'Đại Lý Cơ Khí Thịnh Phát Toàn Quốc',
        seller_tax_id: '3600987123',
        source_url: 'https://dailycokhithinhphat.vn/may-keo-yanmar-ef494t-4wd',
        listed_price: 418000000,
        net_estimated_price: 405000000,
        price_variance_percentage: -3.11,
        currency: 'VND',
        screenshot_s3_key: 'evidence/2026/11/yanmar-ef494t-tanhungthinh.png',
        screenshot_sha256: 'd8e7f6a5b4c32109876543210fedcba9876543210fedcba9876543210fedcba9',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TOKEN_RFC3161_VNPT_TSA_20261108_104015_VERIFIED_SECURE',
        scraped_at: '2026-11-08T10:40:15+07:00',
        is_active: true
      }
    ];

    yanmarSku.evidences = yanmarEvidences;
    this.skus.set('EF494T', yanmarSku);
    this.skus.set(yanmarSku.sku_code, yanmarSku);
    this.evidences.set(yanmarSku.id, yanmarEvidences);

    // 2. Kubota L5018
    const kubotaSku: CanonicalSkuItem = {
      id: 'a2000000-0000-0000-0000-000000000002',
      sku_code: 'VAL-AGRI-TRAC-KUBOTA-L5018',
      brand_name: 'Kubota',
      model_number: 'L5018',
      category_id: 'nong-co',
      canonical_name: 'Máy kéo Kubota L5018 4WD Diesel 50HP',
      technical_specs: {
        power_hp: 50.0,
        engine_type: 'Diesel V2403-M-DI 4 thì',
        drive_type: '4WD',
        displacement_cc: 2434,
        transmission: 'Synchro-shuttle 8 tiến / 8 lùi',
        hydraulic_lift_capacity_kg: 1350
      },
      evidences: [],
      created_at: '2026-11-02T08:00:00Z'
    };

    const kubotaEvidences: MarketEvidenceItem[] = [
      {
        id: 'b4000000-0000-0000-0000-000000000004',
        canonical_sku_id: kubotaSku.id,
        source_domain: 'kubotachinhhang.vn',
        seller_legal_name: 'Tổng Đại Lý Phân Phối Kubota Chính Hãng',
        seller_tax_id: '0309998877',
        source_url: 'https://kubotachinhhang.vn/may-keo-kubota-l5018',
        listed_price: 435000000,
        net_estimated_price: 420000000,
        price_variance_percentage: -3.45,
        currency: 'VND',
        screenshot_s3_key: 'evidence/2026/11/kubota-l5018-saigon.png',
        screenshot_sha256: '9a8b7c6d5e4f3210fedcba98765432109876543210fedcba9876543210fedcba',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TOKEN_RFC3161_VNPT_TSA_20261108_142000_VERIFIED_SECURE',
        scraped_at: '2026-11-08T14:20:00+07:00',
        is_active: true
      },
      {
        id: 'b5000000-0000-0000-0000-000000000005',
        canonical_sku_id: kubotaSku.id,
        source_domain: 'tongkhonongcobaccu.com',
        seller_legal_name: 'Công ty CP Nông Cơ Bắc Bộ',
        seller_tax_id: '0108889911',
        source_url: 'https://tongkhonongcobaccu.com/kubota-l5018-chinh-hang',
        listed_price: 432000000,
        net_estimated_price: 418000000,
        price_variance_percentage: -3.24,
        currency: 'VND',
        screenshot_s3_key: 'evidence/2026/11/kubota-l5018-bacbo.png',
        screenshot_sha256: '8b7c6d5e4f3210fedcba98765432109876543210fedcba9876543210fedcba9a',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TOKEN_RFC3161_VNPT_TSA_20261108_151000_VERIFIED_SECURE',
        scraped_at: '2026-11-08T15:10:00+07:00',
        is_active: true
      },
      {
        id: 'b6000000-0000-0000-0000-000000000006',
        canonical_sku_id: kubotaSku.id,
        source_domain: 'sieuthimaynongnghiep.vn',
        seller_legal_name: 'Hệ Thống Siêu Thị Máy Nông Nghiệp VN',
        seller_tax_id: '0407776655',
        source_url: 'https://sieuthimaynongnghiep.vn/san-pham/kubota-l5018',
        listed_price: 429000000,
        net_estimated_price: 416000000,
        price_variance_percentage: -3.03,
        currency: 'VND',
        screenshot_s3_key: 'evidence/2026/11/kubota-l5018-sieuthi.png',
        screenshot_sha256: '7c6d5e4f3210fedcba98765432109876543210fedcba9876543210fedcba9a8b',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TOKEN_RFC3161_VNPT_TSA_20261108_163000_VERIFIED_SECURE',
        scraped_at: '2026-11-08T16:30:00+07:00',
        is_active: true
      }
    ];

    kubotaSku.evidences = kubotaEvidences;
    this.skus.set('L5018', kubotaSku);
    this.skus.set(kubotaSku.sku_code, kubotaSku);
    this.evidences.set(kubotaSku.id, kubotaEvidences);
  }

  findSku(modelOrCode: string): CanonicalSkuItem | null {
    const key = modelOrCode.toUpperCase().trim();
    if (this.skus.has(key)) return this.skus.get(key)!;

    for (const [_, item] of this.skus.entries()) {
      if (
        item.id.toUpperCase() === key ||
        item.model_number.toUpperCase() === key ||
        item.sku_code.toUpperCase() === key ||
        item.canonical_name.toUpperCase().includes(key)
      ) {
        return item;
      }
    }
    return null;
  }

  getAllSkus(): CanonicalSkuItem[] {
    const seen = new Set<string>();
    const list: CanonicalSkuItem[] = [];
    for (const sku of this.skus.values()) {
      if (!seen.has(sku.id)) {
        seen.add(sku.id);
        list.push(sku);
      }
    }
    return list;
  }

  createOrder(data: {
    sku_code: string;
    appraiser_email: string;
    appraiser_phone?: string;
    appraiser_org?: string;
  }): ValuationOrderItem {
    const sku = this.findSku(data.sku_code);
    if (!sku) {
      throw new Error(`SKU ${data.sku_code} not found`);
    }

    const orderNumber = Math.floor(100000 + Math.random() * 900000);
    const orderCode = `SOGIA${orderNumber}`;
    const orderId = crypto.randomUUID();

    const order: ValuationOrderItem = {
      id: orderId,
      order_code: orderCode,
      appraiser_email: data.appraiser_email,
      appraiser_phone: data.appraiser_phone,
      appraiser_org: data.appraiser_org,
      target_canonical_sku_id: sku.id,
      amount: 150000,
      payment_status: 'PENDING',
      created_at: new Date().toISOString()
    };

    this.orders.set(orderCode, order);
    return order;
  }

  findOrder(orderCode: string): ValuationOrderItem | null {
    return this.orders.get(orderCode.toUpperCase().trim()) || null;
  }

  updateOrder(orderCode: string, patch: Partial<ValuationOrderItem>): ValuationOrderItem {
    const order = this.findOrder(orderCode);
    if (!order) {
      throw new Error(`Order ${orderCode} not found`);
    }

    const updated = { ...order, ...patch };
    this.orders.set(order.order_code, updated);
    return updated;
  }

  getAllOrders(): ValuationOrderItem[] {
    return Array.from(this.orders.values());
  }
}

export const storeService = new StoreService();
