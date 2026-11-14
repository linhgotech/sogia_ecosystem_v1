import request from 'supertest';
import { createApp } from '../src/app';
import { authService } from '../src/services/auth.service';

describe('Security, Auth Recovery, Pagination & Bulk Operations', () => {
  const app = createApp();
  const testEmail = `sec_test_${Date.now()}@sogia.vn`;
  let userToken = '';

  it('TC-SEC-1: Đăng ký tài khoản mới thành công và từ chối email trùng lặp', async () => {
    const first = await request(app).post('/api/v1/auth/register').send({
      email: testEmail,
      password: 'Password@123',
      full_name: 'Kiểm Thử Bảo Mật',
    });
    expect(first.status).toBe(201);
    expect(first.body.data.token).toBeDefined();
    userToken = first.body.data.token;

    const dup = await request(app).post('/api/v1/auth/register').send({
      email: testEmail.toUpperCase(),
      password: 'Password@999',
      full_name: 'Trùng Email',
    });
    expect(dup.status).toBe(400);
    expect(dup.body.status).toBe('error');
  });

  it('TC-SEC-2: Quên mật khẩu - kiểm tra email, gửi OTP, xác thực OTP và đặt mật khẩu mới', async () => {
    const unknownRes = await request(app)
      .post('/api/v1/auth/forgot-password/request-otp')
      .send({ email: 'not_found_12345@sogia.vn' });
    expect(unknownRes.status).toBe(400);

    const reqRes = await request(app)
      .post('/api/v1/auth/forgot-password/request-otp')
      .send({ email: testEmail });
    expect(reqRes.status).toBe(200);
    expect(reqRes.body.previewOtp).toMatch(/^\d{6}$/);

    const verifyRes = await request(app)
      .post('/api/v1/auth/forgot-password/verify-otp')
      .send({ email: testEmail, otp: reqRes.body.previewOtp });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.resetToken).toBeDefined();

    const resetRes = await request(app).post('/api/v1/auth/forgot-password/reset').send({
      email: testEmail,
      resetToken: verifyRes.body.data.resetToken,
      newPassword: 'NewPassword@456',
    });
    expect(resetRes.status).toBe(200);

    const oldPassLogin = await request(app).post('/api/v1/auth/login').send({
      email: testEmail,
      password: 'Password@123',
    });
    expect(oldPassLogin.status).toBe(401);

    const newPassLogin = await request(app).post('/api/v1/auth/login').send({
      email: testEmail,
      password: 'NewPassword@456',
    });
    expect(newPassLogin.status).toBe(200);
  });

  it('TC-SEC-3: Sai mật khẩu quá 3 lần sẽ khóa 5 giây và yêu cầu CAPTCHA SVG hợp lệ', async () => {
    const lockEmail = `lock_test_${Date.now()}@sogia.vn`;
    await request(app).post('/api/v1/auth/register').send({
      email: lockEmail,
      password: 'CorrectPassword1',
      full_name: 'Lock Test User',
    });

    // 3 lần sai đầu (<= 3): 401 chưa khóa
    for (let i = 1; i <= 3; i++) {
      const failRes = await request(app).post('/api/v1/auth/login').send({
        email: lockEmail,
        password: 'WrongPassword',
      });
      expect(failRes.status).toBe(401);
      expect(failRes.body.failedAttempts).toBe(i);
      expect(failRes.body.requiresCaptcha).toBe(false);
    }

    // Lần sai thứ 4 (> 3): khóa 5 giây + bật CAPTCHA
    const lockRes = await request(app).post('/api/v1/auth/login').send({
      email: lockEmail,
      password: 'WrongPassword',
    });
    expect(lockRes.status).toBe(429);
    expect(lockRes.body.lockedRemainingSeconds).toBe(5);
    expect(lockRes.body.requiresCaptcha).toBe(true);

    // Thử trong thời gian đang khóa vẫn trả 429
    const duringLock = await request(app).post('/api/v1/auth/login').send({
      email: lockEmail,
      password: 'CorrectPassword1',
    });
    expect(duringLock.status).toBe(429);

    // Endpoint lấy CAPTCHA trả về svgDataUri + captchaToken
    const capRes = await request(app).get('/api/v1/auth/captcha');
    expect(capRes.status).toBe(200);
    expect(capRes.body.data.svgDataUri).toContain('data:image/svg+xml;base64,');
    expect(authService.verifyCaptcha(capRes.body.data.captchaToken, 'BAD00')).toBe(false);
  });

  it('TC-PAG-1: Phân trang danh sách Nguồn đã lưu và xóa hàng loạt (bulk-delete)', async () => {
    const ids: string[] = [];
    for (let i = 1; i <= 3; i++) {
      const saveRes = await request(app)
        .post('/api/v1/user/saved-sources')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          evidenceId: `bulk-ev-${i}-${Date.now()}`,
          productName: `Sản phẩm kiểm thử ${i}`,
          categoryId: 'hang-tieu-dung',
          sellerName: 'Cửa hàng A',
          sourceUrl: `https://example.com/item-${i}`,
          savedPrice: 100000 * i,
        });
      expect(saveRes.status).toBe(201);
      ids.push(saveRes.body.data.id);
    }

    const pageRes = await request(app)
      .get('/api/v1/user/saved-sources?page=1&limit=2')
      .set('Authorization', `Bearer ${userToken}`);
    expect(pageRes.status).toBe(200);
    expect(pageRes.body.data.savedSources.length).toBe(2);
    expect(pageRes.body.data.pagination).toMatchObject({
      page: 1,
      limit: 2,
      total: 3,
      totalPages: 2,
    });

    const bulkRes = await request(app)
      .post('/api/v1/user/saved-sources/bulk-delete')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ids: ids.slice(0, 2) });
    expect(bulkRes.status).toBe(200);
    expect(bulkRes.body.data.deletedCount).toBe(2);

    const afterRes = await request(app)
      .get('/api/v1/user/saved-sources?page=1&limit=5')
      .set('Authorization', `Bearer ${userToken}`);
    expect(afterRes.body.data.pagination.total).toBe(1);
  });

  it('TC-PAG-2: Admin endpoints hỗ trợ phân trang độc lập từng danh sách', async () => {
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@sogia.vn',
      password: 'admin123',
    });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.data.token;

    const usersPage = await request(app)
      .get('/api/v1/admin/users?page=1&limit=1')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(usersPage.status).toBe(200);
    expect(usersPage.body.data.users.length).toBe(1);
    expect(usersPage.body.data.pagination.limit).toBe(1);

    const affPage = await request(app)
      .get('/api/v1/admin/affiliate-configs?page=1&limit=2');
    expect(affPage.status).toBe(200);
    expect(affPage.body.data.configs.length).toBeLessThanOrEqual(2);
    expect(affPage.body.data.pagination.limit).toBe(2);
  });

  it('TC-PROF-1: Cập nhật hồ sơ người dùng qua PUT /api/v1/auth/profile và đồng bộ qua /auth/me', async () => {
    const updateRes = await request(app)
      .put('/api/v1/auth/profile')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        full_name: 'A Linh',
        phone: '02020202202',
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.full_name).toBe('A Linh');
    expect(updateRes.body.data.user.phone).toBe('02020202202');

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${updateRes.body.data.token || userToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.full_name).toBe('A Linh');
    expect(meRes.body.data.user.phone).toBe('02020202202');
  });
});
