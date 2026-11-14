import {
  AffiliateConfigItem,
  CanonicalSkuItem,
  MarketEvidenceItem,
  ValuationOrderItem,
  UserItem,
  SoGiaScanLog,
  CategoryItem
} from '../types';
import crypto from 'crypto';
import { dbSyncService } from './db-sync.service';

class StoreService {
  private skus: Map<string, CanonicalSkuItem> = new Map();
  private evidences: Map<string, MarketEvidenceItem[]> = new Map();
  private orders: Map<string, ValuationOrderItem> = new Map();
  private users: Map<string, UserItem> = new Map();
  private scans: SoGiaScanLog[] = [];
  private categories: CategoryItem[] = [];
  private defaultAffiliates: Array<Omit<AffiliateConfigItem, 'id' | 'created_at' | 'updated_at'>> = [];

  constructor() {
    this.initCategories();
    this.initSeedData();
    const isTestEnv = process.env.NODE_ENV === 'test' || Boolean(process.env.JEST_WORKER_ID);
    if (isTestEnv) {
      this.initSeedUsers();
    }
  }

  public registerDefaultAffiliates(
    affiliates: Array<Omit<AffiliateConfigItem, 'id' | 'created_at' | 'updated_at'>>
  ): void {
    this.defaultAffiliates = affiliates;
  }

  public async ensureSynced(): Promise<void> {
    if (!dbSyncService.isEnabled) return;
    await dbSyncService.ensureBootstrapped(this.categories, this.getAllSkus(), this.defaultAffiliates);
  }

  private initCategories() {
    this.categories = [
      {
        id: 'bat-dong-san',
        name: 'Bất Động Sản',
        slug: 'bat-dong-san',
        icon: 'Building2',
        description: 'Nhà phố, đất nền, căn hộ chung cư, biệt thự, kho xưởng',
        has_valuation: true,
        sort_order: 1
      },
      {
        id: 'xe-o-to',
        name: 'Xe Ô Tô',
        slug: 'xe-o-to',
        icon: 'Car',
        description: 'Sedan, SUV, Crossover, bán tải, xe điện chính hãng',
        has_valuation: true,
        sort_order: 2
      },
      {
        id: 'xe-may',
        name: 'Xe Máy',
        slug: 'xe-may',
        icon: 'Bike',
        description: 'Xe tay ga cao cấp, xe côn tay, xe số, xe máy điện',
        has_valuation: true,
        sort_order: 3
      },
      {
        id: 'may-moc-thiet-bi',
        name: 'Máy Móc & Cơ Giới',
        slug: 'may-moc-thiet-bi',
        icon: 'Tractor',
        description: 'Máy kéo nông nghiệp, máy xúc công trình công nghiệp',
        has_valuation: true,
        sort_order: 4
      },
      {
        id: 'dien-tu-cong-nghe',
        name: 'Điện Tử & Thiết Bị Số',
        slug: 'dien-tu-cong-nghe',
        icon: 'Smartphone',
        description: 'Điện thoại, laptop, tai nghe, thiết bị thông minh',
        has_valuation: false,
        sort_order: 5
      },
      {
        id: 'hang-tieu-dung',
        name: 'Hàng Tiêu Dùng & Đời Sống',
        slug: 'hang-tieu-dung',
        icon: 'ShoppingBag',
        description: 'Gia dụng thông minh, đồ bếp, thiết bị tiện ích gia đình',
        has_valuation: false,
        sort_order: 6
      }
    ];
  }

  getCategories(): CategoryItem[] {
    return this.categories;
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
      is_verified: true,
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
      is_verified: true,
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      created_at: '2026-10-15T08:00:00Z',
      last_login_at: new Date().toISOString()
    };
    this.users.set(demoAdmin.id, demoAdmin);
    this.users.set(demoAdmin.email.toLowerCase(), demoAdmin);

