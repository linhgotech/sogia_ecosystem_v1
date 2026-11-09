import { Request, Response } from 'express';
import { affiliateService } from '../services/affiliate.service';

export class SoidealController {
  /**
   * Phân tích đường link B2C (Shopee, TikTok, Lazada)
   * POST /api/v1/soideal/analyze-link
   */
  async analyzeLink(req: Request, res: Response): Promise<void> {
    try {
      const { url } = req.body;

      if (!url) {
        res.status(400).json({
          status: 'error',
          message: 'Vui lòng cung cấp URL sản phẩm sàn TMĐT.'
        });
        return;
      }

      const result = await affiliateService.analyzeProductLink(url);
      res.status(200).json({
        status: 'success',
        data: result
      });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  /**
   * Điều hướng chuyển đổi link Affiliate có gắn tracking cookie
   * GET /api/v1/soideal/redirect
   */
  async redirectAffiliate(req: Request, res: Response): Promise<void> {
    try {
      const { platform, target, sku, subid } = req.query;

      const destinationUrl = affiliateService.generateAffiliateDeeplink({
        platform: String(platform || 'Shopee'),
        target: String(target || 'general'),
        sku: String(sku || 'product'),
        subid: String(subid || 'soideal_b2c')
      });

      // Thiết lập cookie theo dõi 30 ngày
      res.cookie('sogia_aff_subid', String(subid || 'soideal_b2c'), {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: 'lax'
      });

      res.redirect(302, destinationUrl);
    } catch (err: any) {
      res.status(500).send(`Lỗi điều hướng: ${err.message}`);
    }
  }
}

export const soidealController = new SoidealController();
