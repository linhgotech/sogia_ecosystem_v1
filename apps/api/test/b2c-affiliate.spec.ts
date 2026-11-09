import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('B2C SoiDeal & Affiliate Engine Suite', () => {
  it('TC-07: Phân tích đường link Shopee bóc trần giá ảo và đưa ra nguồn xưởng tốt hơn', async () => {
    const res = await request(app)
      .post('/api/v1/soideal/analyze-link')
      .send({
        url: 'https://shopee.vn/may-hut-bui-cam-tay-i.123456.789012'
      });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.data.platform).toBe('Shopee');
    expect(res.body.data.priceHistory.length).toBeGreaterThan(0);
    expect(res.body.data.betterDeals.length).toBeGreaterThanOrEqual(1);

    const deal = res.body.data.betterDeals[0];
    expect(deal.affiliateDeeplink).toContain('/api/v1/soideal/redirect');
  });

  it('TC-08: Điều hướng Affiliate trả về HTTP 302 và gắn tracking cookie', async () => {
    const res = await request(app)
      .get('/api/v1/soideal/redirect?platform=Shopee&sku=TestDevice&subid=user_campaign_01');

    expect(res.status).toBe(302);
    expect(res.headers.location).toContain('shope.ee');
    expect(res.headers.location).toContain('aff_track_id');
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('TC-09: Chatbot Trợ lý AI trả lời đúng quy chuẩn Tiêu chuẩn 08', async () => {
    const res = await request(app)
      .post('/api/v1/assistant/chat')
      .send({
        message: 'Hồ sơ này có đúng theo Tiêu chuẩn Thẩm định giá số 08 không?'
      });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.reply).toContain('Tiêu chuẩn Thẩm định giá Việt Nam số 08');
    expect(res.body.reply).toContain('03 tài sản so sánh');
    expect(res.body.reply).toContain('SHA-256');
  });
});
