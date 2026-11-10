'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { User, Lock, Mail, Phone, AlertCircle, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await register({
        full_name: fullName,
        email,
        phone,
        password
      });

      if (res.success) {
        router.push('/so-gia');
      } else {
        setErrorMsg(res.message || 'Lỗi đăng ký tài khoản.');
      }
    } catch {
      setErrorMsg('Đã xảy ra lỗi, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#eef2f7] rounded-[28px] p-8 sm:p-10 shadow-[10px_10px_22px_#d1d9e6,-10px_-10px_22px_#ffffff] space-y-6 border border-white/40">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-[#d1d9e6]/50 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-full bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] flex items-center justify-center text-amber-500 font-bold">
              <User className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-wider uppercase">REGISTER</h1>
          </div>
          <span className="text-[11px] font-mono font-semibold text-slate-400 bg-[#eef2f7] px-2.5 py-1 rounded-full shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]">
            TẠO TÀI KHOẢN
          </span>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* REGISTER FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* FULL NAME */}
          <div className="relative flex items-center">
            <div className="absolute left-4 text-amber-500">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Họ và tên của bạn..."
              className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all"
            />
          </div>

          {/* EMAIL */}
          <div className="relative flex items-center">
            <div className="absolute left-4 text-amber-500">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Địa chỉ Email..."
              className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all font-mono"
            />
          </div>

          {/* PHONE */}
          <div className="relative flex items-center">
            <div className="absolute left-4 text-amber-500">
              <Phone className="w-4 h-4" />
            </div>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Số điện thoại (tùy chọn)..."
              className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all font-mono"
            />
          </div>

          {/* PASSWORD */}
          <div className="relative flex items-center">
            <div className="absolute left-4 text-amber-500">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu (tối thiểu 6 ký tự)..."
              className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all font-mono"
            />
          </div>

          {/* ACTION BUTTONS */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)] transition-all flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
              ĐĂNG KÝ MỞ KHÓA TOÀN BỘ GIÁ SỈ
            </button>
          </div>
        </form>

        {/* LOGIN LINK */}
        <div className="text-center pt-2 text-xs text-slate-500 border-t border-[#d1d9e6]/50">
          Đã có tài khoản?{' '}
          <Link href="/login" className="font-bold text-amber-600 hover:underline">
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    </div>
  );
}
