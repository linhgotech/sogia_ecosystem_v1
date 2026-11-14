import { Request, Response } from 'express';
import { soGiaService } from '../services/so-gia.service';
import { authService } from '../services/auth.service';
import { storeService } from '../services/store.service';
import { UserItem } from '../types';

export class SoGiaController {
  /**
   * Tra cứu hoặc quét link đồng bộ 5 đến 7 sản phẩm so giá
   * POST /api/v1/so-gia/compare
   * POST /api/v1/so-gia/analyze-link (backward compatible)
   */
  async compare(req: Request, res: Response): Promise<void> {
    try {
      const queryOrUrl = req.body.url || req.body.query || req.body.keyword || '';

      if (!queryOrUrl || typeof queryOrUrl !== 'string') {
        res.status(400).json({
          status: 'error',
          message: 'Vui lòng cung cấp từ khóa hoặc đường link sản phẩm để so giá.'
        });
        return;
      }

      // Kiểm tra user đăng nhập (nếu có gửi token trong header)
      let currentUser: UserItem | null = null;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const payload = authService.verifyToken(token);
        if (payload) {
          currentUser = await storeService.findUserByIdAsync(payload.userId);
        }
      }

      const result = await soGiaService.compareProducts(queryOrUrl, currentUser);

      // Định dạng phản hồi tương thích cả cấu trúc mới và cấu trúc cũ cho unit test
      res.status(200).json({
        status: 'success',
        data: {
          ...result,
          // Backward-compatibility fields cho test suite
          currentPrice: result.currentMarketPrice,
          originalPrice: result.highestPrice90Days,
          platform: result.platform,
          betterDeals: result.comparativeProducts.slice(0, 2).map((p) => ({
            sellerName: p.sellerName,
            sellerType: p.sourceTypeName,
            price: p.price,
            savings: p.savings,
            affiliateDeeplink: `/api/v1/soideal/redirect?platform=${result.platform}&target=${p.sourceType}&sku=${encodeURIComponent(p.productName)}`
          }))
        }
      });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  /**
   * Điều hướng chuyển đổi nguồn hàng có gắn tracking cookie 30 ngày
   * GET /api/v1/so-gia/redirect
   */
  async redirect(req: Request, res: Response): Promise<void> {
    try {
      const { target, sku, subid } = req.query;

      const destinationUrl = soGiaService.generateRedirectUrl({
        target: String(target || 'general'),
        sku: String(sku || 'product'),
        subid: String(subid || 'sogia_default')
      });

      // Thiết lập cookie theo dõi 30 ngày
      res.cookie('sogia_aff_subid', String(subid || 'sogia_default'), {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: 'lax'
      });

      res.redirect(302, destinationUrl);
    } catch (err: any) {
      res.status(500).send(`Lỗi điều hướng so giá: ${err.message}`);
    }
  }
}

export const soGiaController = new SoGiaController();
