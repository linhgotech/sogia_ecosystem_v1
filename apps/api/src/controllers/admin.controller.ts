import { Request, Response } from 'express';
import { adminService } from '../services/admin.service';
import { authService } from '../services/auth.service';

export class AdminController {
  private checkAdmin(req: Request): boolean {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return false;

    const token = authHeader.split(' ')[1];
    const payload = authService.verifyToken(token);
    return !!payload && payload.role === 'ADMIN';
  }

  async getDashboardStats(req: Request, res: Response): Promise<void> {
    try {
      if (!this.checkAdmin(req)) {
        res.status(403).json({
          status: 'error',
          message: 'Quyền truy cập bị từ chối. Chỉ dành riêng cho Quản trị viên.'
        });
        return;
      }

      const stats = adminService.getDashboardStats();
      res.status(200).json({ status: 'success', data: stats });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getUsers(req: Request, res: Response): Promise<void> {
    try {
      if (!this.checkAdmin(req)) {
        res.status(403).json({
          status: 'error',
          message: 'Quyền truy cập bị từ chối. Chỉ dành riêng cho Quản trị viên.'
        });
        return;
      }

      const users = adminService.getUsers();
      res.status(200).json({ status: 'success', data: { users } });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async toggleUserStatus(req: Request, res: Response): Promise<void> {
    try {
      if (!this.checkAdmin(req)) {
        res.status(403).json({
          status: 'error',
          message: 'Quyền truy cập bị từ chối. Chỉ dành riêng cho Quản trị viên.'
        });
        return;
      }

      const { userId } = req.params;
      const updatedUser = adminService.toggleUserStatus(String(userId));
      res.status(200).json({
        status: 'success',
        message: 'Cập nhật trạng thái người dùng thành công.',
        data: { user: updatedUser }
      });
    } catch (err: any) {
      res.status(400).json({ status: 'error', message: err.message });
    }
  }

  async getScans(req: Request, res: Response): Promise<void> {
    try {
      if (!this.checkAdmin(req)) {
        res.status(403).json({
          status: 'error',
          message: 'Quyền truy cập bị từ chối. Chỉ dành riêng cho Quản trị viên.'
        });
        return;
      }

      const scans = adminService.getScanLogs();
      res.status(200).json({ status: 'success', data: { scans } });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getOrders(req: Request, res: Response): Promise<void> {
    try {
      if (!this.checkAdmin(req)) {
        res.status(403).json({
          status: 'error',
          message: 'Quyền truy cập bị từ chối. Chỉ dành riêng cho Quản trị viên.'
        });
        return;
      }

      const orders = adminService.getOrders();
      res.status(200).json({ status: 'success', data: { orders } });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }
}

export const adminController = new AdminController();
