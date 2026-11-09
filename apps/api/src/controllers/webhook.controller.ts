import { Request, Response } from 'express';
import { sepayWebhookService } from '../services/sepay-webhook.service';
import { securityService } from '../services/security.service';

export class WebhookController {
  /**
   * Tiếp nhận Webhook thanh toán VietQR từ SePAY
   * Áp dụng bảo mật Timing-Safe HMAC & Chống Tấn Công Bằng Kênh Thời Gian
   * POST /api/v1/webhooks/sepay-payment
   */
  async handleSepayWebhook(req: Request, res: Response): Promise<void> {
    try {
      const configuredApiKey = process.env.SEPAY_WEBHOOK_SECRET;
      const incomingAuth = (req.headers['authorization'] || req.headers['x-api-key']) as string | undefined;

      // Bảo mật cấp cao: Xác thực Timing-Safe HMAC
      if (configuredApiKey && incomingAuth) {
        const isAuthorized = securityService.verifyTimingSafeHmac(incomingAuth, configuredApiKey);
        if (!isAuthorized) {
          console.warn('[Security Alert] Phát hiện sai lệch chữ ký Webhook hoặc Timing Attack!');
          res.status(401).json({
            success: false,
            message: 'Unauthorized: Invalid Cryptographic Signature.'
          });
          return;
        }
      }

      const payload = req.body;
      const result = await sepayWebhookService.handleIncomingPayment(payload);

      if (!result.success) {
        res.status(400).json(result);
        return;
      }

      res.status(200).json(result);
    } catch (err: any) {
      console.error('[Webhook Fatal Error]', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const webhookController = new WebhookController();
