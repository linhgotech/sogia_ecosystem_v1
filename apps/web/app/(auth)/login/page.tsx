'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { User, Lock, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithDemo } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        router.push('/so-gia');
      } else {
        setErrorMsg(res.message || 'Email hoặc mật khẩu không chính xác.');
      }
    } catch {
      setErrorMsg('Đã xảy ra lỗi, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: 'user' | 'admin') => {
    setLoading(true);
    await loginWithDemo(role);
    setLoading(false);
    if (role === 'admin') {
      router.push('/admin');
    } else {
      router.push('/so-gia');
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-12">
      {/* NEUMORPHIC LOGIN CARD - DESIGNED FAITHFULLY AFTER ATTACHMENT */}
      <div className="w-full max-w-md bg-[#eef2f7] rounded-[28px] p-8 sm:p-10 shadow-[10px_10px_22px_#d1d9e6,-10px_-10px_22px_#ffffff] space-y-7 border border-white/40">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-[#d1d9e6]/50 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-full bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] flex items-center justify-center text-amber-500 font-bold">
              <Lock className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-wider uppercase">LOGIN</h1>
          </div>
          <span className="text-[11px] font-mono font-semibold text-slate-400 bg-[#eef2f7] px-2.5 py-1 rounded-full shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]">
            HỆ THỐNG SO GIÁ
          </span>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* USERNAME/EMAIL INSET FIELD */}
          <div className="space-y-1.5">
            <div className="relative flex items-center">
              <div className="absolute left-4 text-amber-500">
                <User className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="LOGIN... (email của bạn)"
                className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all font-mono"
              />
            </div>
          </div>

          {/* PASSWORD INSET FIELD */}
          <div className="space-y-1.5">
            <div className="relative flex items-center">
              <div className="absolute left-4 text-amber-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="PASSWORD..."
                className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all font-mono"
              />
            </div>
          </div>

          {/* REMEMBER TOGGLE / RADIO */}
          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={() => setRemember(!remember)}
              className="flex items-center space-x-2 text-slate-500 hover:text-slate-800 select-none transition-colors"
            >
              <div
                className={`w-4 h-4 rounded-full flex items-center justify-center transition-all ${
                  remember
                    ? 'shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]'
                    : 'shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff]'
                }`}
              >
                {remember && <div className="w-2 h-2 rounded-full bg-amber-500" />}
              </div>
              <span className="font-semibold text-[11px] tracking-wide uppercase">REMEMBER</span>
            </button>

            <Link href="#" className="text-[11px] font-semibold text-slate-400 hover:text-amber-600 transition-colors">
              FORGOT PASS?
            </Link>
          </div>

          {/* ACTION BUTTONS (LOGIN & CANCEL) */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)] transition-all flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
              LOGIN
            </button>

            <button
              type="button"
              onClick={() => router.push('/so-gia')}
              className="py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-600 bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] hover:text-slate-900 active:shadow-[inset_2px_2px_5px_#d1d9e6] transition-all"
            >
              CANCEL
            </button>
          </div>
        </form>

        {/* QUICK DEMO LOGIN BUTTONS */}
        <div className="space-y-2.5 pt-3 border-t border-[#d1d9e6]/50">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">
            Đăng nhập nhanh để trải nghiệm:
          </span>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <button
              type="button"
              onClick={() => handleQuickDemo('user')}
              className="p-2.5 rounded-xl bg-[#eef2f7] shadow-[3px_3px_8px_#d1d9e6,-3px_-3px_8px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] text-slate-700 hover:text-amber-600 font-semibold text-[11px] flex items-center justify-center transition-all"
            >
              <User className="w-3.5 h-3.5 mr-1 text-amber-500" />
              Khách Mở Khóa Top 3
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemo('admin')}
              className="p-2.5 rounded-xl bg-[#eef2f7] shadow-[3px_3px_8px_#d1d9e6,-3px_-3px_8px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] text-slate-700 hover:text-amber-600 font-semibold text-[11px] flex items-center justify-center transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-teal-600" />
              Quản Trị Viên (Admin)
            </button>
          </div>
        </div>

        {/* REGISTER REDIRECT */}
        <div className="text-center pt-1 text-xs text-slate-500">
          Chưa có tài khoản?{' '}
          <Link href="/register" className="font-bold text-amber-600 hover:underline">
            Đăng ký ngay miễn phí
          </Link>
        </div>
      </div>
    </div>
  );
}
