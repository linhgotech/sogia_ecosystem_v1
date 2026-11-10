import { Request, Response } from 'express';
import { authService } from '../services/auth.service';

export class AuthController {
  /**
   * Đăng ký tài khoản
   * POST /api/v1/auth/register
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, full_name, phone } = req.body;
      const result = authService.register({ email, password, full_name, phone });

      res.status(201).json({
        status: 'success',
        message: 'Đăng ký tài khoản thành công.',
        data: result
      });
    } catch (err: any) {
      res.status(400).json({
        status: 'error',
        message: err.message || 'Lỗi đăng ký tài khoản.'
      });
    }
  }

  /**
   * Đăng nhập
   * POST /api/v1/auth/login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = authService.login(email, password);

      res.status(200).json({
        status: 'success',
        message: 'Đăng nhập thành công.',
        data: result
      });
    } catch (err: any) {
      res.status(401).json({
        status: 'error',
        message: err.message || 'Email hoặc mật khẩu không chính xác.'
      });
    }
  }

  /**
   * Lấy thông tin người dùng hiện tại
   * GET /api/v1/auth/me
   */
  async me(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
          status: 'error',
          message: 'Chưa đăng nhập hoặc token không hợp lệ.'
        });
        return;
      }

      const token = authHeader.split(' ')[1];
      const user = authService.getProfile(token);

      if (!user) {
        res.status(401).json({
          status: 'error',
          message: 'Phiên đăng nhập đã hết hạn.'
        });
        return;
      }

      res.status(200).json({
        status: 'success',
        data: { user }
      });
    } catch (err: any) {
      res.status(500).json({
        status: 'error',
        message: err.message || 'Lỗi xác thực người dùng.'
      });
    }
  }
}

export const authController = new AuthController();
