'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: 'USER' | 'ADMIN';
  avatar_url?: string;
}

export interface LoginResult {
  success: boolean;
  message?: string;
  code?: string;
  failedAttempts?: number;
  lockedRemainingSeconds?: number;
  requiresCaptcha?: boolean;
}

export interface CaptchaChallenge {
  captchaToken: string;
  svgDataUri: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (
    email: string,
    pass: string,
    options?: { captchaToken?: string; captchaAnswer?: string; remember?: boolean }
  ) => Promise<LoginResult>;
  fetchCaptcha: () => Promise<CaptchaChallenge>;
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  requestOtp: (
    email: string,
    purpose?: string
  ) => Promise<{ success: boolean; message?: string; previewOtp?: string }>;
  verifyOtp: (
    email: string,
    otp: string,
    purpose?: string,
    full_name?: string
  ) => Promise<{ success: boolean; message?: string }>;
  requestPasswordResetOtp: (
    email: string
  ) => Promise<{ success: boolean; message?: string; previewOtp?: string }>;
  verifyPasswordResetOtp: (
    email: string,
    otp: string
  ) => Promise<{ success: boolean; message?: string; resetToken?: string }>;
  resetPassword: (
    email: string,
    resetToken: string,
    newPassword: string
  ) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  loginWithDemo: (role: 'user' | 'admin') => Promise<void>;
  updateUser: (partial: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://sogia-ecosystem-api.onrender.com';

const LOCAL_ACCOUNTS_KEY = 'sogia_local_accounts';
const LOCAL_ATTEMPTS_KEY = 'sogia_local_login_attempts';
const LOCAL_RESET_OTP_KEY = 'sogia_local_reset_otps';

interface LocalAccountRecord {
  id: string;
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  role: 'USER' | 'ADMIN';
  avatar_url?: string;
}

function getLocalSeedAccounts(): LocalAccountRecord[] {
  const seeds: LocalAccountRecord[] = [
    {
      id: 'u1000000-0000-0000-0000-000000000001',
      email: 'user@sogia.vn',
      password: '123456',
      full_name: 'Nguyễn Văn So Giá',
      phone: '0901234567',
      role: 'USER',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
    {
      id: 'u2000000-0000-0000-0000-000000000002',
      email: 'admin@sogia.vn',
      password: 'admin123',
      full_name: 'Quản Trị Viên Hệ Thống',
      phone: '0988888888',
      role: 'ADMIN',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
  ];
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return seeds;
    const saved: LocalAccountRecord[] = JSON.parse(raw);
    const mergedMap = new Map<string, LocalAccountRecord>();
    for (const acc of [...seeds, ...saved]) {
      mergedMap.set(acc.email.toLowerCase().trim(), acc);
    }
    return Array.from(mergedMap.values());
  } catch {
    return seeds;
  }
}

function saveLocalAccount(account: LocalAccountRecord): void {
  const existing = getLocalSeedAccounts();
  const map = new Map<string, LocalAccountRecord>();
  for (const acc of existing) {
    map.set(acc.email.toLowerCase().trim(), acc);
  }
  map.set(account.email.toLowerCase().trim(), account);
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(Array.from(map.values())));
}

function generateLocalCaptchaSvg(): CaptchaChallenge {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  const palette = ['#1e293b', '#b45309', '#0f766e', '#9f1239', '#334155'];
  const chars = code
    .split('')
    .map((ch, idx) => {
      const x = 18 + idx * 28;
      const y = 36 + ((idx % 2) * 3 - 1);
      const rot = idx % 2 === 0 ? -10 : 11;
      return `<text x="${x}" y="${y}" fill="${palette[idx % palette.length]}" font-family="monospace" font-size="24" font-weight="900" transform="rotate(${rot} ${x} ${y})">${ch}</text>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="170" height="54" viewBox="0 0 170 54"><rect width="170" height="54" rx="12" fill="#e2e8f0"/><line x1="12" y1="16" x2="158" y2="38" stroke="#f59e0b" stroke-width="1.4" opacity="0.45"/><line x1="18" y1="42" x2="152" y2="14" stroke="#94a3b8" stroke-width="1.4" opacity="0.45"/>${chars}</svg>`;
  const svgDataUri = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
  const token = `localcap:${btoa(JSON.stringify({ code, exp: Date.now() + 300000 }))}`;
  return { captchaToken: token, svgDataUri };
}

function verifyLocalCaptcha(token?: string, answer?: string): boolean {
  if (!token || !answer || !token.startsWith('localcap:')) return false;
  try {
    const payload = JSON.parse(atob(token.slice('localcap:'.length)));
    if (!payload.exp || Date.now() > payload.exp) return false;
    return answer.replace(/\s+/g, '').toUpperCase() === String(payload.code).toUpperCase();
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Khôi phục session từ localStorage khi tải trang
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('sogia_token');
      const storedUser = localStorage.getItem('sogia_user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.warn('Lỗi đọc session lưu trữ', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const persistRememberPreference = (email: string, remember?: boolean) => {
    try {
      if (remember === true) {
        localStorage.setItem('sogia_remembered_email', email.toLowerCase().trim());
      } else if (remember === false) {
        localStorage.removeItem('sogia_remembered_email');
      }
    } catch {
      // ignore storage failure
    }
  };

  const fetchCaptcha = async (): Promise<CaptchaChallenge> => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/captcha`);
      if (res.ok) {
        const json = await res.json();
        if (json.status === 'success' && json.data?.captchaToken && json.data?.svgDataUri) {
          return {
            captchaToken: json.data.captchaToken,
            svgDataUri: json.data.svgDataUri,
          };
        }
      }
    } catch {
      // fallback local SVG captcha
    }
    return generateLocalCaptchaSvg();
  };

  const fallbackDemoLogin = (
    email: string,
    pass: string,
    options?: { captchaToken?: string; captchaAnswer?: string; remember?: boolean }
  ): LoginResult => {
    const cleanEmail = email.toLowerCase().trim();
    const attemptsMap: Record<string, { failedCount: number; lockedUntilMs: number }> = (() => {
      try {
        return JSON.parse(localStorage.getItem(LOCAL_ATTEMPTS_KEY) || '{}');
      } catch {
        return {};
      }
    })();

    const state = attemptsMap[cleanEmail] || { failedCount: 0, lockedUntilMs: 0 };

    if (state.lockedUntilMs > Date.now()) {
      const rem = Math.max(1, Math.ceil((state.lockedUntilMs - Date.now()) / 1000));
      return {
        success: false,
        code: 'ACCOUNT_TEMP_LOCKED',
        failedAttempts: state.failedCount,
        lockedRemainingSeconds: rem,
        requiresCaptcha: true,
        message: `Bạn đã đăng nhập sai quá 3 lần. Vui lòng đợi ${rem} giây và xác thực CAPTCHA.`,
      };
    }

    if (state.failedCount > 3) {
      const hasInput = Boolean(options?.captchaToken && options?.captchaAnswer);
      const validCap = hasInput && verifyLocalCaptcha(options?.captchaToken, options?.captchaAnswer);
      if (!validCap) {
        return {
          success: false,
          code: hasInput ? 'CAPTCHA_INVALID' : 'CAPTCHA_REQUIRED',
          failedAttempts: state.failedCount,
          lockedRemainingSeconds: 0,
          requiresCaptcha: true,
          message: hasInput
            ? 'Mã xác nhận CAPTCHA không chính xác. Vui lòng thử lại.'
            : 'Vui lòng nhập mã xác nhận CAPTCHA trước khi đăng nhập lại.',
        };
      }
    }

    const account = getLocalSeedAccounts().find((a) => a.email.toLowerCase() === cleanEmail);
    if (account && account.password === pass) {
      delete attemptsMap[cleanEmail];
      localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(attemptsMap));
      const loggedUser: User = {
        id: account.id,
        email: account.email,
        full_name: account.full_name,
        phone: account.phone,
        role: account.role,
        avatar_url: account.avatar_url,
      };
      const mockToken = account.role === 'ADMIN' ? 'demo_admin_jwt_token_2026' : 'demo_user_jwt_token_2026';
      setUser(loggedUser);
      setToken(mockToken);
      localStorage.setItem('sogia_token', mockToken);
      localStorage.setItem('sogia_user', JSON.stringify(loggedUser));
      persistRememberPreference(cleanEmail, options?.remember);
      return { success: true };
    }

    state.failedCount += 1;
    if (state.failedCount > 3) {
      state.lockedUntilMs = Date.now() + 5000;
      attemptsMap[cleanEmail] = state;
      localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(attemptsMap));
      return {
        success: false,
        code: 'ACCOUNT_TEMP_LOCKED',
        failedAttempts: state.failedCount,
        lockedRemainingSeconds: 5,
        requiresCaptcha: true,
        message: 'Bạn đã đăng nhập sai quá 3 lần. Hệ thống tạm khóa 5 giây và yêu cầu xác thực CAPTCHA.',
      };
    }

    attemptsMap[cleanEmail] = state;
    localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(attemptsMap));
    return {
      success: false,
      code: 'INVALID_CREDENTIALS',
      failedAttempts: state.failedCount,
      lockedRemainingSeconds: 0,
      requiresCaptcha: false,
      message: `Tài khoản hoặc mật khẩu không chính xác (Sai ${state.failedCount}/3 lần).`,
    };
  };

  const login = async (
    email: string,
    pass: string,
    options?: { captchaToken?: string; captchaAnswer?: string; remember?: boolean }
  ): Promise<LoginResult> => {
    try {
      // Nếu CAPTCHA là token cục bộ thì xử lý fallback hoặc gọi backend nếu server khả dụng
      if (options?.captchaToken?.startsWith('localcap:')) {
        return fallbackDemoLogin(email, pass, options);
      }

      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password: pass,
          captchaToken: options?.captchaToken,
          captchaAnswer: options?.captchaAnswer,
        }),
      });

      const json = await res.json();
      if (res.ok && json.status === 'success') {
        const authData = json.data;
        setUser(authData.user);
        setToken(authData.token);
        localStorage.setItem('sogia_token', authData.token);
        localStorage.setItem('sogia_user', JSON.stringify(authData.user));
        persistRememberPreference(email, options?.remember);
        return { success: true };
      }

      // Trả nguyên trạng thông báo lỗi / khóa 5s / yêu cầu CAPTCHA từ Backend
      return {
        success: false,
        message: json.message || 'Email hoặc mật khẩu không chính xác.',
        code: json.code,
        failedAttempts: json.failedAttempts,
        lockedRemainingSeconds: json.lockedRemainingSeconds,
        requiresCaptcha: json.requiresCaptcha,
      };
    } catch {
      // Fallback local demo mode nếu API backend chưa thức giấc
      return fallbackDemoLogin(email, pass, options);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
  }) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        const authData = json.data;
        setUser(authData.user);
        setToken(authData.token);
        localStorage.setItem('sogia_token', authData.token);
        localStorage.setItem('sogia_user', JSON.stringify(authData.user));
        return { success: true };
      }
      return { success: false, message: json.message || 'Lỗi đăng ký tài khoản.' };
    } catch {
      // Local fallback register (vẫn đảm bảo tính duy nhất email)
      const cleanEmail = data.email.toLowerCase().trim();
      const exists = getLocalSeedAccounts().some((acc) => acc.email.toLowerCase() === cleanEmail);
      if (exists) {
        return { success: false, message: 'Email này đã được đăng ký trong hệ thống.' };
      }

      const newRecord: LocalAccountRecord = {
        id: `u_${Date.now()}`,
        email: cleanEmail,
        password: data.password,
        full_name: data.full_name,
        phone: data.phone,
        role: 'USER',
      };
      saveLocalAccount(newRecord);

      const newUser: User = {
        id: newRecord.id,
        email: newRecord.email,
        full_name: newRecord.full_name,
        phone: newRecord.phone,
        role: 'USER',
      };
      const mockToken = `token_${Date.now()}`;
      setUser(newUser);
      setToken(mockToken);
      localStorage.setItem('sogia_token', mockToken);
      localStorage.setItem('sogia_user', JSON.stringify(newUser));
      return { success: true };
    }
  };

  const requestOtp = async (email: string, purpose: string = 'LOGIN') => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose }),
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        return { success: true, message: json.message, previewOtp: json.previewOtp };
      }
      return { success: false, message: json.message || 'Không thể gửi mã OTP' };
    } catch {
      const fallbackOtp = Math.floor(100000 + Math.random() * 900000).toString();
      return { success: true, message: 'Đã gửi mã OTP (mô phỏng cục bộ)', previewOtp: fallbackOtp };
    }
  };

  const verifyOtp = async (
    email: string,
    otp: string,
    purpose: string = 'LOGIN',
    full_name?: string
  ) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, purpose, full_name }),
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        const authData = json.data;
        setUser(authData.user);
        setToken(authData.token);
        localStorage.setItem('sogia_token', authData.token);
        localStorage.setItem('sogia_user', JSON.stringify(authData.user));
        return { success: true };
      }
      return { success: false, message: json.message || 'Mã OTP không hợp lệ hoặc đã hết hạn.' };
    } catch {
      const newUser: User = {
        id: `u_otp_${Date.now()}`,
        email: email,
        full_name: full_name || email.split('@')[0],
        role: 'USER',
      };
      const mockToken = `token_otp_${Date.now()}`;
      setUser(newUser);
      setToken(mockToken);
      localStorage.setItem('sogia_token', mockToken);
      localStorage.setItem('sogia_user', JSON.stringify(newUser));
      return { success: true };
    }
  };

  const requestPasswordResetOtp = async (email: string) => {
    const cleanEmail = email.toLowerCase().trim();
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/forgot-password/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        return { success: true, message: json.message, previewOtp: json.previewOtp };
      }
      return { success: false, message: json.message || 'Email không tồn tại trong hệ thống.' };
    } catch {
      const account = getLocalSeedAccounts().find((a) => a.email.toLowerCase() === cleanEmail);
      if (!account) {
        return {
          success: false,
          message: 'Email này chưa được đăng ký trong hệ thống. Vui lòng kiểm tra lại.',
        };
      }
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const map = (() => {
        try {
          return JSON.parse(localStorage.getItem(LOCAL_RESET_OTP_KEY) || '{}');
        } catch {
          return {};
        }
      })();
      map[cleanEmail] = { otp: otpCode, exp: Date.now() + 300000 };
      localStorage.setItem(LOCAL_RESET_OTP_KEY, JSON.stringify(map));
      return {
        success: true,
        message: `Mã OTP xác thực 6 số đã được gửi tới ${cleanEmail}.`,
        previewOtp: otpCode,
      };
    }
  };

  const verifyPasswordResetOtp = async (email: string, otp: string) => {
    const cleanEmail = email.toLowerCase().trim();
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/forgot-password/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, otp: otp.trim() }),
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        return {
          success: true,
          message: json.message,
          resetToken: json.data?.resetToken,
        };
      }
      return { success: false, message: json.message || 'Mã OTP không chính xác hoặc đã hết hạn.' };
    } catch {
      const map = (() => {
        try {
          return JSON.parse(localStorage.getItem(LOCAL_RESET_OTP_KEY) || '{}');
        } catch {
          return {};
        }
      })();
      const entry = map[cleanEmail];
      if (!entry || Date.now() > entry.exp || entry.otp !== otp.trim()) {
        return { success: false, message: 'Mã OTP không chính xác hoặc đã hết hạn.' };
      }
      const localToken = `localreset:${btoa(JSON.stringify({ email: cleanEmail, exp: Date.now() + 600000 }))}`;
      delete map[cleanEmail];
      localStorage.setItem(LOCAL_RESET_OTP_KEY, JSON.stringify(map));
      return { success: true, message: 'Xác thực OTP thành công.', resetToken: localToken };
    }
  };

  const resetPassword = async (email: string, resetToken: string, newPassword: string) => {
    const cleanEmail = email.toLowerCase().trim();
    if (resetToken.startsWith('localreset:')) {
      const account = getLocalSeedAccounts().find((a) => a.email.toLowerCase() === cleanEmail);
      if (!account) {
        return { success: false, message: 'Không tìm thấy tài khoản.' };
      }
      saveLocalAccount({ ...account, password: newPassword });
      const attemptsMap = (() => {
        try {
          return JSON.parse(localStorage.getItem(LOCAL_ATTEMPTS_KEY) || '{}');
        } catch {
          return {};
        }
      })();
      delete attemptsMap[cleanEmail];
      localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(attemptsMap));
      return { success: true, message: 'Đặt lại mật khẩu mới thành công.' };
    }

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/forgot-password/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, resetToken, newPassword }),
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        return { success: true, message: json.message };
      }
      return { success: false, message: json.message || 'Không thể đặt lại mật khẩu mới.' };
    } catch {
      return { success: false, message: 'Mất kết nối máy chủ, vui lòng thử lại.' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('sogia_token');
    localStorage.removeItem('sogia_user');
  };

  const loginWithDemo = async (role: 'user' | 'admin') => {
    if (role === 'admin') {
      await login('admin@sogia.vn', 'admin123');
    } else {
      await login('user@sogia.vn', '123456');
    }
  };

  const updateUser = (partial: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...partial };
    setUser(updated);
    localStorage.setItem('sogia_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN',
        isLoading,
        login,
        fetchCaptcha,
        register,
        requestOtp,
        verifyOtp,
        requestPasswordResetOtp,
        verifyPasswordResetOtp,
        resetPassword,
        logout,
        loginWithDemo,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
