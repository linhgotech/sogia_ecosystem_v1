import request from 'supertest';
import { createApp } from '../src/app';

describe('Auth & SoGia Modular Suite', () => {
  const app = createApp();

  describe('Authentication Module', () => {
    it('TC-A1: Đăng nhập thành công với tài khoản demo và nhận token hợp lệ', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'user@sogia.vn',
          password: '123456'
        });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe('user@sogia.vn');
      expect(res.body.data.user.role).toBe('USER');
    });

    it('TC-A2: Đăng ký tài khoản người dùng mới thành công', async () => {
      const randEmail = `testuser_${Date.now()}@sogia.vn`;
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: randEmail,
          password: 'password123',
          full_name: 'Người Dùng Kiểm Thử',
          phone: '0912345678'
        });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe(randEmail);
    });

    it('TC-A3: Đăng nhập sai mật khẩu bị từ chối 401', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'user@sogia.vn',
          password: 'WRONG_PASSWORD'
        });

      expect(res.status).toBe(401);
      expect(res.body.status).toBe('error');
    });
  });

  describe('So Gia Comparison Module (5-7 Products & Locking Policy)', () => {
    it('TC-S1: Khách chưa đăng nhập quét link - Trả về 7 sản phẩm, trong đó TOP 3 nguồn sỉ bị khóa (isLocked = true)', async () => {
      const res = await request(app)
        .post('/api/v1/so-gia/compare')
        .send({
          query: 'Máy hút bụi mini cầm tay 120W'
        });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.comparativeProducts.length).toBeGreaterThanOrEqual(5);
      expect(res.body.data.comparativeProducts.length).toBeLessThanOrEqual(7);

      const products = res.body.data.comparativeProducts;
      // Dòng 1, 2, 3 phải bị khóa
      expect(products[0].isLocked).toBe(true);
      expect(products[1].isLocked).toBe(true);
      expect(products[2].isLocked).toBe(true);
      expect(products[0].lockReason).toBeDefined();

      // Dòng 4, 5, 6, 7 không bị khóa
      expect(products[3].isLocked).toBe(false);
      expect(products[4].isLocked).toBe(false);
    });

    it('TC-S2: Người dùng ĐÃ ĐĂNG NHẬP quét link - Toàn bộ 7 sản phẩm được MỞ KHÓA HOÀN TOÀN (isLocked = false)', async () => {
      // 1. Đăng nhập lấy token
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'user@sogia.vn',
          password: '123456'
        });
      const token = loginRes.body.data.token;

      // 2. Gửi request kèm Bearer token
      const res = await request(app)
        .post('/api/v1/so-gia/compare')
        .set('Authorization', `Bearer ${token}`)
        .send({
          query: 'Máy hút bụi mini cầm tay 120W'
        });

      expect(res.status).toBe(200);
      expect(res.body.data.userUnlocked).toBe(true);

      const products = res.body.data.comparativeProducts;
      // Toàn bộ các dòng đều mở khóa
      expect(products[0].isLocked).toBe(false);
      expect(products[1].isLocked).toBe(false);
      expect(products[2].isLocked).toBe(false);
      expect(products[0].price).toBeGreaterThan(0);
      expect(products[0].productUrl).toBeDefined();
    });
  });

  describe('Admin Dashboard Module', () => {
    it('TC-AD1: User thường truy cập Admin Stats bị từ chối HTTP 403', async () => {
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'user@sogia.vn',
          password: '123456'
        });
      const userToken = loginRes.body.data.token;

      const res = await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });

    it('TC-AD2: Quản trị viên (ADMIN) truy cập Dashboard nhận đầy đủ KPI', async () => {
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'admin@sogia.vn',
          password: 'admin123'
        });
      const adminToken = loginRes.body.data.token;

      const res = await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.totalUsers).toBeGreaterThanOrEqual(2);
      expect(res.body.data.totalScans).toBeDefined();
      expect(res.body.data.crawlerStatus).toBe('ACTIVE');
    });
  });
});
