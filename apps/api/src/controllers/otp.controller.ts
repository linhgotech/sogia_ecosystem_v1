import { Request, Response } from 'express';
import { otpService } from '../services/otp.service';

export class OtpController {
  async requestOtp(req: Request, res: Response): Promise<void> {
    try {
      const { email, purpose } = req.body;
      const validPurpose = purpose || 'LOGIN';
      const result = await otpService.requestOtp(email, validPurpose);

      res.status(200).json({
        status: 'success',
        message: result.message,
        ...(result.previewOtp ? { previewOtp: result.previewOtp } : {})
      });
    } catch (err: any) {
      res.status(400).json({
        status: 'error',
        message: err.message || 'Lỗi yêu cầu gửi mã OTP.'
      });
    }
  }

  async verifyOtp(req: Request, res: Response): Promise<void> {
    try {
      const { email, otp, purpose, full_name } = req.body;
      const validPurpose = purpose || 'LOGIN';
      const result = await otpService.verifyOtp(email, otp, validPurpose, full_name);

      res.status(200).json({
        status: 'success',
        message: 'Xác thực OTP thành công.',
        data: result
      });
    } catch (err: any) {
      res.status(400).json({
        status: 'error',
        message: err.message || 'Lỗi xác thực mã OTP.'
      });
    }
  }
}

export const otpController = new OtpController();
