import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app';
import { embeddedCrawlerService } from './services/embedded-crawler.service';
import './services/affiliate.service';
import { storeService } from './services/store.service';
import { supabaseService } from './services/supabase.service';

// Render.com tự động truyền biến PORT (thường là 10000 hoặc tùy chọn)
const PORT = Number(process.env.PORT) || 4000;
const HOST = '0.0.0.0'; // BẮT BUỘC để Render Healthcheck và Router kết nối được

const app = createApp();

const server = app.listen(PORT, HOST, () => {
  console.log(`=======================================================`);
  console.log(`🚀 SOGIA ECOSYSTEM CORE API BACKEND ONLINE (RENDER FREE READY)`);
  console.log(`📡 Listening on http://${HOST}:${PORT}`);
  console.log(`🗄️  Database: ${supabaseService.isConfigured ? 'Supabase PostgreSQL Connected' : 'NOT CONFIGURED (Set SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY)'}`);
  console.log(`🛡️  B2B ValDex & B2C So Giá Ready`);
  console.log(`💰 SePAY VietQR Webhook: /api/v1/webhooks/sepay-payment`);
  console.log(`=======================================================`);

  void storeService.ensureSynced();

  // Tự động kích hoạt luồng cào nền tích hợp (Tiết kiệm 100% chi phí Worker riêng)
  embeddedCrawlerService.start();
});

// Xử lý Graceful Shutdown khi Render triển khai phiên bản mới hoặc khởi động lại
const gracefulShutdown = (signal: string) => {
  console.log(`[System] Nhận tín hiệu ${signal}. Đang đóng các kết nối an toàn...`);
  embeddedCrawlerService.stop();
  server.close(() => {
    console.log('[System] Đã đóng máy chủ HTTP hoàn tất. Tạm biệt!');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
