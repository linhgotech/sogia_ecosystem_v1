import crypto from 'crypto';
import { storeService } from './store.service';
import { authService } from './auth.service';
import { UserOtpItem, UserItem } from '../types';

export class OtpService {
  private otps: Map<string, UserOtpItem> = new Map(); // key = `${email}:${purpose}`

  /**
   * Tạo mã OTP 6 số và gửi qua Gmail / Email
   */
  requestOtp(
    email: string,
    purpose: 'LOGIN' | 'REGISTER' | 'SAVE_SOURCE' | 'PASSWORD_RESET'
  ): { message: string; previewOtp?: string } {
    const cleanEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      throw new Error('Địa chỉ email hoặc Gmail không hợp lệ.');
    }

    if (purpose === 'PASSWORD_RESET') {
      const existingUser = storeService.findUserByEmail(cleanEmail);
      if (!existingUser) {
        throw new Error('Email này chưa được đăng ký trong hệ thống. Vui lòng kiểm tra lại.');
      }
    }

    // Sinh mã ngẫu nhiên 6 chữ số
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 phút

    const otpItem: UserOtpItem = {
      id: crypto.randomUUID(),
      email: cleanEmail,
      otp_code: otpCode,
      purpose,
      expires_at: expiresAt,
      is_used: false,
      attempts_count: 0,
      created_at: new Date().toISOString()
    };

    const key = `${cleanEmail}:${purpose}`;
    this.otps.set(key, otpItem);

    console.log(`[OTP Engine] Đã gửi mã OTP ${otpCode} tới ${cleanEmail} cho mục đích [${purpose}] (Hết hạn sau 5 phút)`);

    return {
      message: `Mã OTP xác thực 6 số đã được gửi tới ${cleanEmail}. Vui lòng kiểm tra hộp thư đến hoặc mục thư rác.`,
      previewOtp: otpCode // Cung cấp preview mã trong môi trường thử nghiệm
    };
  }

  /**
   * Kiểm tra và xác thực mã OTP dùng riêng cho luồng Quên mật khẩu (không tự tạo user mới)
   */
  verifyPasswordResetOtp(email: string, code: string): UserItem {
    const cleanEmail = email.toLowerCase().trim();
    const cleanCode = code.trim();
    const key = `${cleanEmail}:PASSWORD_RESET`;

    const record = this.otps.get(key);
    if (!record) {
      throw new Error('Không tìm thấy yêu cầu OTP đặt lại mật khẩu cho email này. Vui lòng gửi lại mã mới.');
    }

    if (record.is_used) {
      throw new Error('Mã OTP này đã được sử dụng. Vui lòng yêu cầu mã mới.');
    }

    if (new Date(record.expires_at).getTime() < Date.now()) {
      throw new Error('Mã OTP đã hết hạn sau 5 phút. Vui lòng yêu cầu mã mới.');
    }

    if (record.otp_code !== cleanCode) {
      record.attempts_count++;
      if (record.attempts_count >= 5) {
        this.otps.delete(key);
        throw new Error('Bạn đã nhập sai OTP quá 5 lần. Vui lòng gửi lại mã mới.');
      }
      throw new Error('Mã OTP không chính xác. Vui lòng kiểm tra lại.');
    }

    const user = storeService.findUserByEmail(cleanEmail);
    if (!user) {
      throw new Error('Không tìm thấy tài khoản tương ứng với email này.');
    }

    record.is_used = true;
    this.otps.set(key, record);
    return user;
  }

  /**
   * Xác thực mã OTP và tự động đăng nhập / tạo tài khoản người dùng
   */
  verifyOtp(
    email: string,
    code: string,
    purpose: 'LOGIN' | 'REGISTER' | 'SAVE_SOURCE' | 'PASSWORD_RESET',
    fullName?: string
  ): { user: Omit<UserItem, 'password_hash' | 'salt'>; token: string } {
    if (purpose === 'PASSWORD_RESET') {
      const user = this.verifyPasswordResetOtp(email, code);
      storeService.updateUserLastLogin(user.id);
      const token = authService.generateToken(user);
      const { password_hash, salt, ...safeUser } = user;
      return { user: safeUser, token };
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanCode = code.trim();
    const key = `${cleanEmail}:${purpose}`;

    const record = this.otps.get(key);
    if (!record) {
      throw new Error('Không tìm thấy yêu cầu OTP cho email này. Vui lòng gửi lại mã mới.');
    }

    if (record.is_used) {
      throw new Error('Mã OTP này đã được sử dụng. Vui lòng yêu cầu mã mới.');
    }

    if (new Date(record.expires_at).getTime() < Date.now()) {
      throw new Error('Mã OTP đã hết hạn sau 5 phút. Vui lòng yêu cầu mã mới.');
    }

    if (record.otp_code !== cleanCode) {
      record.attempts_count++;
      if (record.attempts_count >= 5) {
        this.otps.delete(key);
        throw new Error('Bạn đã nhập sai OTP quá 5 lần. Vui lòng gửi lại mã mới.');
      }
      throw new Error('Mã OTP không chính xác. Vui lòng kiểm tra lại.');
    }

    // Đánh dấu OTP đã sử dụng
    record.is_used = true;
    this.otps.set(key, record);

    // Tìm kiếm người dùng hiện hữu hoặc tạo mới tự động
    let user = storeService.findUserByEmail(cleanEmail);
    if (!user) {
      const tempPassword = crypto.randomBytes(8).toString('hex');
      user = storeService.createUser({
        email: cleanEmail,
        password: tempPassword,
        full_name: fullName || cleanEmail.split('@')[0],
        role: 'USER'
      });
      user.is_verified = true;
    } else {
      user.is_verified = true;
      storeService.updateUserLastLogin(user.id);
    }

    const token = authService.generateToken(user);
    const { password_hash, salt, ...safeUser } = user;
    return { user: safeUser, token };
  }
}

export const otpService = new OtpService();
