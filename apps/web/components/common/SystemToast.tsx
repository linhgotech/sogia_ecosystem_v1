'use client';

import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id?: string | number;
  type: 'success' | 'error' | 'info';
  title?: string;
  message: string;
}

interface SystemToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
  durationMs?: number;
}

export default function SystemToast({ toast, onClose, durationMs = 4500 }: SystemToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [toast, durationMs, onClose]);

  if (!toast) return null;

  const palette =
    toast.type === 'success'
      ? {
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
          ring: 'border-emerald-200',
          title: toast.title || 'Thành công',
        }
      : toast.type === 'error'
      ? {
          icon: <AlertCircle className="w-5 h-5 text-rose-500" />,
          ring: 'border-rose-200',
          title: toast.title || 'Thông báo lỗi',
        }
      : {
          icon: <Info className="w-5 h-5 text-amber-500" />,
          ring: 'border-amber-200',
          title: toast.title || 'Thông báo hệ thống',
        };

  return (
    <div
      className="fixed top-20 right-4 sm:right-6 z-[90] max-w-sm w-[calc(100vw-2rem)] animate-in slide-in-from-top-3 fade-in duration-200"
      role="status"
      aria-live="polite"
    >
      <div
        className={`bg-[#eef2f7] rounded-2xl p-4 shadow-[8px_8px_20px_rgba(163,177,198,0.65),-8px_-8px_20px_rgba(255,255,255,0.9)] border ${palette.ring} flex items-start gap-3`}
      >
        <div className="w-9 h-9 rounded-xl bg-[#eef2f7] shadow-[3px_3px_6px_#d1d9e6,-3px_-3px_6px_#ffffff] flex items-center justify-center shrink-0">
          {palette.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-black text-slate-800 uppercase tracking-wide">{palette.title}</p>
          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{toast.message}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          className="w-7 h-7 rounded-lg bg-[#eef2f7] shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff] flex items-center justify-center text-slate-400 hover:text-slate-700 shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
