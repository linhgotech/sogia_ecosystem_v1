import { Request, Response } from 'express';
import { soGiaController } from './so-gia.controller';

export class SoidealController {
  /**
   * Phân tích đường link B2C (Shopee, TikTok, Lazada) - Backward compatible
   * POST /api/v1/soideal/analyze-link
   */
  async analyzeLink(req: Request, res: Response): Promise<void> {
    return soGiaController.compare(req, res);
  }

  /**
   * Điều hướng chuyển đổi link Affiliate có gắn tracking cookie - Backward compatible
   * GET /api/v1/soideal/redirect
   */
  async redirectAffiliate(req: Request, res: Response): Promise<void> {
    return soGiaController.redirect(req, res);
  }
}

export const soidealController = new SoidealController();
