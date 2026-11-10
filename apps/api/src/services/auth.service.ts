import crypto from 'crypto';
import { storeService } from './store.service';
import { UserItem, AuthTokenPayload } from '../types';

export class AuthService {
  private secretKey: string;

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
   * Đăng ký tài khoản người dùng mới
   */
  register(data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
  }): { user: Omit<UserItem, 'password_hash' | 'salt'>; token: string } {
    if (!data.email || !data.password || !data.full_name) {
      throw new Error('Vui lòng điền đầy đủ email, mật khẩu và họ tên.');
    }

    if (data.password.length < 6) {
      throw new Error('Mật khẩu tối thiểu phải từ 6 ký tự.');
    }

    const user = storeService.createUser({
      email: data.email,
      password: data.password,
      full_name: data.full_name,
      phone: data.phone,
      role: 'USER'
    });

    const token = this.generateToken(user);
    const { password_hash, salt, ...safeUser } = user;
    return { user: safeUser, token };
  }

  /**
   * Đăng nhập xác thực
   */
  login(email: string, plainPassword: string): { user: Omit<UserItem, 'password_hash' | 'salt'>; token: string } {
    if (!email || !plainPassword) {
      throw new Error('Vui lòng nhập email và mật khẩu.');
    }

    const user = storeService.findUserByEmail(email);
    if (!user) {
      throw new Error('Tài khoản hoặc mật khẩu không chính xác.');
    }

    if (!user.is_active) {
      throw new Error('Tài khoản đã bị tạm khóa bởi quản trị viên.');
    }

    const isValid = storeService.verifyPassword(user, plainPassword);
    if (!isValid) {
      throw new Error('Tài khoản hoặc mật khẩu không chính xác.');
    }

    storeService.updateUserLastLogin(user.id);
    const token = this.generateToken(user);
    const { password_hash, salt, ...safeUser } = user;
    return { user: safeUser, token };
  }

  /**
   * Lấy thông tin user từ token
   */
  getProfile(token: string): Omit<UserItem, 'password_hash' | 'salt'> | null {
    const payload = this.verifyToken(token);
    if (!payload) return null;

    const user = storeService.findUserById(payload.userId);
    if (!user) return null;

    const { password_hash, salt, ...safeUser } = user;
    return safeUser;
  }
}

export const authService = new AuthService();
