import { Request, Response } from 'express';
import { authService, AuthAttemptError } from '../services/auth.service';
import { otpService } from '../services/otp.service';

export class AuthController {
  /**
   * Đăng ký tài khoản
   * POST /api/v1/auth/register
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, full_name, phone } = req.body;
      const result = await authService.register({ email, password, full_name, phone });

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
   * Sinh thử thách CAPTCHA SVG bảo vệ đăng nhập
   * GET /api/v1/auth/captcha
   */
  async getCaptcha(req: Request, res: Response): Promise<void> {
    try {
      const captcha = authService.generateCaptcha();
      res.status(200).json({
        status: 'success',
        data: captcha
      });
    } catch (err: any) {
      res.status(500).json({
        status: 'error',
        message: err.message || 'Không thể tạo mã CAPTCHA.'
      });
    }
  }

  /**
   * Đăng nhập
   * POST /api/v1/auth/login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, captchaToken, captchaAnswer } = req.body;
      const result = await authService.login(email, password, { captchaToken, captchaAnswer });

      res.status(200).json({
        status: 'success',
        message: 'Đăng nhập thành công.',
        data: result
      });
    } catch (err: any) {
      if (err instanceof AuthAttemptError) {
        res.status(err.statusCode).json({
          status: 'error',
          message: err.message,
          code: err.code,
          failedAttempts: err.failedAttempts,
          lockedRemainingSeconds: err.lockedRemainingSeconds,
          requiresCaptcha: err.requiresCaptcha
        });
        return;
      }

      res.status(401).json({
        status: 'error',
        message: err.message || 'Email hoặc mật khẩu không chính xác.'
      });
    }
  }

  /**
   * Quên mật khẩu Bước 1: Kiểm tra email tồn tại & gửi mã OTP về email
   * POST /api/v1/auth/forgot-password/request-otp
   */
  async requestForgotPasswordOtp(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      const result = await otpService.requestOtp(email, 'PASSWORD_RESET');

      res.status(200).json({
        status: 'success',
        message: result.message,
        ...(result.previewOtp ? { previewOtp: result.previewOtp } : {})
      });
    } catch (err: any) {
      res.status(400).json({
        status: 'error',
        message: err.message || 'Không thể gửi mã OTP đặt lại mật khẩu.'
      });
    }
  }

  /**
   * Quên mật khẩu Bước 2: Xác thực OTP & cấp resetToken tạo mật khẩu mới
   * POST /api/v1/auth/forgot-password/verify-otp
   */
  async verifyForgotPasswordOtp(req: Request, res: Response): Promise<void> {
    try {
      const { email, otp } = req.body;
      const user = await otpService.verifyPasswordResetOtp(email, otp);
      const resetToken = authService.issuePasswordResetToken(user);

      res.status(200).json({
        status: 'success',
        message: 'Xác thực mã OTP thành công. Vui lòng tạo mật khẩu mới.',
        data: {
          email: user.email,
          resetToken
        }
      });
    } catch (err: any) {
      res.status(400).json({
        status: 'error',
        message: err.message || 'Mã OTP không chính xác hoặc đã hết hạn.'
      });
    }
  }

  /**
   * Quên mật khẩu Bước 3: Lưu mật khẩu mới
   * POST /api/v1/auth/forgot-password/reset
   */
  async resetForgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email, resetToken, otp, newPassword } = req.body;

      let validResetToken = resetToken;
      if (!validResetToken && otp) {
        const user = await otpService.verifyPasswordResetOtp(email, otp);
        validResetToken = authService.issuePasswordResetToken(user);
      }

      await authService.resetPasswordWithToken(email, validResetToken, newPassword);

      res.status(200).json({
        status: 'success',
        message: 'Đặt lại mật khẩu mới thành công. Vui lòng đăng nhập lại bằng mật khẩu mới.'
      });
    } catch (err: any) {
      res.status(400).json({
        status: 'error',
        message: err.message || 'Không thể đặt lại mật khẩu mới.'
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
      const user = await authService.getProfile(token);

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

  /**
   * Cập nhật thông tin cá nhân đồng bộ Supabase PostgreSQL
   * PUT /api/v1/auth/profile
   */
  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
          status: 'error',
          message: 'Yêu cầu đăng nhập để cập nhật thông tin cá nhân.'
        });
        return;
      }

      const token = authHeader.split(' ')[1];
      const { full_name, phone } = req.body || {};
      const result = await authService.updateProfile(token, { full_name, phone });

      res.status(200).json({
        status: 'success',
        message: 'Đã lưu thay đổi thông tin cá nhân vào cơ sở dữ liệu.',
        data: result
      });
    } catch (err: any) {
      res.status(400).json({
        status: 'error',
        message: err.message || 'Không thể cập nhật thông tin cá nhân.'
      });
    }
  }
}

export const authController = new AuthController();
