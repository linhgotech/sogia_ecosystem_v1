'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import PasswordInput from '@/components/common/PasswordInput';
import { User, Mail, Phone, AlertCircle, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMsg('Định dạng email không hợp lệ. Vui lòng kiểm tra lại.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Mật khẩu tối thiểu phải từ 6 ký tự.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        full_name: fullName.trim(),
        email: cleanEmail,
        phone: phone.trim() || undefined,
        password,
      });

      if (res.success) {
        router.push('/so-gia');
      } else {
        setErrorMsg(res.message || 'Email này đã tồn tại hoặc không hợp lệ.');
      }
    } catch {
      setErrorMsg('Đã xảy ra lỗi, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-3 sm:px-4 py-6 sm:py-12">
      <div className="w-full max-w-md bg-[#eef2f7] rounded-[28px] p-5 sm:p-10 shadow-[10px_10px_22px_#d1d9e6,-10px_-10px_22px_#ffffff] space-y-6 border border-white/40">
        {/* HEADER: Đổi text REGISTER -> TẠO TÀI KHOẢN & bỏ text TẠO TÀI KHOẢN bên phải */}
        <div className="flex items-center space-x-3 border-b border-[#d1d9e6]/50 pb-4">
          <div className="w-9 h-9 rounded-full bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] flex items-center justify-center text-amber-500 font-bold shrink-0">
            <User className="w-4 h-4" />
          </div>
          <h1 className="text-xl font-black text-slate-800 tracking-wider uppercase">TẠO TÀI KHOẢN</h1>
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
            <div className="absolute left-4 text-amber-500 pointer-events-none">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Họ và tên của bạn..."
              autoComplete="name"
              className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all"
            />
          </div>

          {/* EMAIL (DUY NHẤT TOÀN HỆ THỐNG) */}
          <div className="relative flex items-center">
            <div className="absolute left-4 text-amber-500 pointer-events-none">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Địa chỉ Email duy nhất..."
              autoComplete="email"
              className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all font-mono"
            />
          </div>

          {/* PHONE */}
          <div className="relative flex items-center">
            <div className="absolute left-4 text-amber-500 pointer-events-none">
              <Phone className="w-4 h-4" />
            </div>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Số điện thoại (tùy chọn)..."
              autoComplete="tel"
              className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all font-mono"
            />
          </div>

          {/* PASSWORD WITH EYE TOGGLE */}
          <PasswordInput
            value={password}
            onChange={setPassword}
            required
            minLength={6}
            placeholder="Mật khẩu (tối thiểu 6 ký tự)..."
            autoComplete="new-password"
          />

          {/* CONFIRM PASSWORD WITH EYE TOGGLE */}
          <PasswordInput
            value={confirmPassword}
            onChange={setConfirmPassword}
            required
            minLength={6}
            placeholder="Xác nhận mật khẩu..."
            autoComplete="new-password"
          />

          {/* ACTION BUTTON: ĐĂNG KÝ */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)] transition-all flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
              Đăng Ký
            </button>
          </div>
        </form>

        {/* LOGIN REDIRECT */}
        <div className="text-center pt-1 text-xs text-slate-500">
          Đã có tài khoản?{' '}
          <Link href="/login" className="font-bold text-amber-600 hover:underline">
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    </div>
  );
}
