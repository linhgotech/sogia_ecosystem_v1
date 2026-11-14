import { Request, Response } from 'express';
import { affiliateService } from '../services/affiliate.service';
import { authService } from '../services/auth.service';
import { paginateList } from '../utils/pagination';

export class AffiliateController {
  private checkAdmin(req: Request): boolean {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return false;

    const token = authHeader.split(' ')[1];
    const payload = authService.verifyToken(token);
    return !!payload && payload.role === 'ADMIN';
  }

  async getAllConfigs(req: Request, res: Response): Promise<void> {
    try {
      const configs = await affiliateService.getAllConfigs();
      const { items, pagination } = paginateList(configs, req.query.page, req.query.limit);
      res.status(200).json({ status: 'success', data: { configs: items, pagination } });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async createConfig(req: Request, res: Response): Promise<void> {
    try {
      if (!this.checkAdmin(req)) {
        res.status(403).json({ status: 'error', message: 'Yêu cầu quyền Quản trị viên.' });
        return;
      }

      const created = await affiliateService.createConfig(req.body);
      res.status(201).json({ status: 'success', data: created });
    } catch (err: any) {
      res.status(400).json({ status: 'error', message: err.message });
    }
  }

  async updateConfig(req: Request, res: Response): Promise<void> {
    try {
      if (!this.checkAdmin(req)) {
        res.status(403).json({ status: 'error', message: 'Yêu cầu quyền Quản trị viên.' });
        return;
      }

      const { id } = req.params;
      const updated = await affiliateService.updateConfig(String(id), req.body);
      res.status(200).json({ status: 'success', data: updated });
    } catch (err: any) {
      res.status(400).json({ status: 'error', message: err.message });
    }
  }

  async deleteConfig(req: Request, res: Response): Promise<void> {
    try {
      if (!this.checkAdmin(req)) {
        res.status(403).json({ status: 'error', message: 'Yêu cầu quyền Quản trị viên.' });
        return;
      }

      const { id } = req.params;
      await affiliateService.deleteConfig(String(id));
      res.status(200).json({ status: 'success', message: 'Đã xóa cấu hình affiliate.' });
    } catch (err: any) {
      res.status(400).json({ status: 'error', message: err.message });
    }
  }
}

export const affiliateController = new AffiliateController();
