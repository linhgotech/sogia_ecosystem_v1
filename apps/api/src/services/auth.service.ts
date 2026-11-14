import crypto from 'crypto';
import { storeService } from './store.service';
import { UserItem, AuthTokenPayload } from '../types';

export interface LoginAttemptMeta {
  failedAttempts: number;
  lockedRemainingSeconds: number;
  requiresCaptcha: boolean;
  code?: string;
  statusCode?: number;
}

export class AuthAttemptError extends Error {
  statusCode: number;
  code: string;
  failedAttempts: number;
  lockedRemainingSeconds: number;
  requiresCaptcha: boolean;

  constructor(message: string, meta: LoginAttemptMeta) {
    super(message);
    this.name = 'AuthAttemptError';
    this.statusCode = meta.statusCode || 401;
    this.code = meta.code || 'AUTH_ERROR';
    this.failedAttempts = meta.failedAttempts;
    this.lockedRemainingSeconds = meta.lockedRemainingSeconds;
    this.requiresCaptcha = meta.requiresCaptcha;
  }
}

interface LoginAttemptState {
  failedCount: number;
  lockedUntilMs: number;
}

export class AuthService {
  private secretKey: string;
  private loginAttempts: Map<string, LoginAttemptState> = new Map();
  private consumedResetNonces: Set<string> = new Set();

  constructor() {
    this.secretKey = process.env.JWT_SECRET || 'sogia_ecosystem_secure_jwt_secret_2026';
  }

  /**
   * Tạo token định dạng JWT bằng native crypto HMAC-SHA256
   */
  generateToken(user: UserItem, expiresInHours: number = 72): string {
    const header = {
      alg: 'HS256',
      typ: 'JWT'
    };

    const exp = Math.floor(Date.now() / 1000) + expiresInHours * 3600;
    const payload: AuthTokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
      exp
    };

    const b64Header = Buffer.from(JSON.stringify(header)).toString('base64url');
    const b64Payload = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const dataToSign = `${b64Header}.${b64Payload}`;

    const signature = crypto
      .createHmac('sha256', this.secretKey)
      .update(dataToSign)
      .digest('base64url');

