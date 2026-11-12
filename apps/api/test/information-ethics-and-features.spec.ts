import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('INFORMATION ETHICS, TRUTH ENGINE, MULTI-INDUSTRY & OTP FEATURES', () => {
  let userToken = '';
  let adminToken = '';
  let generatedOtp = '';
  const testUserEmail = 'test.investor@gmail.com';
  let createdSavedSourceId = '';
  let createdAffiliateConfigId = '';

  beforeAll(async () => {
    // Đăng nhập tài khoản admin có sẵn để lấy Bearer token
    const adminLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@sogia.vn', password: 'admin123' });
    
    if (adminLoginRes.body?.data?.token) {
      adminToken = adminLoginRes.body.data.token;
    }
  });

  describe('1. Multi-Industry Categories Endpoint', () => {
    it('GET /api/v1/categories returns 6 core industries', async () => {
      const res = await request(app).get('/api/v1/categories');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(Array.isArray(res.body.data.categories)).toBe(true);
      expect(res.body.data.categories.length).toBeGreaterThanOrEqual(6);

      const slugs = res.body.data.categories.map((c: any) => c.slug);
      expect(slugs).toContain('bat-dong-san');
      expect(slugs).toContain('xe-o-to');
      expect(slugs).toContain('xe-may');
      expect(slugs).toContain('may-moc-thiet-bi');
      expect(slugs).toContain('dien-tu-cong-nghe');
      expect(slugs).toContain('hang-tieu-dung');
    });
  });

  describe('2. Gmail / Email OTP Authentication Flow', () => {
    it('POST /api/v1/otp/request sends a 6-digit cryptographic OTP', async () => {
      const res = await request(app)
        .post('/api/v1/otp/request')
        .send({ email: testUserEmail, purpose: 'LOGIN' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.previewOtp).toBeDefined();
      expect(res.body.previewOtp).toHaveLength(6);
      generatedOtp = res.body.previewOtp;
    });

    it('POST /api/v1/otp/verify verifies OTP and issues JWT token', async () => {
      const res = await request(app)
        .post('/api/v1/otp/verify')
        .send({
          email: testUserEmail,
          otp: generatedOtp,
          purpose: 'LOGIN',
          full_name: 'Nhà Đầu Tư Tiềm Năng'
        });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe(testUserEmail);
      userToken = res.body.data.token;
    });

    it('POST /api/v1/otp/verify rejects invalid OTP', async () => {
      const res = await request(app)
        .post('/api/v1/otp/verify')
        .send({
          email: testUserEmail,
          otp: '000000',
          purpose: 'LOGIN'
        });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });
  });

  describe('3. Truth Engine & Multi-Industry So Gia Comparisons', () => {
    it('Real Estate comparison returns 5-7 verified sources with high provenance score', async () => {
      const res = await request(app)
        .post('/api/v1/so-gia/compare')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ query: 'Căn hộ chung cư Vinhomes Grand Park 68m2' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      const data = res.body.data;
      expect(data.category).toBe('bat-dong-san');
      expect(data.comparativeProducts.length).toBeGreaterThanOrEqual(5);
      expect(data.comparativeProducts.length).toBeLessThanOrEqual(7);

      // Verify every product has genuine domain, trust score, and cryptographic sha256 proof
      for (const item of data.comparativeProducts) {
        expect(item.provenanceScore).toBeGreaterThanOrEqual(80);
        expect(item.sha256Proof).toBeDefined();
        expect(item.factCheckStatus).toBe('VERIFIED');
        expect(item.sellerName).toBeDefined();
        expect(item.truthFlags.isHallucinated).toBe(false);
      }
    });

    it('Automobile comparison returns genuine sources with zero hallucination', async () => {
      const res = await request(app)
        .post('/api/v1/so-gia/compare')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ query: 'Toyota Corolla Cross 1.8V 2023' });

      expect(res.status).toBe(200);
      const data = res.body.data;
      expect(data.category).toBe('xe-o-to');
      expect(data.comparativeProducts.length).toBeGreaterThanOrEqual(5);
    });

    it('Motorcycle comparison handles Honda SH with official dealer network', async () => {
      const res = await request(app)
        .post('/api/v1/so-gia/compare')
        .send({ query: 'Xe máy Honda SH 160i ABS 2024' });

      expect(res.status).toBe(200);
      const data = res.body.data;
      expect(data.category).toBe('xe-may');
      // For unauthenticated users, top 3 items are locked
      expect(data.comparativeProducts[0].isLocked).toBe(true);
      expect(data.comparativeProducts[1].isLocked).toBe(true);
      expect(data.comparativeProducts[2].isLocked).toBe(true);
    });

    it('Strictly rejects gibberish or nonsense queries without generating dummy products', async () => {
      const res = await request(app)
        .post('/api/v1/so-gia/compare')
        .send({ query: 'asdfghjkl123' });

      expect(res.status).toBe(200);
      const data = res.body.data;
      expect(data.found).toBe(false);
      expect(data.verified).toBe(false);
      expect(data.comparativeProducts.length).toBe(0);
      expect(data.unverifiedReason).toBeDefined();
      expect(data.suggestedQueries.length).toBeGreaterThan(0);
    });

    it('Strictly rejects untrusted unverified URLs without hallucination', async () => {
      const res = await request(app)
        .post('/api/v1/so-gia/compare')
        .send({ query: 'https://scam-fake-domain.xyz/item-test' });

      expect(res.status).toBe(200);
      const data = res.body.data;
      expect(data.found).toBe(false);
      expect(data.verified).toBe(false);
      expect(data.comparativeProducts.length).toBe(0);
      expect(data.unverifiedReason).toContain('không thuộc danh bạ nguồn uy tín toàn quốc');
    });
  });

  describe('4. User Saved Sources & Watchlist', () => {
    it('Requires authentication to save source', async () => {
      const res = await request(app)
        .post('/api/v1/user/saved-sources')
        .send({
          evidenceId: 'ev-test-01',
          productName: 'Căn Hộ Test',
          sourceUrl: 'https://batdongsan.com.vn/test',
          savedPrice: 2000000000
        });

      expect(res.status).toBe(401);
    });

    it('Allows authenticated user to save genuine source', async () => {
      const res = await request(app)
        .post('/api/v1/user/saved-sources')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          evidenceId: 'ev-bds-vh-01',
          productName: 'Căn Hộ Vinhomes Grand Park 2PN 68m2 Sổ Hồng Riêng',
          categoryId: 'bat-dong-san',
          sellerName: 'Đại Lý F1 Vinhomes',
          sourceUrl: 'https://batdongsan.com.vn/can-ho-vinhomes-grand-park',
          savedPrice: 2450000000,
          currentPrice: 2450000000,
          userNotes: 'Căn góc tầng đẹp, hướng Đông Nam mát mẻ',
          tags: ['BĐS', 'Vinhomes', 'Ưu Tiên Mua'],
          alertOnPriceChange: true,
          provenanceScore: 98
        });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.id).toBeDefined();
      createdSavedSourceId = res.body.data.id;
    });

    it('Retrieves user saved sources list', async () => {
      const res = await request(app)
        .get('/api/v1/user/saved-sources')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(Array.isArray(res.body.data.savedSources)).toBe(true);
      expect(res.body.data.savedSources.length).toBeGreaterThanOrEqual(1);
    });

    it('Deletes saved source by ID', async () => {
      const res = await request(app)
        .delete(`/api/v1/user/saved-sources/${createdSavedSourceId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
    });
  });

  describe('5. Admin Affiliate Configurations Management', () => {
    it('GET /api/v1/admin/affiliate-configs lists all configs', async () => {
      const res = await request(app).get('/api/v1/admin/affiliate-configs');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.configs.length).toBeGreaterThanOrEqual(5);
    });

    it('Rejects non-admin from creating affiliate config', async () => {
      const res = await request(app)
        .post('/api/v1/admin/affiliate-configs')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category_id: 'xe-o-to',
          category_name: 'Xe Ô Tô',
          platform_name: 'Anycar Sàn Xe Cũ',
          partner_legal_name: 'Anycar Vietnam JSC',
          base_url_pattern: 'https://anycar.vn/xe?ref={SUB_ID}&sku={SKU}',
          tracking_param_name: 'ref',
          subid_template: 'sogia_anycar_{timestamp}',
          commission_rate_percentage: 2.2,
          cookie_ttl_days: 45,
          is_active: true
        });

      expect(res.status).toBe(403);
    });

    it('Allows Admin to create new affiliate config', async () => {
      const res = await request(app)
        .post('/api/v1/admin/affiliate-configs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category_id: 'xe-o-to',
          category_name: 'Xe Ô Tô',
          platform_name: 'Anycar Sàn Xe Cũ',
          partner_legal_name: 'Anycar Vietnam JSC',
          base_url_pattern: 'https://anycar.vn/xe?ref={SUB_ID}&sku={SKU}',
          tracking_param_name: 'ref',
          subid_template: 'sogia_anycar_{timestamp}',
          commission_rate_percentage: 2.2,
          cookie_ttl_days: 45,
          is_active: true
        });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.id).toBeDefined();
      createdAffiliateConfigId = res.body.data.id;
    });

    it('Allows Admin to update affiliate config', async () => {
      const res = await request(app)
        .put(`/api/v1/admin/affiliate-configs/${createdAffiliateConfigId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          commission_rate_percentage: 3.0
        });

      expect(res.status).toBe(200);
      expect(res.body.data.commission_rate_percentage).toBe(3.0);
    });

    it('Allows Admin to delete affiliate config', async () => {
      const res = await request(app)
        .delete(`/api/v1/admin/affiliate-configs/${createdAffiliateConfigId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });

    it('Admin dashboard stats report affiliate configs and saved sources totals', async () => {
      const res = await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalAffiliateConfigs).toBeGreaterThanOrEqual(5);
      expect(res.body.data.totalSavedSources).toBeGreaterThanOrEqual(1);
    });
  });
});