    // Seed scan logs
    this.scans.push(
      {
        id: crypto.randomUUID(),
        user_id: demoUser.id,
        search_query: 'Căn hộ Vinhomes Grand Park 2PN 68m2',
        category_id: 'bat-dong-san',
        products_synced: 7,
        fake_sale_detected: false,
        lowest_price: 2450000000,
        highest_price: 2850000000,
        created_at: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: crypto.randomUUID(),
        user_id: demoUser.id,
        search_query: 'Toyota Corolla Cross 1.8V 2023',
        category_id: 'xe-o-to',
        products_synced: 7,
        fake_sale_detected: false,
        lowest_price: 760000000,
        highest_price: 850000000,
        created_at: new Date(Date.now() - 3600000 * 3).toISOString()
      },
      {
        id: crypto.randomUUID(),
        user_id: demoUser.id,
        search_query: 'Máy hút bụi mini cầm tay 120W',
        category_id: 'hang-tieu-dung',
        products_synced: 7,
        fake_sale_detected: true,
        lowest_price: 195000,
        highest_price: 450000,
        created_at: new Date(Date.now() - 3600000 * 6).toISOString()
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
      is_verified: false,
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

  /**
   * Cập nhật mật khẩu mới bằng salt mới + scryptSync
   */
  updateUserPassword(userId: string, newPlainPassword: string): void {
    const user = this.findUserById(userId);
    if (!user) {
      throw new Error('Không tìm thấy tài khoản người dùng.');
    }
    const newSalt = crypto.randomBytes(16).toString('hex');
    const newHash = this.hashPassword(newPlainPassword, newSalt);
    user.salt = newSalt;
    user.password_hash = newHash;
    user.is_verified = true;
    this.users.set(user.id, user);
    this.users.set(user.email.toLowerCase().trim(), user);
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

  async findUserByEmailAsync(email: string): Promise<UserItem | null> {
    if (dbSyncService.isEnabled) {
      await this.ensureSynced();
      return dbSyncService.findUserByEmail(email);
    }
    return this.findUserByEmail(email);
  }

  async findUserByIdAsync(id: string): Promise<UserItem | null> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.findUserById(id);
    }
    return this.findUserById(id);
  }

  async createUserAsync(data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
    role?: 'USER' | 'ADMIN';
    is_verified?: boolean;
  }): Promise<UserItem> {
    if (dbSyncService.isEnabled) {
      await this.ensureSynced();
      const existing = await dbSyncService.findUserByEmail(data.email);
      if (existing) {
        throw new Error('Email này đã được đăng ký trong hệ thống.');
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const password_hash = this.hashPassword(data.password, salt);
      const now = new Date().toISOString();

      return dbSyncService.createUser({
        id: crypto.randomUUID(),
        email: data.email.toLowerCase().trim(),
        password_hash,
        salt,
        full_name: data.full_name.trim(),
        phone: data.phone?.trim() || undefined,
        role: data.role || 'USER',
        is_active: true,
        is_verified: Boolean(data.is_verified),
        created_at: now,
        last_login_at: now
      });
    }

    const user = this.createUser(data);
    if (data.is_verified) {
      user.is_verified = true;
    }
    return user;
  }

  async updateUserLastLoginAsync(userId: string): Promise<void> {
    if (dbSyncService.isEnabled) {
      await dbSyncService.updateUser(userId, { last_login_at: new Date().toISOString() });
      return;
    }
    this.updateUserLastLogin(userId);
  }

  async updateUserVerifiedAndLastLoginAsync(userId: string): Promise<UserItem | null> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.updateUser(userId, {
        is_verified: true,
        last_login_at: new Date().toISOString()
      });
    }
    const user = this.findUserById(userId);
    if (user) {
      user.is_verified = true;
      this.updateUserLastLogin(userId);
    }
    return user;
  }

  async updateUserProfileAsync(
    userId: string,
    patch: { full_name?: string; phone?: string }
  ): Promise<UserItem> {
    const cleanName = patch.full_name !== undefined ? patch.full_name.trim() : undefined;
    const cleanPhone = patch.phone !== undefined ? patch.phone.trim() : undefined;

    if (cleanName !== undefined && cleanName.length < 2) {
      throw new Error('Họ và tên phải có ít nhất 2 ký tự.');
    }

    if (dbSyncService.isEnabled) {
      const updatePayload: { full_name?: string; phone?: string | null } = {};
      if (cleanName !== undefined) updatePayload.full_name = cleanName;
      if (cleanPhone !== undefined) updatePayload.phone = cleanPhone || null;

      const updated = await dbSyncService.updateUser(userId, updatePayload);
      if (!updated) {
        throw new Error('Không tìm thấy tài khoản người dùng trên hệ thống.');
      }
      return updated;
    }

    const user = this.findUserById(userId);
    if (!user) {
      throw new Error('Không tìm thấy tài khoản người dùng.');
    }
    if (cleanName !== undefined) user.full_name = cleanName;
    if (cleanPhone !== undefined) user.phone = cleanPhone || undefined;
    this.users.set(user.id, user);
    this.users.set(user.email.toLowerCase().trim(), user);
    return user;
  }

  async updateUserPasswordAsync(userId: string, newPlainPassword: string): Promise<void> {
    if (dbSyncService.isEnabled) {
      const newSalt = crypto.randomBytes(16).toString('hex');
      const newHash = this.hashPassword(newPlainPassword, newSalt);
      const updated = await dbSyncService.updateUser(userId, {
        salt: newSalt,
        password_hash: newHash,
        is_verified: true
      });
      if (!updated) {
        throw new Error('Không tìm thấy tài khoản người dùng.');
      }
      return;
    }
    this.updateUserPassword(userId, newPlainPassword);
  }

  async getAllUsersAsync(): Promise<UserItem[]> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.listUsers();
    }
    return this.getAllUsers();
  }

  async toggleUserStatusAsync(userId: string): Promise<UserItem> {
    const user = await this.findUserByIdAsync(userId);
    if (!user) {
      throw new Error(`Không tìm thấy người dùng với ID ${userId}`);
    }
    if (user.role === 'ADMIN') {
      throw new Error('Không thể khóa tài khoản quản trị viên tối cao.');
    }

    if (dbSyncService.isEnabled) {
      const updated = await dbSyncService.updateUser(userId, { is_active: !user.is_active });
      if (!updated) {
        throw new Error(`Không tìm thấy người dùng với ID ${userId}`);
      }
      return updated;
    }

    user.is_active = !user.is_active;
    this.users.set(user.id, user);
    this.users.set(user.email.toLowerCase().trim(), user);
    return user;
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

  async saveScanLogAsync(log: Omit<SoGiaScanLog, 'id' | 'created_at'>): Promise<SoGiaScanLog> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.createScanLog(log);
    }
    return this.saveScanLog(log);
  }

  getAllScanLogs(): SoGiaScanLog[] {
    return this.scans;
  }

  async getAllScanLogsAsync(): Promise<SoGiaScanLog[]> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.listScans();
    }
    return this.getAllScanLogs();
  }

  // -------------------------------------------------------------
  // MULTI-INDUSTRY CANONICAL ASSETS SEEDING
  // -------------------------------------------------------------
  private initSeedData() {
    // 1. BẤT ĐỘNG SẢN: Vinhomes Grand Park 68m2
    const vinhomesSku: CanonicalSkuItem = {
      id: 'a3000000-0000-0000-0000-000000000003',
      sku_code: 'VAL-RE-APT-VINHOMES-GP-68M',
      brand_name: 'Vinhomes',
      model_number: 'VH-GP-2PN-68M',
      category_id: 'bat-dong-san',
      canonical_name: 'Căn hộ Vinhomes Grand Park 2PN 2WC 68m2 Sổ Hồng Riêng',
      condition: 'LIKE_NEW',
      manufacturing_year: 2022,
      base_valuation_price: 2450000000,
      technical_specs: {
        area_m2: 68.5,
        price_per_m2: 35760000,
        property_type: 'CAN_HO',
        legal_status: 'SO_HONG',
        location_province: 'TP. Hồ Chí Minh',
        location_district: 'Thành phố Thủ Đức',
        location_address: 'Phân khu The Origami, Vinhomes Grand Park, Đường Nguyễn Xiển',
        bedrooms: 2,
        bathrooms: 2,
        direction: 'Đông Nam'
      },
      evidences: [],
      created_at: '2026-11-01T08:00:00Z'
    };

    const vinhomesEvidences: MarketEvidenceItem[] = [
      {
        id: 'bev-101',
        canonical_sku_id: vinhomesSku.id,
        category_id: 'bat-dong-san',
        source_domain: 'vinhomes.vn',
        source_platform: 'Sàn Chủ Đầu Tư Vinhomes',
        seller_legal_name: 'Công ty Cổ Phần Vinhomes (Tập Đoàn Vingroup)',
        seller_tax_id: '0102671977',
        seller_phone: '1900.232389',
        seller_address: 'Khu Đô Thị Vinhomes Grand Park, TP. Thủ Đức, TP.HCM',
        source_url: 'https://vinhomes.vn/can-ho-grand-park-origami',
        listed_price: 2550000000,
        net_estimated_price: 2450000000,
        price_variance_percentage: -3.92,
        currency: 'VND',
        provenance_score: 99,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false, has_contact_phone: true },
        screenshot_s3_key: 'evidence/bds/vinhomes-68m2.png',
        screenshot_sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TSA_RFC3161_VNPT_20261108_BDS_VERIFIED',
        scraped_at: '2026-11-08T10:00:00+07:00',
        is_active: true
      },
      {
        id: 'bev-102',
        canonical_sku_id: vinhomesSku.id,
        category_id: 'bat-dong-san',
        source_domain: 'batdongsan.com.vn',
        source_platform: 'Batdongsan.com.vn (Đã Xác Thực Sổ)',
        seller_legal_name: 'Văn Phòng Công Chứng & Ký Gửi Nhà Đất Thủ Đức',
        seller_tax_id: '0316889911',
        seller_phone: '0909.112.233',
        seller_address: 'Phước Thiện, Long Bình, TP. Thủ Đức',
        source_url: 'https://batdongsan.com.vn/can-ho-vinhomes-grand-park-68m',
        listed_price: 2480000000,
        net_estimated_price: 2430000000,
        price_variance_percentage: -2.01,
        currency: 'VND',
        provenance_score: 96,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false, has_contact_phone: true },
        screenshot_s3_key: 'evidence/bds/batdongsan-vh-68m.png',
        screenshot_sha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TSA_RFC3161_VNPT_20261108_BDS2_VERIFIED',
        scraped_at: '2026-11-08T11:30:00+07:00',
        is_active: true
      },
      {
        id: 'bev-103',
        canonical_sku_id: vinhomesSku.id,
        category_id: 'bat-dong-san',
        source_domain: 'chotot.com',
        source_platform: 'Chợ Tốt Nhà (Chính Chủ Sang Tên)',
        seller_legal_name: 'Chính Chủ Ký Gửi Độc Quyền',
        seller_phone: '0918.777.888',
        source_url: 'https://nha.chotot.com/can-ho-vinhomes-thu-duc',
        listed_price: 2450000000,
        net_estimated_price: 2400000000,
        price_variance_percentage: -2.04,
        currency: 'VND',
        provenance_score: 94,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: false, is_hallucinated: false, has_contact_phone: true },
        screenshot_s3_key: 'evidence/bds/chotot-vh-68m.png',
        screenshot_sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TSA_RFC3161_VNPT_20261108_BDS3_VERIFIED',
        scraped_at: '2026-11-08T14:00:00+07:00',
        is_active: true
      }
    ];
    vinhomesSku.evidences = vinhomesEvidences;
    this.skus.set('VH-GP-2PN-68M', vinhomesSku);
    this.skus.set('VINHOMES', vinhomesSku);
    this.skus.set(vinhomesSku.sku_code, vinhomesSku);

    // 2. XE Ô TÔ: Toyota Corolla Cross 1.8V 2023
    const crossSku: CanonicalSkuItem = {
      id: 'a4000000-0000-0000-0000-000000000004',
      sku_code: 'VAL-AUTO-CAR-TOYOTA-CROSS-18V',
      brand_name: 'Toyota',
      model_number: 'COROLLA-CROSS-18V-2023',
      category_id: 'xe-o-to',
      canonical_name: 'Xe Ô Tô Toyota Corolla Cross 1.8V 2023 Nhập Khẩu Thái Lan',
      condition: 'LIKE_NEW',
      manufacturing_year: 2023,
      base_valuation_price: 785000000,
      technical_specs: {
        brand: 'Toyota',
        model: 'Corolla Cross',
        manufacturing_year: 2023,
        odo_km: 15200,
        transmission: 'TU_DONG',
        fuel_type: 'XANG',
        body_type: 'SUV',
        origin: 'NHAP_KHAU',
        engine_displacement: '1.8L Dual VVT-i 138HP'
      },
      evidences: [],
      created_at: '2026-11-02T08:00:00Z'
    };

    const crossEvidences: MarketEvidenceItem[] = [
      {
        id: 'cev-201',
        canonical_sku_id: crossSku.id,
        category_id: 'xe-o-to',
        source_domain: 'toyota.com.vn',
        source_platform: 'Toyota Sure Xe Đã Qua Sử Dụng Chính Hãng',
        seller_legal_name: 'Công ty Ô Tô Toyota Việt Nam & Đại Lý Bến Thành',
        seller_tax_id: '2500150335',
        seller_phone: '1800.1524',
        seller_address: 'Showroom Toyota Sure Bến Thành, Quận 1, TP.HCM',
        source_url: 'https://toyotasure.vn/corolla-cross-18v-2023',
        listed_price: 810000000,
        net_estimated_price: 785000000,
        price_variance_percentage: -3.08,
        currency: 'VND',
        provenance_score: 99,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false, has_contact_phone: true },
        screenshot_s3_key: 'evidence/cars/toyota-cross-sure.png',
        screenshot_sha256: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TSA_RFC3161_VNPT_20261108_CAR1_VERIFIED',
        scraped_at: '2026-11-08T09:00:00+07:00',
        is_active: true
      },
      {
        id: 'cev-202',
        canonical_sku_id: crossSku.id,
        category_id: 'xe-o-to',
        source_domain: 'oto.com.vn',
        source_platform: 'Oto.com.vn (Đã Kiểm Định 176 Hạng Mục)',
        seller_legal_name: 'Salon Ô Tô Thủ Đô Auto (MST: 0107889922)',
        seller_tax_id: '0107889922',
        seller_phone: '0983.888.999',
        seller_address: 'Đường Nguyễn Văn Cừ, Long Biên, Hà Nội',
        source_url: 'https://oto.com.vn/mua-ban-xe-toyota-corolla-cross-2023',
        listed_price: 795000000,
        net_estimated_price: 775000000,
        price_variance_percentage: -2.52,
        currency: 'VND',
        provenance_score: 96,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false, has_contact_phone: true },
        screenshot_s3_key: 'evidence/cars/oto-cross-2023.png',
        screenshot_sha256: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TSA_RFC3161_VNPT_20261108_CAR2_VERIFIED',
        scraped_at: '2026-11-08T10:30:00+07:00',
        is_active: true
      },
      {
        id: 'cev-203',
        canonical_sku_id: crossSku.id,
        category_id: 'xe-o-to',
        source_domain: 'chotot.com',
        source_platform: 'Chợ Tốt Xe (Chính Chủ Cá Nhân)',
        seller_legal_name: 'Chính Chủ Bán Lên Đời Xe',
        seller_phone: '0938.555.666',
        source_url: 'https://xe.chotot.com/toyota-cross-2023-tphcm',
        listed_price: 780000000,
        net_estimated_price: 765000000,
        price_variance_percentage: -1.92,
        currency: 'VND',
        provenance_score: 94,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: false, is_hallucinated: false, has_contact_phone: true },
        screenshot_s3_key: 'evidence/cars/chotot-cross-2023.png',
        screenshot_sha256: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TSA_RFC3161_VNPT_20261108_CAR3_VERIFIED',
        scraped_at: '2026-11-08T15:20:00+07:00',
        is_active: true
      }
    ];
    crossSku.evidences = crossEvidences;
    this.skus.set('COROLLA-CROSS-18V-2023', crossSku);
    this.skus.set('CROSS', crossSku);
    this.skus.set('TOYOTA', crossSku);
    this.skus.set(crossSku.sku_code, crossSku);

    // 3. XE MÁY: Honda SH 160i ABS 2024
    const shSku: CanonicalSkuItem = {
      id: 'a5000000-0000-0000-0000-000000000005',
      sku_code: 'VAL-MOTO-HONDA-SH-160I-ABS',
      brand_name: 'Honda',
      model_number: 'SH160I-ABS-2024',
      category_id: 'xe-may',
      canonical_name: 'Xe Máy Honda SH 160i Phanh ABS Động Cơ eSP+ 4 Van',
      condition: 'NEW',
      manufacturing_year: 2024,
      base_valuation_price: 105000000,
      technical_specs: {
        brand: 'Honda',
        model: 'SH 160i ABS',
        manufacturing_year: 2024,
        odo_km: 0,
        engine_displacement_cc: 156.9,
        vehicle_type: 'XE_TAY_GA',
        paperwork_status: 'CHINH_CHU_SANG_TEN'
      },
      evidences: [],
      created_at: '2026-11-02T08:00:00Z'
    };

    const shEvidences: MarketEvidenceItem[] = [
      {
        id: 'mev-301',
        canonical_sku_id: shSku.id,
        category_id: 'xe-may',
        source_domain: 'honda.com.vn',
        source_platform: 'HEAD Honda Phát Tiến Ủy Nhiệm',
        seller_legal_name: 'Công Ty TNHH Thương Mại Dịch Vụ Phát Tiến',
        seller_tax_id: '0301445588',
        seller_phone: '1800.6610',
        seller_address: 'Hệ Thống HEAD Phát Tiến TP.HCM',
        source_url: 'https://hondaphattien.com/sh160i-abs',
        listed_price: 108000000,
        net_estimated_price: 105000000,
        price_variance_percentage: -2.78,
        currency: 'VND',
        provenance_score: 99,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false, has_contact_phone: true },
        screenshot_s3_key: 'evidence/moto/sh160-phattien.png',
        screenshot_sha256: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TSA_RFC3161_VNPT_20261108_MOTO1_VERIFIED',
        scraped_at: '2026-11-08T08:45:00+07:00',
        is_active: true
      },
      {
        id: 'mev-302',
        canonical_sku_id: shSku.id,
        category_id: 'xe-may',
        source_domain: 'chotot.com',
        source_platform: 'HEAD Honda Kường Ngân (Hà Nội)',
        seller_legal_name: 'Công Ty TNHH Thương Mại Kường Ngân',
        seller_tax_id: '0101889933',
        seller_phone: '024.3732.6688',
        seller_address: 'Nguyễn Lương Bằng, Đống Đa, Hà Nội',
        source_url: 'https://xe.chotot.com/honda-sh-160i-kuong-ngan',
        listed_price: 106500000,
        net_estimated_price: 104500000,
        price_variance_percentage: -1.88,
        currency: 'VND',
        provenance_score: 98,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false, has_contact_phone: true },
        screenshot_s3_key: 'evidence/moto/sh160-kuongngan.png',
        screenshot_sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TSA_RFC3161_VNPT_20261108_MOTO2_VERIFIED',
        scraped_at: '2026-11-08T11:00:00+07:00',
        is_active: true
      }
    ];
    shSku.evidences = shEvidences;
    this.skus.set('SH160I-ABS-2024', shSku);
    this.skus.set('SH', shSku);
    this.skus.set('HONDA', shSku);
    this.skus.set(shSku.sku_code, shSku);

    // 4. NÔNG CƠ: Yanmar EF494T
    const yanmarSku: CanonicalSkuItem = {
      id: 'a1000000-0000-0000-0000-000000000001',
      sku_code: 'VAL-AGRI-TRAC-YANMAR-EF494T',
      brand_name: 'Yanmar',
      model_number: 'EF494T',
      category_id: 'may-moc-thiet-bi',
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
        category_id: 'may-moc-thiet-bi',
        source_domain: 'tongkhonongco.vn',
        seller_legal_name: 'Tổng Kho Cơ Giới Nông Nghiệp Việt Nam',
        seller_tax_id: '1801654321',
        seller_phone: '0901.888.999',
        source_url: 'https://tongkhonongco.vn/san-pham/may-keo-yanmar-ef494t',
        listed_price: 425000000,
        net_estimated_price: 410000000,
        price_variance_percentage: -3.53,
        currency: 'VND',
        provenance_score: 98,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false, has_contact_phone: true },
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
        category_id: 'may-moc-thiet-bi',
        source_domain: 'tongkhonongcodainam.com',
        seller_legal_name: 'Công ty Cổ Phần Máy Nông Nghiệp Đại Nam',
        seller_tax_id: '0314987654',
        seller_phone: '0903.777.666',
        source_url: 'https://tongkhonongcodainam.com/san-pham/yanmar-ef494t-chinh-hang',
        listed_price: 420000000,
        net_estimated_price: 408000000,
        price_variance_percentage: -2.86,
        currency: 'VND',
        provenance_score: 96,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false, has_contact_phone: true },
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
        category_id: 'may-moc-thiet-bi',
        source_domain: 'dailycokhithinhphat.vn',
        seller_legal_name: 'Đại Lý Cơ Khí Thịnh Phát Toàn Quốc',
        seller_tax_id: '3600987123',
        source_url: 'https://dailycokhithinhphat.vn/may-keo-yanmar-ef494t-4wd',
        listed_price: 418000000,
        net_estimated_price: 405000000,
        price_variance_percentage: -3.11,
        currency: 'VND',
        provenance_score: 94,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false },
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

    // 5. KUBOTA L5018
    const kubotaSku: CanonicalSkuItem = {
      id: 'a2000000-0000-0000-0000-000000000002',
      sku_code: 'VAL-AGRI-TRAC-KUBOTA-L5018',
      brand_name: 'Kubota',
      model_number: 'L5018',
      category_id: 'may-moc-thiet-bi',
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
        category_id: 'may-moc-thiet-bi',
        source_domain: 'kubotachinhhang.vn',
        seller_legal_name: 'Tổng Đại Lý Phân Phối Kubota Chính Hãng',
        seller_tax_id: '0309998877',
        source_url: 'https://kubotachinhhang.vn/may-keo-kubota-l5018',
        listed_price: 435000000,
        net_estimated_price: 420000000,
        price_variance_percentage: -3.45,
        currency: 'VND',
        provenance_score: 97,
        fact_check_status: 'VERIFIED',
        truth_verification_flags: { dns_valid: true, tax_id_verified: true, is_hallucinated: false },
        screenshot_s3_key: 'evidence/2026/11/kubota-l5018-saigon.png',
        screenshot_sha256: '9a8b7c6d5e4f3210fedcba98765432109876543210fedcba9876543210fedcba',
        screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600&auto=format&fit=crop&q=80',
        rfc3161_timestamp_token: 'TOKEN_RFC3161_VNPT_TSA_20261108_142000_VERIFIED_SECURE',
        scraped_at: '2026-11-08T14:20:00+07:00',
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

  async createOrderAsync(data: {
    sku_code: string;
    appraiser_email: string;
    appraiser_phone?: string;
    appraiser_org?: string;
  }): Promise<ValuationOrderItem> {
    if (dbSyncService.isEnabled) {
      await this.ensureSynced();
      const sku = this.findSku(data.sku_code);
      if (!sku) {
        throw new Error(`SKU ${data.sku_code} not found`);
      }

      const orderNumber = Math.floor(100000 + Math.random() * 900000);
      const orderCode = `SOGIA${orderNumber}`;
      const order: ValuationOrderItem = {
        id: crypto.randomUUID(),
        order_code: orderCode,
        appraiser_email: data.appraiser_email,
        appraiser_phone: data.appraiser_phone,
        appraiser_org: data.appraiser_org,
        target_canonical_sku_id: sku.sku_code || sku.id,
        amount: 150000,
        payment_status: 'PENDING',
        created_at: new Date().toISOString()
      };
      return dbSyncService.createOrder(order);
    }

    return this.createOrder(data);
  }

  async findOrderAsync(orderCode: string): Promise<ValuationOrderItem | null> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.findOrderByCode(orderCode);
    }
    return this.findOrder(orderCode);
  }

  async updateOrderAsync(orderCode: string, patch: Partial<ValuationOrderItem>): Promise<ValuationOrderItem> {
    if (dbSyncService.isEnabled) {
      const updated = await dbSyncService.updateOrderByCode(orderCode, patch);
      if (!updated) {
        throw new Error(`Order ${orderCode} not found`);
      }
      return updated;
    }
    return this.updateOrder(orderCode, patch);
  }

  async getAllOrdersAsync(): Promise<ValuationOrderItem[]> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.listOrders();
    }
    return this.getAllOrders();
  }
}

export const storeService = new StoreService();
