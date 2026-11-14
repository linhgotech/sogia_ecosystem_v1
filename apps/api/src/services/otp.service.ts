import crypto from 'crypto';
import { storeService } from './store.service';
import { authService } from './auth.service';
import { dbSyncService } from './db-sync.service';
import { UserOtpItem, UserItem } from '../types';

export class OtpService {
  private otps: Map<string, UserOtpItem> = new Map(); // key = `${email}:${purpose}`

  /**
   * Gửi email OTP thực tế qua Resend hoặc Brevo REST API (không cần thư viện ngoài)
   */
  private async sendOtpEmail(
    email: string,
    otpCode: string,
    purpose: 'LOGIN' | 'REGISTER' | 'SAVE_SOURCE' | 'PASSWORD_RESET'
  ): Promise<boolean> {
    const purposeText =
      purpose === 'PASSWORD_RESET'
        ? 'Đặt lại mật khẩu tài khoản Hệ Sinh Thái So Giá'
        : 'Xác thực đăng nhập Hệ Sinh Thái So Giá';
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border-radius:16px;background:#eef2f7;color:#1e293b;">
        <h2 style="margin:0 0 8px;color:#0f172a;">HỆ SINH THÁI SO GIÁ</h2>
        <p style="margin:0 0 16px;font-size:14px;color:#475569;">${purposeText}</p>
        <div style="background:#ffffff;border-radius:12px;padding:18px;text-align:center;margin-bottom:16px;">
          <span style="font-size:28px;font-weight:900;letter-spacing:8px;color:#d97706;">${otpCode}</span>
        </div>
        <p style="margin:0;font-size:12px;color:#64748b;">Mã OTP có hiệu lực trong 5 phút. Tuyệt đối không chia sẻ mã này cho bất kỳ ai.</p>
      </div>
    `;

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const sender = process.env.EMAIL_FROM?.trim() || 'So Gia Ecosystem <onboarding@resend.dev>';

    if (resendKey) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendKey}`
          },
          body: JSON.stringify({
            from: sender,
            to: [email],
            subject: `[SO GIÁ] Mã xác thực OTP: ${otpCode}`,
            html
          })
        });
        if (res.ok) return true;
        console.warn('[OTP Email] Resend API trả lỗi:', res.status);
      } catch (err: any) {
        console.warn('[OTP Email] Lỗi kết nối Resend API:', err?.message || err);
      }
    }

    const brevoKey = process.env.BREVO_API_KEY?.trim();
    if (brevoKey) {
      try {
        const senderEmail = process.env.EMAIL_FROM_ADDRESS?.trim() || 'noreply@sogia.vn';
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-key': brevoKey
          },
          body: JSON.stringify({
            sender: { name: 'Hệ Sinh Thái So Giá', email: senderEmail },
            to: [{ email }],
            subject: `[SO GIÁ] Mã xác thực OTP: ${otpCode}`,
            htmlContent: html
          })
        });
        if (res.ok) return true;
        console.warn('[OTP Email] Brevo API trả lỗi:', res.status);
      } catch (err: any) {
        console.warn('[OTP Email] Lỗi kết nối Brevo API:', err?.message || err);
      }
    }

    return false;
  }

  /**
   * Tạo mã OTP 6 số, lưu PostgreSQL Supabase và gửi qua Email
   */
  async requestOtp(
    email: string,
    purpose: 'LOGIN' | 'REGISTER' | 'SAVE_SOURCE' | 'PASSWORD_RESET'
  ): Promise<{ message: string; previewOtp?: string; emailDelivered: boolean }> {
    const cleanEmail = (email || '').toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      throw new Error('Địa chỉ email hoặc Gmail không hợp lệ.');
    }

    const existingUser = await storeService.findUserByEmailAsync(cleanEmail);
    if (purpose === 'PASSWORD_RESET' && !existingUser) {
      throw new Error('Email này chưa được đăng ký trong hệ thống. Vui lòng kiểm tra lại.');
    }

    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 phút

    const otpItem: UserOtpItem = {
      id: crypto.randomUUID(),
      email: cleanEmail,
      user_id: existingUser?.id,
      otp_code: otpCode,
      purpose,
      expires_at: expiresAt,
      is_used: false,
      attempts_count: 0,
      created_at: new Date().toISOString()
    };

    if (dbSyncService.isEnabled) {
      await dbSyncService.createOtp(otpItem);
    } else {
      const key = `${cleanEmail}:${purpose}`;
      this.otps.set(key, otpItem);
    }

    const emailDelivered = await this.sendOtpEmail(cleanEmail, otpCode, purpose);

    return {
      message: emailDelivered
        ? `Mã OTP xác thực 6 số đã được gửi tới ${cleanEmail}. Vui lòng kiểm tra hộp thư đến hoặc thư rác.`
        : `Đã tạo mã OTP 6 số cho ${cleanEmail} (Hệ thống chưa cấu hình Email Provider RESEND_API_KEY/BREVO_API_KEY).`,
      emailDelivered,
      ...(emailDelivered ? {} : { previewOtp: otpCode })
    };
  }

  /**
   * Kiểm tra và xác thực mã OTP dùng riêng cho luồng Quên mật khẩu (không tự tạo user mới)
   */
  async verifyPasswordResetOtp(email: string, code: string): Promise<UserItem> {
    const cleanEmail = (email || '').toLowerCase().trim();
    const cleanCode = (code || '').trim();
    const key = `${cleanEmail}:PASSWORD_RESET`;

    const record = dbSyncService.isEnabled
      ? await dbSyncService.findLatestActiveOtp(cleanEmail, 'PASSWORD_RESET')
      : this.otps.get(key) || null;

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
      const nextAttempts = (record.attempts_count || 0) + 1;
      const exhausted = nextAttempts >= 5;
      if (dbSyncService.isEnabled) {
        await dbSyncService.updateOtpState(record.id, {
          attempts_count: nextAttempts,
          is_used: exhausted
        });
      } else {
        record.attempts_count = nextAttempts;
        if (exhausted) this.otps.delete(key);
      }

      if (exhausted) {
        throw new Error('Bạn đã nhập sai OTP quá 5 lần. Vui lòng gửi lại mã mới.');
      }
      throw new Error('Mã OTP không chính xác. Vui lòng kiểm tra lại.');
    }

    const user = await storeService.findUserByEmailAsync(cleanEmail);
    if (!user) {
      throw new Error('Không tìm thấy tài khoản tương ứng với email này.');
    }

    if (dbSyncService.isEnabled) {
      await dbSyncService.updateOtpState(record.id, { is_used: true });
    } else {
      record.is_used = true;
      this.otps.set(key, record);
    }

    return user;
  }

  /**
   * Xác thực mã OTP và tự động đăng nhập / tạo tài khoản người dùng đồng bộ DB
   */
  async verifyOtp(
    email: string,
    code: string,
    purpose: 'LOGIN' | 'REGISTER' | 'SAVE_SOURCE' | 'PASSWORD_RESET',
    fullName?: string
  ): Promise<{ user: Omit<UserItem, 'password_hash' | 'salt'>; token: string }> {
    if (purpose === 'PASSWORD_RESET') {
      const user = await this.verifyPasswordResetOtp(email, code);
      await storeService.updateUserLastLoginAsync(user.id);
      const token = authService.generateToken(user);
      const { password_hash, salt, ...safeUser } = user;
      return { user: safeUser, token };
    }

    const cleanEmail = (email || '').toLowerCase().trim();
    const cleanCode = (code || '').trim();
    const key = `${cleanEmail}:${purpose}`;

    const record = dbSyncService.isEnabled
      ? await dbSyncService.findLatestActiveOtp(cleanEmail, purpose)
      : this.otps.get(key) || null;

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
      const nextAttempts = (record.attempts_count || 0) + 1;
      const exhausted = nextAttempts >= 5;
      if (dbSyncService.isEnabled) {
        await dbSyncService.updateOtpState(record.id, {
          attempts_count: nextAttempts,
          is_used: exhausted
        });
      } else {
        record.attempts_count = nextAttempts;
        if (exhausted) this.otps.delete(key);
      }

      if (exhausted) {
        throw new Error('Bạn đã nhập sai OTP quá 5 lần. Vui lòng gửi lại mã mới.');
      }
      throw new Error('Mã OTP không chính xác. Vui lòng kiểm tra lại.');
    }

    if (dbSyncService.isEnabled) {
      await dbSyncService.updateOtpState(record.id, { is_used: true });
    } else {
      record.is_used = true;
      this.otps.set(key, record);
    }

    let user = await storeService.findUserByEmailAsync(cleanEmail);
    if (!user) {
      const tempPassword = crypto.randomBytes(12).toString('hex');
      user = await storeService.createUserAsync({
        email: cleanEmail,
        password: tempPassword,
        full_name: fullName?.trim() || cleanEmail.split('@')[0],
        role: 'USER',
        is_verified: true
      });
    } else {
      const updated = await storeService.updateUserVerifiedAndLastLoginAsync(user.id);
      if (updated) user = updated;
    }

    const token = authService.generateToken(user);
    const { password_hash, salt, ...safeUser } = user;
    return { user: safeUser, token };
  }
}

export const otpService = new OtpService();
