import { Request, Response } from 'express';
import { sepayWebhookService } from '../services/sepay-webhook.service';

export class WebhookController {
  /**
   * Tiếp nhận Webhook thanh toán VietQR từ SePAY
   * POST /api/v1/webhooks/sepay-payment
   */
  async handleSepayWebhook(req: Request, res: Response): Promise<void> {
    try {
      // Xác thực API Key nếu được cấu hình
      const configuredApiKey = process.env.SEPAY_WEBHOOK_SECRET;
      const incomingAuth = req.headers['authorization'] || req.headers['x-api-key'];

      if (configuredApiKey && incomingAuth) {
        const token = incomingAuth.toString().replace(/Bearer\s+|Apikey\s+/i, '').trim();
        if (token !== configuredApiKey) {
          res.status(401).json({
            success: false,
            message: 'Unauthorized: Invalid SePAY Webhook Secret.'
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
      console.error('[Webhook Error]', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const webhookController = new WebhookController();
