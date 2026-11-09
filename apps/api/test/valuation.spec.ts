import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('Valuation B2B API Suite', () => {
  it('TC-01: Tra cứu SKU Yanmar EF494T trả về tối thiểu 3 tài sản so sánh có SHA-256', async () => {
    const res = await request(app).get('/api/v1/valuation/assets/EF494T');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.data.brand_name).toBe('Yanmar');
    expect(res.body.data.evidences.length).toBeGreaterThanOrEqual(3);

    const firstEvidence = res.body.data.evidences[0];
    expect(firstEvidence.screenshot_sha256).toBeDefined();
    expect(firstEvidence.screenshot_sha256.length).toBe(64);
    expect(firstEvidence.rfc3161_timestamp_token).toContain('RFC3161');
  });

  it('TC-02: Tra cứu SKU không tồn tại trả về 404 ASSET_NOT_FOUND', async () => {
    const res = await request(app).get('/api/v1/valuation/assets/UNKNOWN-MODEL-999');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('ASSET_NOT_FOUND');
  });

  it('TC-03: Khởi tạo đơn hàng hồ sơ chứng lý (150.000 VNĐ) trả về VietQR Payload', async () => {
    const res = await request(app)
      .post('/api/v1/valuation/dossier-orders')
      .send({
        sku_code: 'VAL-AGRI-TRAC-YANMAR-EF494T',
        appraiser_email: 'thamdinhvien.pro@thamdinhgia.vn',
        appraiser_org: 'Công Ty CP Thẩm Định Giá Sài Gòn'
      });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.data.order_code).toMatch(/^SOGIA\d{6}$/);
    expect(res.body.data.amount).toBe(150000);
    expect(res.body.data.vietqr_payload_url).toContain('vietqr.io');
    expect(res.body.data.status).toBe('PENDING');
  });

  it('TC-04: Cố tình tải hồ sơ khi chưa thanh toán phải bị chặn HTTP 403', async () => {
    const createRes = await request(app)
      .post('/api/v1/valuation/dossier-orders')
      .send({
        sku_code: 'VAL-AGRI-TRAC-YANMAR-EF494T',
        appraiser_email: 'test.unpaid@thamdinhgia.vn'
      });

    const orderCode = createRes.body.data.order_code;
    const downloadRes = await request(app).get(`/api/v1/valuation/orders/${orderCode}/download`);

    expect(downloadRes.status).toBe(403);
    expect(downloadRes.text).toContain('chưa hoàn tất thanh toán VietQR');
  });
});
