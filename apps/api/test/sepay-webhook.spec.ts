import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('SePAY VietQR Webhook & Payment Suite', () => {
  it('TC-05: Webhook thanh toán đủ 150.000 VNĐ mở khóa hồ sơ thành công', async () => {
    // 1. Tạo đơn hàng mới
    const createRes = await request(app)
      .post('/api/v1/valuation/dossier-orders')
      .send({
        sku_code: 'VAL-AGRI-TRAC-YANMAR-EF494T',
        appraiser_email: 'thamdinh.test@thamdinhgia.vn'
      });

    const orderCode = createRes.body.data.order_code;

    // 2. Gửi Webhook SePAY giả lập người dùng chuyển khoản đúng cú pháp
    const webhookRes = await request(app)
      .post('/api/v1/webhooks/sepay-payment')
      .send({
        content: `CHUYEN KHOAN MO KHOA HO SO ${orderCode} NGAN HANG MB`,
        transferAmount: 150000,
        referenceCode: 'FT261109001928'
      });

    expect(webhookRes.status).toBe(200);
    expect(webhookRes.body.success).toBe(true);
    expect(webhookRes.body.orderCode).toBe(orderCode);
    expect(webhookRes.body.status).toBe('FULFILLED');
    expect(webhookRes.body.eInvoiceCode).toMatch(/^EINV-SOGIA-/);

    // 3. Kiểm tra trạng thái đơn hàng đã thành COMPLETED
    const orderStatusRes = await request(app).get(`/api/v1/valuation/orders/${orderCode}`);
    expect(orderStatusRes.status).toBe(200);
    expect(orderStatusRes.body.data.status).toBe('COMPLETED');
    expect(orderStatusRes.body.data.download_url).toBeDefined();

    // 4. Tải hồ sơ PDF/HTML thành công (HTTP 200 có kèm mã băm X-Dossier-SHA256)
    const downloadRes = await request(app).get(`/api/v1/valuation/orders/${orderCode}/download`);
    expect(downloadRes.status).toBe(200);
    expect(downloadRes.headers['x-dossier-sha256']).toBeDefined();
    expect(downloadRes.text).toContain('HỒ SƠ DỮ LIỆU TÀI SẢN SO SÁNH THỊ TRƯỜNG');
    expect(downloadRes.text).toContain('TIÊU CHUẨN THẨM ĐỊNH GIÁ VIỆT NAM SỐ 08');
  });

  it('TC-06: Người dùng chuyển thiếu tiền (< 150.000 VNĐ) bị đánh dấu UNDERPAID và không mở khóa', async () => {
    const createRes = await request(app)
      .post('/api/v1/valuation/dossier-orders')
      .send({
        sku_code: 'VAL-AGRI-TRAC-YANMAR-EF494T',
        appraiser_email: 'underpaid.user@thamdinhgia.vn'
      });

    const orderCode = createRes.body.data.order_code;

    const webhookRes = await request(app)
      .post('/api/v1/webhooks/sepay-payment')
      .send({
        content: `TT ${orderCode}`,
        transferAmount: 50000, // Chuyển thiếu chỉ 50k thay vì 150k
        referenceCode: 'FT_UNDERPAID_99'
      });

    expect(webhookRes.status).toBe(400);
    expect(webhookRes.body.success).toBe(false);
    expect(webhookRes.body.message).toContain('Underpaid');

    // Kiểm tra đơn hàng không được mở khóa
    const downloadRes = await request(app).get(`/api/v1/valuation/orders/${orderCode}/download`);
    expect(downloadRes.status).toBe(403);
  });
});