    return `${dataToSign}.${signature}`;
  }

  /**
   * Giải mã và xác thực token JWT
   */
  verifyToken(token: string): AuthTokenPayload | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;

      const [b64Header, b64Payload, signature] = parts;
      const dataToVerify = `${b64Header}.${b64Payload}`;

      const expectedSignature = crypto
        .createHmac('sha256', this.secretKey)
        .update(dataToVerify)
        .digest('base64url');

      if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
        return null;
      }

      const payload: AuthTokenPayload = JSON.parse(
        Buffer.from(b64Payload, 'base64url').toString('utf8')
      );

      // Kiểm tra hạn sử dụng
      if (payload.exp && Math.floor(Date.now() / 1000) > payload.exp) {
        return null;
      }

      return payload;
    } catch {
      return null;
    }
  }

  /**
   * Tạo thử thách CAPTCHA SVG nội bộ có chữ ký HMAC-SHA256
   */
  generateCaptcha(): { captchaToken: string; svgDataUri: string; expiresInSeconds: number } {
    const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += alphabet[crypto.randomInt(0, alphabet.length)];
    }

    const answerHash = crypto
      .createHash('sha256')
      .update(`${code.toUpperCase()}:${this.secretKey}`)
      .digest('hex');

    const payload = {
      h: answerHash,
      nonce: crypto.randomBytes(6).toString('hex'),
      exp: Date.now() + 5 * 60 * 1000
    };

    const b64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sig = crypto.createHmac('sha256', this.secretKey).update(b64).digest('base64url');
    const captchaToken = `${b64}.${sig}`;

    // Render SVG trực quan theo tông Neumorphism
    const charsSvg = code
      .split('')
      .map((ch, idx) => {
        const x = 18 + idx * 28 + crypto.randomInt(-2, 3);
        const y = 36 + crypto.randomInt(-3, 4);
        const rot = crypto.randomInt(-14, 15);
        const colors = ['#1e293b', '#b45309', '#0f766e', '#9f1239', '#334155'];
        const fill = colors[idx % colors.length];
        return `<text x="${x}" y="${y}" fill="${fill}" font-family="monospace" font-size="24" font-weight="900" transform="rotate(${rot} ${x} ${y})">${ch}</text>`;
      })
      .join('');

    const noiseLines = Array.from({ length: 4 })
      .map(() => {
        const x1 = crypto.randomInt(0, 40);
        const y1 = crypto.randomInt(8, 48);
        const x2 = crypto.randomInt(125, 170);
        const y2 = crypto.randomInt(8, 48);
        const stroke = crypto.randomInt(0, 2) === 0 ? '#f59e0b' : '#94a3b8';
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1.4" opacity="0.45"/>`;
      })
      .join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="170" height="54" viewBox="0 0 170 54"><rect width="170" height="54" rx="12" fill="#e2e8f0"/>${noiseLines}${charsSvg}</svg>`;
    const svgDataUri = `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;

    return { captchaToken, svgDataUri, expiresInSeconds: 300 };
  }

  /**
   * Kiểm tra đáp án CAPTCHA ký bằng HMAC
   */
  verifyCaptcha(captchaToken?: string, captchaAnswer?: string): boolean {
    if (!captchaToken || !captchaAnswer) return false;
    try {
      const parts = captchaToken.split('.');
      if (parts.length !== 2) return false;
      const [b64, sig] = parts;
      const expectedSig = crypto.createHmac('sha256', this.secretKey).update(b64).digest('base64url');
      if (sig.length !== expectedSig.length) return false;
      if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return false;

      const payload = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
      if (!payload.exp || Date.now() > payload.exp) return false;

      const normalized = captchaAnswer.replace(/\s+/g, '').toUpperCase();
      const actualHash = crypto
        .createHash('sha256')
        .update(`${normalized}:${this.secretKey}`)
        .digest('hex');

      return crypto.timingSafeEqual(Buffer.from(actualHash), Buffer.from(payload.h));
    } catch {
      return false;
    }
  }

  /**
   * Đăng ký tài khoản người dùng mới (kiểm tra email duy nhất toàn hệ thống)
   */
  async register(data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
  }): Promise<{ user: Omit<UserItem, 'password_hash' | 'salt'>; token: string }> {
    if (!data.email || !data.password || !data.full_name) {
      throw new Error('Vui lòng điền đầy đủ email, mật khẩu và họ tên.');
    }

    const cleanEmail = data.email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      throw new Error('Định dạng email không hợp lệ.');
    }

    if (data.password.length < 6) {
      throw new Error('Mật khẩu tối thiểu phải từ 6 ký tự.');
    }

    const user = await storeService.createUserAsync({
      email: cleanEmail,
      password: data.password,
      full_name: data.full_name.trim(),
      phone: data.phone,
      role: 'USER',
      is_verified: true
    });

    const token = this.generateToken(user);
    const { password_hash, salt, ...safeUser } = user;
    return { user: safeUser, token };
  }

  /**
   * Đăng nhập xác thực (tích hợp khóa tạm 5 giây + yêu cầu CAPTCHA khi sai quá 3 lần)
   */
  async login(
    email: string,
    plainPassword: string,
    options?: { captchaToken?: string; captchaAnswer?: string }
  ): Promise<{ user: Omit<UserItem, 'password_hash' | 'salt'>; token: string }> {
    if (!email || !plainPassword) {
      throw new Error('Vui lòng nhập email và mật khẩu.');
    }

    const attemptKey = email.toLowerCase().trim();
    const state = this.loginAttempts.get(attemptKey) || { failedCount: 0, lockedUntilMs: 0 };

    // Kiểm tra khóa tạm 5 giây nếu vẫn đang trong thời gian chờ
    if (state.lockedUntilMs > Date.now()) {
      const remainingSeconds = Math.max(1, Math.ceil((state.lockedUntilMs - Date.now()) / 1000));
      throw new AuthAttemptError(
        `Bạn đã đăng nhập sai quá 3 lần. Vui lòng đợi ${remainingSeconds} giây và xác thực CAPTCHA.`,
        {
          statusCode: 429,
          code: 'ACCOUNT_TEMP_LOCKED',
          failedAttempts: state.failedCount,
          lockedRemainingSeconds: remainingSeconds,
          requiresCaptcha: true
        }
      );
    }

    // Khi đã sai > 3 lần, bắt buộc xác thực CAPTCHA trước khi kiểm tra mật khẩu
    if (state.failedCount > 3) {
      const hasChallenge = Boolean(options?.captchaToken && options?.captchaAnswer);
      const captchaValid = hasChallenge && this.verifyCaptcha(options?.captchaToken, options?.captchaAnswer);
      if (!captchaValid) {
        throw new AuthAttemptError(
          hasChallenge
            ? 'Mã xác nhận CAPTCHA không chính xác hoặc đã hết hạn. Vui lòng thử lại.'
            : 'Vui lòng nhập mã xác nhận CAPTCHA trước khi đăng nhập lại.',
          {
            statusCode: 400,
            code: hasChallenge ? 'CAPTCHA_INVALID' : 'CAPTCHA_REQUIRED',
            failedAttempts: state.failedCount,
            lockedRemainingSeconds: 0,
            requiresCaptcha: true
          }
        );
      }
    }

    const user = await storeService.findUserByEmailAsync(attemptKey);
    const isValid = user ? storeService.verifyPassword(user, plainPassword) : false;

    if (!user || !isValid) {
      state.failedCount += 1;
      if (state.failedCount > 3) {
        state.lockedUntilMs = Date.now() + 5000;
        this.loginAttempts.set(attemptKey, state);
        throw new AuthAttemptError(
          'Bạn đã đăng nhập sai quá 3 lần. Hệ thống tạm khóa 5 giây và yêu cầu xác thực CAPTCHA.',
          {
            statusCode: 429,
            code: 'ACCOUNT_TEMP_LOCKED',
            failedAttempts: state.failedCount,
            lockedRemainingSeconds: 5,
            requiresCaptcha: true
          }
        );
      }

      this.loginAttempts.set(attemptKey, state);
      throw new AuthAttemptError(
        `Tài khoản hoặc mật khẩu không chính xác (Sai ${state.failedCount}/3 lần).`,
        {
          statusCode: 401,
          code: 'INVALID_CREDENTIALS',
          failedAttempts: state.failedCount,
          lockedRemainingSeconds: 0,
          requiresCaptcha: false
        }
      );
    }

    if (!user.is_active) {
      throw new AuthAttemptError('Tài khoản đã bị tạm khóa bởi quản trị viên.', {
        statusCode: 403,
        code: 'ACCOUNT_DISABLED',
        failedAttempts: 0,
        lockedRemainingSeconds: 0,
        requiresCaptcha: false
      });
    }

    // Đăng nhập thành công -> xóa lịch sử đếm sai
    this.loginAttempts.delete(attemptKey);
    await storeService.updateUserLastLoginAsync(user.id);
    const token = this.generateToken(user);
    const { password_hash, salt, ...safeUser } = user;
    return { user: safeUser, token };
  }

  /**
   * Tạo resetToken ngắn hạn (10 phút) sau khi xác thực đúng OTP Quên mật khẩu
   */
  issuePasswordResetToken(user: UserItem): string {
    const payload = {
      userId: user.id,
      email: user.email,
      purpose: 'PASSWORD_RESET',
      nonce: crypto.randomBytes(8).toString('hex'),
      exp: Math.floor(Date.now() / 1000) + 600
    };
    const b64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sig = crypto.createHmac('sha256', this.secretKey).update(b64).digest('base64url');
    return `${b64}.${sig}`;
  }

  /**
   * Đặt lại mật khẩu mới bằng resetToken đã xác thực từ OTP
   */
  async resetPasswordWithToken(email: string, resetToken: string, newPassword: string): Promise<void> {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Mật khẩu mới tối thiểu phải từ 6 ký tự.');
    }

    const parts = (resetToken || '').split('.');
    if (parts.length !== 2) {
      throw new Error('Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.');
    }

    const [b64, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', this.secretKey).update(b64).digest('base64url');
    if (sig.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      throw new Error('Chữ ký xác thực đặt lại mật khẩu không hợp lệ.');
    }

    const payload = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (payload.purpose !== 'PASSWORD_RESET' || !payload.exp || Math.floor(Date.now() / 1000) > payload.exp) {
      throw new Error('Phiên đặt lại mật khẩu đã hết hạn. Vui lòng thực hiện lại từ bước nhập email.');
    }

    if (payload.email.toLowerCase() !== email.toLowerCase().trim()) {
      throw new Error('Email không khớp với phiên xác thực đặt lại mật khẩu.');
    }

    if (this.consumedResetNonces.has(payload.nonce)) {
      throw new Error('Phiên đặt lại mật khẩu này đã được sử dụng.');
    }

    this.consumedResetNonces.add(payload.nonce);
    await storeService.updateUserPasswordAsync(payload.userId, newPassword);
    this.loginAttempts.delete(payload.email.toLowerCase().trim());
  }

  /**
   * Lấy thông tin user từ token
   */
  async getProfile(token: string): Promise<Omit<UserItem, 'password_hash' | 'salt'> | null> {
    const payload = this.verifyToken(token);
    if (!payload) return null;

    const user = await storeService.findUserByIdAsync(payload.userId);
    if (!user) return null;

    const { password_hash, salt, ...safeUser } = user;
    return safeUser;
  }

  /**
   * Cập nhật thông tin hồ sơ người dùng (Họ tên, Số điện thoại) đồng bộ Supabase
   */
  async updateProfile(
    token: string,
    patch: { full_name?: string; phone?: string }
  ): Promise<{ user: Omit<UserItem, 'password_hash' | 'salt'>; token: string }> {
    const payload = this.verifyToken(token);
    if (!payload) {
      throw new Error('Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
    }

    const updated = await storeService.updateUserProfileAsync(payload.userId, patch);
    const refreshedToken = this.generateToken(updated);
    const { password_hash, salt, ...safeUser } = updated;
    return { user: safeUser, token: refreshedToken };
  }
}

export const authService = new AuthService();
