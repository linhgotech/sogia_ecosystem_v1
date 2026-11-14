'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth, CaptchaChallenge } from '@/contexts/AuthContext';
import PasswordInput from '@/components/common/PasswordInput';
import {
  User,
  Lock,
  Mail,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Clock,
} from 'lucide-react';

type AuthViewMode = 'login' | 'forgot-email' | 'forgot-otp' | 'forgot-newpass';

export default function LoginPage() {
  const router = useRouter();
  const {
    login,
    fetchCaptcha,
    requestPasswordResetOtp,
    verifyPasswordResetOtp,
    resetPassword,
    loginWithDemo,
  } = useAuth();

  // Chế độ giao diện: Đăng nhập hoặc 3 bước Quên mật khẩu
  const [mode, setMode] = useState<AuthViewMode>('login');

  // Login states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Security states (> 3 lần sai -> khóa 5 giây + CAPTCHA)
  const [requiresCaptcha, setRequiresCaptcha] = useState(false);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const [captcha, setCaptcha] = useState<CaptchaChallenge | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [loadingCaptcha, setLoadingCaptcha] = useState(false);

  // Forgot password states
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetPreviewOtp, setResetPreviewOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Đọc email đã ghi nhớ (nếu có)
  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem('sogia_remembered_email');
      if (savedEmail) {
        setEmail(savedEmail);
      }
    } catch {
      // ignore
    }
  }, []);

  // Đếm ngược khóa tạm 5 giây
  useEffect(() => {
    if (lockSecondsLeft <= 0) return;
    const timer = setInterval(() => {
      setLockSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSecondsLeft]);

  const loadNewCaptcha = useCallback(async () => {
    setLoadingCaptcha(true);
    try {
      const challenge = await fetchCaptcha();
      setCaptcha(challenge);
      setCaptchaAnswer('');
    } finally {
      setLoadingCaptcha(false);
    }
  }, [fetchCaptcha]);

  // Tự động tải CAPTCHA ngay khi kích hoạt yêu cầu CAPTCHA
  useEffect(() => {
    if (requiresCaptcha && !captcha) {
      loadNewCaptcha();
    }
  }, [requiresCaptcha, captcha, loadNewCaptcha]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSecondsLeft > 0) return;

    setErrorMsg('');
    setSuccessMsg('');

    if (requiresCaptcha && !captchaAnswer.trim()) {
      setErrorMsg('Vui lòng nhập mã xác nhận CAPTCHA trước khi đăng nhập.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password, {
        captchaToken: requiresCaptcha ? captcha?.captchaToken : undefined,
        captchaAnswer: requiresCaptcha ? captchaAnswer.trim() : undefined,
        remember,
      });

      if (res.success) {
        router.push('/so-gia');
        return;
      }

      setErrorMsg(res.message || 'Email hoặc mật khẩu không chính xác.');
      if (res.lockedRemainingSeconds && res.lockedRemainingSeconds > 0) {
        setLockSecondsLeft(res.lockedRemainingSeconds);
      }
      if (res.requiresCaptcha) {
        setRequiresCaptcha(true);
        await loadNewCaptcha();
      }
    } catch {
      setErrorMsg('Đã xảy ra lỗi, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await requestPasswordResetOtp(resetEmail);
      if (res.success) {
        setResetPreviewOtp(res.previewOtp || '');
        setSuccessMsg(res.message || 'Mã OTP xác thực đã được gửi tới email của bạn.');
        setMode('forgot-otp');
      } else {
        setErrorMsg(res.message || 'Email này chưa được đăng ký trong hệ thống.');
      }
    } catch {
      setErrorMsg('Không thể gửi mã OTP lúc này, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await verifyPasswordResetOtp(resetEmail, resetOtp);
      if (res.success && res.resetToken) {
        setResetToken(res.resetToken);
        setSuccessMsg('Xác thực OTP thành công! Vui lòng tạo mật khẩu mới.');
        setMode('forgot-newpass');
      } else {
        setErrorMsg(res.message || 'Mã OTP không chính xác hoặc đã hết hạn.');
      }
    } catch {
      setErrorMsg('Lỗi xác thực OTP, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (newPassword.length < 6) {
      setErrorMsg('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(resetEmail, resetToken, newPassword);
      if (res.success) {
        setEmail(resetEmail);
        setPassword('');
        setRequiresCaptcha(false);
        setLockSecondsLeft(0);
        setCaptcha(null);
        setCaptchaAnswer('');
        setResetOtp('');
        setResetPreviewOtp('');
        setResetToken('');
        setNewPassword('');
        setConfirmNewPassword('');
        setMode('login');
        setSuccessMsg('Đặt lại mật khẩu mới thành công! Vui lòng đăng nhập.');
      } else {
        setErrorMsg(res.message || 'Không thể đặt lại mật khẩu mới.');
      }
    } catch {
      setErrorMsg('Đã xảy ra lỗi khi lưu mật khẩu mới.');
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

  const switchToForgot = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setResetEmail(email || '');
    setResetOtp('');
    setResetPreviewOtp('');
    setResetToken('');
    setNewPassword('');
    setConfirmNewPassword('');
    setMode('forgot-email');
  };

  const switchBackToLogin = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setMode('login');
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#eef2f7] rounded-[28px] p-8 sm:p-10 shadow-[10px_10px_22px_#d1d9e6,-10px_-10px_22px_#ffffff] space-y-6 border border-white/40">
        {/* HEADER: Đổi text LOGIN -> HỆ THỐNG SO GIÁ & bỏ text HỆ THỐNG SO GIÁ bên phải */}
        <div className="flex items-center space-x-3 border-b border-[#d1d9e6]/50 pb-4">
          <div className="w-9 h-9 rounded-full bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] flex items-center justify-center text-amber-500 font-bold shrink-0">
            {mode === 'login' ? <Lock className="w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
          </div>
          <h1 className="text-xl font-black text-slate-800 tracking-wider uppercase">
            {mode === 'login' ? 'HỆ THỐNG SO GIÁ' : 'KHÔI PHỤC MẬT KHẨU'}
          </h1>
        </div>

        {/* THÔNG BÁO LỖI / KHÓA TẠM / THÀNH CÔNG */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">{errorMsg}</p>
              {lockSecondsLeft > 0 && (
                <p className="inline-flex items-center gap-1 font-mono font-black text-rose-600 bg-rose-100 px-2 py-0.5 rounded-lg">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  Mở khóa sau: {lockSecondsLeft}s
                </p>
              )}
            </div>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* CHẾ ĐỘ 1: FORM ĐĂNG NHẬP CHÍNH */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            {/* EMAIL INSET FIELD */}
            <div className="space-y-1.5">
              <div className="relative flex items-center">
                <div className="absolute left-4 text-amber-500 pointer-events-none">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email đăng nhập..."
                  autoComplete="email"
                  className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all font-mono"
                />
              </div>
            </div>

            {/* PASSWORD INSET FIELD WITH SHOW/HIDE TOGGLE */}
            <div className="space-y-1.5">
              <PasswordInput
                value={password}
                onChange={setPassword}
                required
                placeholder="Mật khẩu..."
                autoComplete="current-password"
              />
            </div>

            {/* CAPTCHA BOX (KÍCH HOẠT KHI ĐĂNG NHẬP SAI > 3 LẦN) */}
            {requiresCaptcha && (
              <div className="p-4 rounded-2xl bg-[#eef2f7] shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] space-y-3 border border-amber-200/70">
                <div className="flex items-center justify-between text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-500" />
                    Xác thực CAPTCHA bảo mật
                  </span>
                  <button
                    type="button"
                    onClick={loadNewCaptcha}
                    disabled={loadingCaptcha}
                    className="inline-flex items-center gap-1 text-slate-600 hover:text-amber-600 font-semibold transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingCaptcha ? 'animate-spin' : ''}`} />
                    Đổi mã
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div className="shrink-0 rounded-xl overflow-hidden shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] bg-[#e2e8f0] h-[54px] w-[170px] flex items-center justify-center">
                    {captcha?.svgDataUri ? (
                      <img
                        src={captcha.svgDataUri}
                        alt="Mã xác thực CAPTCHA"
                        className="h-[54px] w-[170px] select-none"
                      />
                    ) : (
                      <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                    )}
                  </div>

                  <input
                    type="text"
                    required
                    value={captchaAnswer}
                    onChange={(e) => setCaptchaAnswer(e.target.value.toUpperCase())}
                    placeholder="Nhập 5 ký tự..."
                    maxLength={8}
                    className="w-full px-3.5 py-3 bg-[#eef2f7] rounded-xl text-slate-800 text-sm font-mono font-black tracking-widest uppercase placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff]"
                  />
                </div>
              </div>
            )}

            {/* REMEMBER & FORGOT PASSWORD (TIẾNG VIỆT) */}
            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => setRemember(!remember)}
                className="flex items-center space-x-2 text-slate-500 hover:text-slate-800 select-none transition-colors"
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    remember
                      ? 'bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]'
                      : 'bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff]'
                  }`}
                >
                  {remember && (
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.6)]" />
                  )}
                </div>
                <span className="font-semibold text-[11px] tracking-wide">Ghi nhớ đăng nhập</span>
              </button>

              <button
                type="button"
                onClick={switchToForgot}
                className="text-[11px] font-bold text-amber-600 hover:text-orange-600 hover:underline transition-colors"
              >
                Quên mật khẩu?
              </button>
            </div>

            {/* ACTION BUTTONS (ĐĂNG NHẬP & HỦY) */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <button
                type="submit"
                disabled={loading || lockSecondsLeft > 0}
                className="py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)] transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
                {lockSecondsLeft > 0 ? `Chờ ${lockSecondsLeft}s` : 'Đăng Nhập'}
              </button>

              <button
                type="button"
                onClick={() => router.push('/so-gia')}
                className="py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-600 bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] hover:text-slate-900 active:shadow-[inset_2px_2px_5px_#d1d9e6] transition-all"
              >
                Hủy
              </button>
            </div>
          </form>
        )}

        {/* CHẾ ĐỘ 2A: QUÊN MẬT KHẨU - BƯỚC 1: NHẬP EMAIL */}
        {mode === 'forgot-email' && (
          <form onSubmit={handleForgotSendOtp} className="space-y-5">
            <p className="text-xs text-slate-600 leading-relaxed bg-[#eef2f7] p-3.5 rounded-xl shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff]">
              Nhập địa chỉ Email đã đăng ký của bạn. Hệ thống sẽ kiểm tra tài khoản và gửi mã OTP 6 chữ số để đặt lại mật khẩu mới.
            </p>

            <div className="relative flex items-center">
              <div className="absolute left-4 text-amber-500 pointer-events-none">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Nhập địa chỉ email của bạn..."
                className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 transition-all flex items-center justify-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
                Gửi Mã OTP
              </button>

              <button
                type="button"
                onClick={switchBackToLogin}
                className="py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-600 bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] hover:text-slate-900 flex items-center justify-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Quay Lại
              </button>
            </div>
          </form>
        )}

        {/* CHẾ ĐỘ 2B: QUÊN MẬT KHẨU - BƯỚC 2: NHẬP MÃ OTP */}
        {mode === 'forgot-otp' && (
          <form onSubmit={handleForgotVerifyOtp} className="space-y-5">
            <div className="text-xs text-slate-600 leading-relaxed bg-[#eef2f7] p-3.5 rounded-xl shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] space-y-1.5">
              <p>
                Mã OTP 6 số đã được gửi tới <strong className="font-mono text-slate-800">{resetEmail}</strong>.
              </p>
              {resetPreviewOtp && (
                <p className="text-amber-700 font-semibold">
                  Mã OTP xác thực (Email Preview):{' '}
                  <span className="font-mono font-black tracking-widest bg-amber-100 px-2 py-0.5 rounded">
                    {resetPreviewOtp}
                  </span>
                </p>
              )}
            </div>

            <div className="relative flex items-center">
              <div className="absolute left-4 text-amber-500 pointer-events-none">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                maxLength={6}
                value={resetOtp}
                onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Nhập 6 chữ số OTP..."
                className="w-full pl-11 pr-4 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-base placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] font-mono font-black tracking-[0.3em]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <button
                type="submit"
                disabled={loading || resetOtp.length < 6}
                className="py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 transition-all flex items-center justify-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
                Xác Nhận OTP
              </button>

              <button
                type="button"
                onClick={() => setMode('forgot-email')}
                className="py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-600 bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] hover:text-slate-900 flex items-center justify-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Đổi Email
              </button>
            </div>
          </form>
        )}

        {/* CHẾ ĐỘ 2C: QUÊN MẬT KHẨU - BƯỚC 3: TẠO MẬT KHẨU MỚI */}
        {mode === 'forgot-newpass' && (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed bg-[#eef2f7] p-3.5 rounded-xl shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff]">
              Tạo mật khẩu mới cho tài khoản <strong className="font-mono text-slate-800">{resetEmail}</strong> (tối thiểu 6 ký tự).
            </p>

            <PasswordInput
              value={newPassword}
              onChange={setNewPassword}
              required
              minLength={6}
              placeholder="Mật khẩu mới (tối thiểu 6 ký tự)..."
              autoComplete="new-password"
            />

            <PasswordInput
              value={confirmNewPassword}
              onChange={setConfirmNewPassword}
              required
              minLength={6}
              placeholder="Nhập lại mật khẩu mới..."
              autoComplete="new-password"
            />

            <div className="grid grid-cols-2 gap-4 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-emerald-500 to-teal-600 shadow-[4px_4px_10px_rgba(16,185,129,0.35),-4px_-4px_10px_#ffffff] hover:from-emerald-600 hover:to-teal-700 transition-all flex items-center justify-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
                Lưu Mật Khẩu
              </button>

              <button
                type="button"
                onClick={switchBackToLogin}
                className="py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-600 bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] hover:text-slate-900"
              >
                Hủy
              </button>
            </div>
          </form>
        )}

        {/* QUICK DEMO LOGIN BUTTONS */}
        {mode === 'login' && (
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
        )}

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
