'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getApiBase } from '@/lib/api';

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
  updateProfile: (partial: {
    full_name?: string;
    phone?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function parseJsonSafe(res: Response): Promise<Record<string, any> | null> {
  try {
    return (await res.json()) as Record<string, any>;
  } catch {
    return null;
  }
}

function isLegacyOrInvalidToken(rawToken: string | null): boolean {
  if (!rawToken) return true;
  if (rawToken.startsWith('demo_') || rawToken.startsWith('token_')) return true;
  return rawToken.split('.').length !== 3;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    // Dọn dẹp mọi key local demo cũ (nếu từng tồn tại trên trình duyệt)
    try {
      localStorage.removeItem('sogia_local_accounts');
      localStorage.removeItem('sogia_local_login_attempts');
      localStorage.removeItem('sogia_local_reset_otps');
    } catch {
      // ignore storage failure
    }

    let storedToken: string | null = null;
    try {
      storedToken = localStorage.getItem('sogia_token');
      const storedUser = localStorage.getItem('sogia_user');

      if (isLegacyOrInvalidToken(storedToken) || !storedUser) {
        localStorage.removeItem('sogia_token');
        localStorage.removeItem('sogia_user');
        setIsLoading(false);
        return;
      }

      const parsedUser = JSON.parse(storedUser) as User;
      setToken(storedToken);
      setUser(parsedUser);
    } catch {
      localStorage.removeItem('sogia_token');
      localStorage.removeItem('sogia_user');
      setIsLoading(false);
      return;
    }

    setIsLoading(false);

    // Đồng bộ và xác thực token thực tế với Backend / Supabase
    const verifySession = async () => {
      try {
        const res = await fetch(`${getApiBase()}/api/v1/auth/me`, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });
        if (!active) return;

        if (res.status === 401 || res.status === 403) {
          setUser(null);
          setToken(null);
          localStorage.removeItem('sogia_token');
          localStorage.removeItem('sogia_user');
          return;
        }

        if (res.ok) {
          const json = await parseJsonSafe(res);
          if (json?.status === 'success' && json.data?.user) {
            setUser(json.data.user);
            localStorage.setItem('sogia_user', JSON.stringify(json.data.user));
          }
        }
      } catch {
        // Giữ nguyên phiên hợp lệ tạm thời nếu máy chủ đang cold start
      }
    };

    void verifySession();

    return () => {
      active = false;
    };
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
      const res = await fetch(`${getApiBase()}/api/v1/auth/captcha`);
      if (res.ok) {
        const json = await parseJsonSafe(res);
        if (json?.status === 'success' && json.data?.captchaToken && json.data?.svgDataUri) {
          return {
            captchaToken: json.data.captchaToken,
            svgDataUri: json.data.svgDataUri,
          };
        }
      }
    } catch {
      // Trả về thách thức rỗng để UI thông báo lỗi tải CAPTCHA thay vì giả lập
    }
    return { captchaToken: '', svgDataUri: '' };
  };

  const login = async (
    email: string,
    pass: string,
    options?: { captchaToken?: string; captchaAnswer?: string; remember?: boolean }
  ): Promise<LoginResult> => {
    try {
      const res = await fetch(`${getApiBase()}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password: pass,
          captchaToken: options?.captchaToken,
          captchaAnswer: options?.captchaAnswer,
        }),
      });

      const json = await parseJsonSafe(res);
      if (res.ok && json?.status === 'success' && json.data?.token && json.data?.user) {
        const authData = json.data;
        setUser(authData.user);
        setToken(authData.token);
        localStorage.setItem('sogia_token', authData.token);
        localStorage.setItem('sogia_user', JSON.stringify(authData.user));
        persistRememberPreference(email, options?.remember);
        return { success: true };
      }

      return {
        success: false,
        message: json?.message || `Email hoặc mật khẩu không chính xác (HTTP ${res.status}).`,
        code: json?.code,
        failedAttempts: json?.failedAttempts,
        lockedRemainingSeconds: json?.lockedRemainingSeconds,
        requiresCaptcha: json?.requiresCaptcha,
      };
    } catch {
      return {
        success: false,
        message: 'Không thể kết nối máy chủ xác thực. Vui lòng kiểm tra mạng hoặc thử lại sau vài giây.',
      };
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
  }) => {
    try {
      const res = await fetch(`${getApiBase()}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await parseJsonSafe(res);
      if (res.ok && json?.status === 'success' && json.data?.token && json.data?.user) {
        const authData = json.data;
        setUser(authData.user);
        setToken(authData.token);
        localStorage.setItem('sogia_token', authData.token);
        localStorage.setItem('sogia_user', JSON.stringify(authData.user));
        return { success: true };
      }
      return {
        success: false,
        message: json?.message || `Không thể đăng ký tài khoản (HTTP ${res.status}).`,
      };
    } catch {
      return {
        success: false,
        message: 'Không thể kết nối máy chủ để đồng bộ tài khoản lên Database. Vui lòng thử lại.',
      };
    }
  };

  const requestOtp = async (email: string, purpose: string = 'LOGIN') => {
    try {
      const res = await fetch(`${getApiBase()}/api/v1/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose }),
      });
      const json = await parseJsonSafe(res);
      if (res.ok && json?.status === 'success') {
        return { success: true, message: json.message, previewOtp: json.previewOtp };
      }
      return {
        success: false,
        message: json?.message || `Không thể gửi mã OTP (HTTP ${res.status}).`,
      };
    } catch {
      return {
        success: false,
        message: 'Không thể kết nối máy chủ gửi OTP. Vui lòng thử lại sau.',
      };
    }
  };

  const verifyOtp = async (
    email: string,
    otp: string,
    purpose: string = 'LOGIN',
    full_name?: string
  ) => {
    try {
      const res = await fetch(`${getApiBase()}/api/v1/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, purpose, full_name }),
      });
      const json = await parseJsonSafe(res);
      if (res.ok && json?.status === 'success' && json.data?.token && json.data?.user) {
        const authData = json.data;
        setUser(authData.user);
        setToken(authData.token);
        localStorage.setItem('sogia_token', authData.token);
        localStorage.setItem('sogia_user', JSON.stringify(authData.user));
        return { success: true };
      }
      return {
        success: false,
        message: json?.message || 'Mã OTP không hợp lệ hoặc đã hết hạn.',
      };
    } catch {
      return {
        success: false,
        message: 'Không thể kết nối máy chủ xác thực OTP. Vui lòng thử lại.',
      };
    }
  };

  const requestPasswordResetOtp = async (email: string) => {
    const cleanEmail = email.toLowerCase().trim();
    try {
      const res = await fetch(`${getApiBase()}/api/v1/auth/forgot-password/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const json = await parseJsonSafe(res);
      if (res.ok && json?.status === 'success') {
        return { success: true, message: json.message, previewOtp: json.previewOtp };
      }
      return {
        success: false,
        message: json?.message || 'Email không tồn tại trong hệ thống.',
      };
    } catch {
      return {
        success: false,
        message: 'Không thể kết nối máy chủ gửi OTP đặt lại mật khẩu. Vui lòng thử lại.',
      };
    }
  };

  const verifyPasswordResetOtp = async (email: string, otp: string) => {
    const cleanEmail = email.toLowerCase().trim();
    try {
      const res = await fetch(`${getApiBase()}/api/v1/auth/forgot-password/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, otp: otp.trim() }),
      });
      const json = await parseJsonSafe(res);
      if (res.ok && json?.status === 'success') {
        return {
          success: true,
          message: json.message,
          resetToken: json.data?.resetToken,
        };
      }
      return {
        success: false,
        message: json?.message || 'Mã OTP không chính xác hoặc đã hết hạn.',
      };
    } catch {
      return {
        success: false,
        message: 'Không thể kết nối máy chủ xác thực OTP. Vui lòng thử lại.',
      };
    }
  };

  const resetPassword = async (email: string, resetToken: string, newPassword: string) => {
    const cleanEmail = email.toLowerCase().trim();
    try {
      const res = await fetch(`${getApiBase()}/api/v1/auth/forgot-password/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, resetToken, newPassword }),
      });
      const json = await parseJsonSafe(res);
      if (res.ok && json?.status === 'success') {
        return { success: true, message: json.message };
      }
      return {
        success: false,
        message: json?.message || 'Không thể đặt lại mật khẩu mới.',
      };
    } catch {
      return { success: false, message: 'Mất kết nối máy chủ, vui lòng thử lại.' };
    }
  };

  const updateProfile = async (partial: { full_name?: string; phone?: string }) => {
    if (!token) {
      return { success: false, message: 'Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại.' };
    }
    try {
      const res = await fetch(`${getApiBase()}/api/v1/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(partial),
      });
      const json = await parseJsonSafe(res);
      if (res.ok && json?.status === 'success' && json.data?.user) {
        setUser(json.data.user);
        localStorage.setItem('sogia_user', JSON.stringify(json.data.user));
        if (json.data.token) {
          setToken(json.data.token);
          localStorage.setItem('sogia_token', json.data.token);
        }
        return {
          success: true,
          message: json.message || 'Cập nhật hồ sơ thành công và đã đồng bộ Database!',
        };
      }
      return {
        success: false,
        message: json?.message || `Không thể cập nhật thông tin (HTTP ${res.status}).`,
      };
    } catch {
      return {
        success: false,
        message: 'Mất kết nối máy chủ khi cập nhật hồ sơ. Vui lòng thử lại.',
      };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('sogia_token');
    localStorage.removeItem('sogia_user');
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
        updateProfile,
        logout,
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
