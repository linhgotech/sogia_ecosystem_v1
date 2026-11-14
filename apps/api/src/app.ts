import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { valuationController } from './controllers/valuation.controller';
import { webhookController } from './controllers/webhook.controller';
import { soGiaController } from './controllers/so-gia.controller';
import { authController } from './controllers/auth.controller';
import { adminController } from './controllers/admin.controller';
import { assistantController } from './controllers/assistant.controller';
import { otpController } from './controllers/otp.controller';
import { affiliateController } from './controllers/affiliate.controller';
import { savedSourceController } from './controllers/saved-source.controller';
import { storeService } from './services/store.service';
import { supabaseService } from './services/supabase.service';

export function createApp(): Application {
  const app = express();

  // Cấu hình CORS linh hoạt cho Render Web Service kết nối với Vercel
  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
    : ['http://localhost:3000', 'https://sogia.vn'];

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          allowedOrigins.includes(origin) ||
          origin.endsWith('.vercel.app') ||
          origin.includes('localhost')
        ) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'x-api-key']
    })
  );

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Healthcheck cho Render.com (Health Check Path: /api/health)
  app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'UP',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      service: 'Hệ Sinh Thái So Giá (SoGia Ecosystem) - Core API',
      environment: process.env.NODE_ENV || 'production',
      database: supabaseService.isConfigured ? 'supabase-postgresql' : 'not-configured',
      version: '2.0.0'
    });
  });

  // -------------------------------------------------------------
  // MODULE 1: AUTHENTICATION (Đăng nhập / Đăng ký / CAPTCHA / Hồ sơ / Quên MK OTP)
  // -------------------------------------------------------------
  app.post('/api/v1/auth/register', (req, res) => authController.register(req, res));
  app.get('/api/v1/auth/captcha', (req, res) => authController.getCaptcha(req, res));
  app.post('/api/v1/auth/login', (req, res) => authController.login(req, res));
  app.post('/api/v1/auth/forgot-password/request-otp', (req, res) => authController.requestForgotPasswordOtp(req, res));
  app.post('/api/v1/auth/forgot-password/verify-otp', (req, res) => authController.verifyForgotPasswordOtp(req, res));
  app.post('/api/v1/auth/forgot-password/reset', (req, res) => authController.resetForgotPassword(req, res));
  app.get('/api/v1/auth/me', (req, res) => authController.me(req, res));
  app.put('/api/v1/auth/profile', (req, res) => authController.updateProfile(req, res));

  // -------------------------------------------------------------
  // MODULE 2: SO GIÁ (Đồng bộ 5-7 sản phẩm, bóc tách giá ảo)
  // -------------------------------------------------------------
  app.post('/api/v1/so-gia/compare', (req, res) => soGiaController.compare(req, res));
  app.post('/api/v1/so-gia/analyze-link', (req, res) => soGiaController.compare(req, res));
  app.get('/api/v1/so-gia/redirect', (req, res) => soGiaController.redirect(req, res));

  // Backward compatibility alias cho các client/test suite cũ
  app.post('/api/v1/soideal/analyze-link', (req, res) => soGiaController.compare(req, res));
  app.get('/api/v1/soideal/redirect', (req, res) => soGiaController.redirect(req, res));

  // -------------------------------------------------------------
  // MODULE 3: ADMIN DASHBOARD (Quản trị hệ thống)
  // -------------------------------------------------------------
  app.get('/api/v1/admin/stats', (req, res) => adminController.getDashboardStats(req, res));
  app.get('/api/v1/admin/users', (req, res) => adminController.getUsers(req, res));
  app.put('/api/v1/admin/users/:userId/toggle-status', (req, res) => adminController.toggleUserStatus(req, res));
  app.get('/api/v1/admin/scans', (req, res) => adminController.getScans(req, res));
  app.get('/api/v1/admin/orders', (req, res) => adminController.getOrders(req, res));

  // -------------------------------------------------------------
  // MODULE 4: B2B VALUATION (Thẩm định giá tài sản & hồ sơ chứng lý)
  // -------------------------------------------------------------
  app.get('/api/v1/valuation/assets/:model', (req, res) => valuationController.getAssetByModel(req, res));
  app.post('/api/v1/valuation/dossier-orders', (req, res) => valuationController.createDossierOrder(req, res));
  app.get('/api/v1/valuation/orders/:orderCode', (req, res) => valuationController.getOrderStatus(req, res));
  app.get('/api/v1/valuation/orders/:orderCode/download', (req, res) => valuationController.downloadDossier(req, res));

  // -------------------------------------------------------------
  // MODULE 5: PAYMENT WEBHOOK (SePAY VietQR)
  // -------------------------------------------------------------
  app.post('/api/v1/webhooks/sepay-payment', (req, res) => webhookController.handleSepayWebhook(req, res));

  // -------------------------------------------------------------
  // MODULE 6: AI ASSISTANT (Trợ lý So Giá & Tiêu Chuẩn 08)
  // -------------------------------------------------------------
  app.post('/api/v1/assistant/chat', (req, res) => assistantController.chat(req, res));

  // -------------------------------------------------------------
  // MODULE 7: DANH MỤC LĨNH VỰC NGÀNH NGHỀ (Bất động sản, Ô tô, Xe máy,...)
  // -------------------------------------------------------------
  app.get('/api/v1/categories', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'success',
      data: {
        categories: storeService.getCategories()
      }
    });
  });

  // -------------------------------------------------------------
  // MODULE 8: GMAIL / EMAIL OTP AUTHENTICATION
  // -------------------------------------------------------------
  app.post('/api/v1/otp/request', (req, res) => otpController.requestOtp(req, res));
  app.post('/api/v1/otp/verify', (req, res) => otpController.verifyOtp(req, res));

  // -------------------------------------------------------------
  // MODULE 9: NGUỒN ĐÃ LƯU & GIÁM SÁT GIÁ (User Saved Sources)
  // -------------------------------------------------------------
  app.post('/api/v1/user/saved-sources', (req, res) => savedSourceController.saveSource(req, res));
  app.get('/api/v1/user/saved-sources', (req, res) => savedSourceController.getMySavedSources(req, res));
  app.post('/api/v1/user/saved-sources/bulk-delete', (req, res) => savedSourceController.bulkDeleteSavedSources(req, res));
  app.delete('/api/v1/user/saved-sources/:id', (req, res) => savedSourceController.deleteSavedSource(req, res));

  // -------------------------------------------------------------
  // MODULE 10: CẤU HÌNH MẠNG LƯỚI AFFILIATE & ĐỐI TÁC (Admin)
  // -------------------------------------------------------------
  app.get('/api/v1/admin/affiliate-configs', (req, res) => affiliateController.getAllConfigs(req, res));
  app.post('/api/v1/admin/affiliate-configs', (req, res) => affiliateController.createConfig(req, res));
  app.put('/api/v1/admin/affiliate-configs/:id', (req, res) => affiliateController.updateConfig(req, res));
  app.delete('/api/v1/admin/affiliate-configs/:id', (req, res) => affiliateController.deleteConfig(req, res));

  return app;
}
