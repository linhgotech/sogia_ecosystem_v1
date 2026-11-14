'use client';

import React, { useState } from 'react';
import { Mail, KeyRound, X, CheckCircle, ShieldAlert, ArrowRight, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface OtpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  title?: string;
  description?: string;
}

export function OtpModal({
  isOpen,
  onClose,
  onSuccess,
  title = 'Xác Thực Danh Tính Qua Gmail / Email',
  description = 'Nhận mã OTP 6 số bảo mật để đăng nhập và lưu nguồn tin cậy vào danh mục theo dõi của bạn.'
}: OtpModalProps) {
  const { requestOtp, verifyOtp } = useAuth();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [step, setStep] = useState<'EMAIL' | 'OTP'>('EMAIL');
  const [isLoading, setIsLoading] = useState(false);
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email || !email.includes('@')) {
      setErrorMessage('Vui lòng nhập địa chỉ email/gmail hợp lệ.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await requestOtp(email.trim(), 'LOGIN');
      if (res.success) {
        setStep('OTP');
        if (res.previewOtp) {
          setPreviewOtp(res.previewOtp);
        }
        setSuccessMessage('Mã OTP 6 số đã được gửi tới email của bạn (có hiệu lực trong 5 phút).');
      } else {
        setErrorMessage(res.message || 'Lỗi gửi mã OTP.');
      }
    } catch {
      setErrorMessage('Không thể kết nối máy chủ xác thực.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!otp || otp.length !== 6) {
      setErrorMessage('Vui lòng nhập chính xác mã OTP gồm 6 chữ số.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await verifyOtp(email.trim(), otp.trim(), 'LOGIN', fullName.trim());
      if (res.success) {
        setSuccessMessage('Xác thực thành công! Đang đồng bộ tài khoản...');
        setTimeout(() => {
          onClose();
          if (onSuccess) onSuccess();
        }, 1200);
      } else {
        setErrorMessage(res.message || 'Mã OTP không đúng hoặc đã hết hạn.');
      }
    } catch {
      setErrorMessage('Lỗi xử lý xác thực OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-slate-900/45 backdrop-blur-sm p-3 sm:p-4 animate-fadeIn">
      <div className="min-h-full flex items-center justify-center py-4">
        <div className="relative w-full max-w-md p-5 sm:p-8 bg-[#eef2f7] rounded-3xl shadow-[12px_12px_28px_#d1d9e6,-12px_-12px_28px_#ffffff] border border-white/60">
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#eef2f7] shadow-[4px_4px_8px_#d1d9e6,-4px_-4px_8px_#ffffff] text-slate-500 hover:text-slate-800 transition active:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tiêu đề & Icon */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-[#eef2f7] shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] flex items-center justify-center text-amber-500 mb-3">
            {step === 'EMAIL' ? <Mail className="w-8 h-8" /> : <KeyRound className="w-8 h-8" />}
          </div>
          <h3 className="text-xl font-black text-slate-800 tracking-tight">{title}</h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">{description}</p>
        </div>

        {/* Thông báo lỗi / Thành công */}
        {errorMessage && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* BƯỚC 1: NHẬP GMAIL */}
        {step === 'EMAIL' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Địa chỉ Gmail / Email của bạn
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="vi_du@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 pl-11 rounded-2xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] border-0 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Họ và tên của bạn (Tùy chọn)
              </label>
              <input
                type="text"
                placeholder="Nguyễn Văn A"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] border-0 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold text-sm tracking-wide shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] hover:opacity-95 transition active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Đang gửi mã...
                </>
              ) : (
                <>
                  Nhận Mã OTP 6 Số
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* BƯỚC 2: NHẬP MÃ OTP */}
        {step === 'OTP' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {previewOtp && (
              <div className="p-3 bg-amber-50/90 border border-amber-200 rounded-2xl text-center">
                <span className="text-[11px] text-amber-800 font-semibold uppercase tracking-wider">
                  Mã Xác Thực Tạm Thời (Chưa cấu hình SMTP):
                </span>
                <div className="text-xl font-mono font-black text-amber-600 tracking-widest mt-0.5">
                  {previewOtp}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Mã xác thực OTP (Gửi tới {email})
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-3 pl-11 rounded-2xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] border-0 text-slate-800 font-mono text-center tracking-[0.3em] text-lg font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>Chưa nhận được mã?</span>
              <button
                type="button"
                onClick={handleSendOtp}
                className="font-bold text-amber-600 hover:underline"
              >
                Gửi lại OTP
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm tracking-wide shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] hover:opacity-95 transition active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Đang xác thực...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Xác Thực & Lưu Nguồn Ngay
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setStep('EMAIL')}
              className="w-full py-2.5 text-xs text-slate-500 font-semibold hover:text-slate-800 transition"
            >
              Đổi địa chỉ email khác
            </button>
          </form>
        )}
        </div>
      </div>
    </div>
  );
}
