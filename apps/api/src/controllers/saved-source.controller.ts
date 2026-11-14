import { Request, Response } from 'express';
import { savedSourceService } from '../services/saved-source.service';
import { authService } from '../services/auth.service';
import { paginateList } from '../utils/pagination';

export class SavedSourceController {
  private getUserIdFromAuth(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;

    const token = authHeader.split(' ')[1];
    const payload = authService.verifyToken(token);
    return payload ? payload.userId : null;
  }

  async saveSource(req: Request, res: Response): Promise<void> {
    try {
      const userId = this.getUserIdFromAuth(req);
      if (!userId) {
        res.status(401).json({
          status: 'error',
          message: 'Vui lòng đăng nhập hoặc xác thực OTP qua Gmail để lưu nguồn tin cậy này.'
        });
        return;
      }

      const {
        evidenceId,
        canonicalAssetId,
        productName,
        categoryId,
        sellerName,
        sourceUrl,
        savedPrice,
        currentPrice,
        userNotes,
        tags,
        alertOnPriceChange,
        provenanceScore,
        sha256Proof
      } = req.body;

      if (!evidenceId || !productName || !sourceUrl || !savedPrice) {
        res.status(400).json({
          status: 'error',
          message: 'Thiếu dữ liệu bắt buộc (evidenceId, productName, sourceUrl, savedPrice).'
        });
        return;
      }

      const saved = await savedSourceService.saveSource(userId, {
        evidenceId,
        canonicalAssetId,
        productName,
        categoryId: categoryId || 'general',
        sellerName: sellerName || 'Đơn vị phân phối',
        sourceUrl,
        savedPrice: Number(savedPrice),
        currentPrice: currentPrice ? Number(currentPrice) : Number(savedPrice),
        userNotes,
        tags,
        alertOnPriceChange,
        provenanceScore,
        sha256Proof
      });

      res.status(201).json({
        status: 'success',
        message: 'Đã lưu nguồn tin cậy vào danh mục theo dõi của bạn.',
        data: saved
      });
    } catch (err: any) {
      res.status(400).json({ status: 'error', message: err.message });
    }
  }

  async getMySavedSources(req: Request, res: Response): Promise<void> {
    try {
      const userId = this.getUserIdFromAuth(req);
      if (!userId) {
        res.status(401).json({
          status: 'error',
          message: 'Chưa đăng nhập hoặc token đã hết hạn.'
        });
        return;
      }

      const list = await savedSourceService.getSavedSourcesByUser(userId);
      const { items, pagination } = paginateList(list, req.query.page, req.query.limit);
      res.status(200).json({
        status: 'success',
        data: { savedSources: items, pagination }
      });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async deleteSavedSource(req: Request, res: Response): Promise<void> {
    try {
      const userId = this.getUserIdFromAuth(req);
      if (!userId) {
        res.status(401).json({ status: 'error', message: 'Yêu cầu đăng nhập.' });
        return;
      }

      const { id } = req.params;
      const success = await savedSourceService.deleteSavedSource(userId, String(id));
      if (!success) {
        res.status(404).json({ status: 'error', message: 'Không tìm thấy nguồn đã lưu này.' });
        return;
      }

      res.status(200).json({ status: 'success', message: 'Đã xóa nguồn khỏi danh mục theo dõi.' });
    } catch (err: any) {
      res.status(400).json({ status: 'error', message: err.message });
    }
  }

  async bulkDeleteSavedSources(req: Request, res: Response): Promise<void> {
    try {
      const userId = this.getUserIdFromAuth(req);
      if (!userId) {
        res.status(401).json({ status: 'error', message: 'Yêu cầu đăng nhập.' });
        return;
      }

      const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
      if (ids.length === 0) {
        res.status(400).json({ status: 'error', message: 'Vui lòng chọn ít nhất một nguồn để xóa.' });
        return;
      }

      const deletedIds = await savedSourceService.bulkDeleteSavedSources(userId, ids);
      res.status(200).json({
        status: 'success',
        message: `Đã xóa ${deletedIds.length} nguồn khỏi danh mục theo dõi.`,
        data: {
          deletedCount: deletedIds.length,
          deletedIds
        }
      });
    } catch (err: any) {
      res.status(400).json({ status: 'error', message: err.message });
    }
  }
}

export const savedSourceController = new SavedSourceController();
