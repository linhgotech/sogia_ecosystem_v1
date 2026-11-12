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

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  register: (data: { email: string; password: string; full_name: string; phone?: string }) => Promise<{ success: boolean; message?: string }>;
  requestOtp: (email: string, purpose?: string) => Promise<{ success: boolean; message?: string; previewOtp?: string }>;
  verifyOtp: (email: string, otp: string, purpose?: string, full_name?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  loginWithDemo: (role: 'user' | 'admin') => Promise<void>;
  updateUser: (partial: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://sogia-ecosystem-api.onrender.com';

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

  const login = async (email: string, pass: string) => {
    try {
      // 1. Thử gọi API Backend nếu có kết nối
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });

      const json = await res.json();
      if (res.ok && json.status === 'success') {
        const authData = json.data;
        setUser(authData.user);
        setToken(authData.token);
        localStorage.setItem('sogia_token', authData.token);
        localStorage.setItem('sogia_user', JSON.stringify(authData.user));
        return { success: true };
      } else {
        // Fallback local demo check nếu Render backend đang khởi động
        return fallbackDemoLogin(email, pass);
      }
    } catch {
      // Fallback local demo mode
      return fallbackDemoLogin(email, pass);
    }
  };

  const fallbackDemoLogin = (email: string, pass: string) => {
    const cleanEmail = email.toLowerCase().trim();
    if (cleanEmail === 'admin@sogia.vn' && pass === 'admin123') {
      const demoAdmin: User = {
        id: 'u2000000-0000-0000-0000-000000000002',
        email: 'admin@sogia.vn',
        full_name: 'Quản Trị Viên Hệ Thống',
        phone: '0988888888',
        role: 'ADMIN',
        avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
      };
      const mockToken = 'demo_admin_jwt_token_2026';
      setUser(demoAdmin);
      setToken(mockToken);
      localStorage.setItem('sogia_token', mockToken);
      localStorage.setItem('sogia_user', JSON.stringify(demoAdmin));
      return { success: true };
    }

    if (cleanEmail === 'user@sogia.vn' && pass === '123456') {
      const demoUser: User = {
        id: 'u1000000-0000-0000-0000-000000000001',
        email: 'user@sogia.vn',
        full_name: 'Nguyễn Văn So Giá',
        phone: '0901234567',
        role: 'USER',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      };
      const mockToken = 'demo_user_jwt_token_2026';
      setUser(demoUser);
      setToken(mockToken);
      localStorage.setItem('sogia_token', mockToken);
      localStorage.setItem('sogia_user', JSON.stringify(demoUser));
      return { success: true };
    }

    return { success: false, message: 'Email hoặc mật khẩu không chính xác.' };
  };

  const register = async (data: { email: string; password: string; full_name: string; phone?: string }) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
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
      // Local fallback register
      const newUser: User = {
        id: `u_${Date.now()}`,
        email: data.email,
        full_name: data.full_name,
        phone: data.phone,
        role: 'USER'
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
        body: JSON.stringify({ email, purpose })
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        return { success: true, message: json.message, previewOtp: json.previewOtp };
      }
      return { success: false, message: json.message || 'Không thể gửi mã OTP' };
    } catch {
      // Local fallback simulation
      const fallbackOtp = Math.floor(100000 + Math.random() * 900000).toString();
      return { success: true, message: 'Đã gửi mã OTP (mô phỏng cục bộ)', previewOtp: fallbackOtp };
    }
  };

  const verifyOtp = async (email: string, otp: string, purpose: string = 'LOGIN', full_name?: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, purpose, full_name })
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
      // Local fallback verify
      const newUser: User = {
        id: `u_otp_${Date.now()}`,
        email: email,
        full_name: full_name || email.split('@')[0],
        role: 'USER'
      };
      const mockToken = `token_otp_${Date.now()}`;
      setUser(newUser);
      setToken(mockToken);
      localStorage.setItem('sogia_token', mockToken);
      localStorage.setItem('sogia_user', JSON.stringify(newUser));
      return { success: true };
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
        register,
        requestOtp,
        verifyOtp,
        logout,
        loginWithDemo,
        updateUser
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
