import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 200 },
    { duration: '1m', target: 1500 },
    { duration: '30s', target: 3000 },
    { duration: '1m', target: 500 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<450'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const BASE_URL = __ENV.TARGET_URL || 'http://localhost:4000';
  
  // 1. Kiểm tra tải Tra cứu tài sản so sánh B2B (Yanmar EF494T)
  const res = http.get(`${BASE_URL}/api/v1/valuation/assets/EF494T`);
  check(res, {
    'Status is 200': (r) => r.status === 200,
    'Has at least 3 comparables': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.data && body.data.evidences && body.data.evidences.length >= 3;
      } catch (e) {
        return false;
      }
    },
    'Has SHA-256 evidence hash': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.data.evidences[0].screenshot_sha256.length === 64;
      } catch (e) {
        return false;
      }
    }
  });

  // 2. Kiểm tra tải B2C Phân tích link Shopee
  const payloadB2C = JSON.stringify({
    url: 'https://shopee.vn/may-hut-bui-cam-tay-i.123456.789012'
  });
  const resB2C = http.post(`${BASE_URL}/api/v1/soideal/analyze-link`, payloadB2C, {
    headers: { 'Content-Type': 'application/json' },
  });
  check(resB2C, {
    'B2C Status is 200': (r) => r.status === 200,
    'B2C Returns better deals': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.data && body.data.betterDeals && body.data.betterDeals.length > 0;
      } catch (e) {
        return false;
      }
    }
  });

  sleep(1);
}
