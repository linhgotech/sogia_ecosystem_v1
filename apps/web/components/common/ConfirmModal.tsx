'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, Trash2, Info, Loader2, X, CheckCircle2 } from 'lucide-react';

export interface ConfirmProgress {
  current: number;
  total: number;
  label?: string;
}

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  isLoading?: boolean;
  progress?: ConfirmProgress | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy bỏ',
  variant = 'danger',
  isLoading = false,
  progress = null,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const pct =
    progress && progress.total > 0
      ? Math.min(100, Math.round((progress.current / progress.total) * 100))
      : 0;

  const iconColor =
    variant === 'danger'
      ? 'text-rose-500'
      : variant === 'warning'
      ? 'text-amber-500'
      : 'text-sky-500';

  const confirmGradient =
    variant === 'danger'
      ? 'from-rose-500 to-red-600 shadow-[4px_4px_10px_rgba(244,63,94,0.35),-4px_-4px_10px_#ffffff] hover:from-rose-600 hover:to-red-700'
      : variant === 'warning'
      ? 'from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500'
      : 'from-sky-500 to-blue-600 shadow-[4px_4px_10px_rgba(14,165,233,0.35),-4px_-4px_10px_#ffffff] hover:from-sky-600 hover:to-blue-700';

  return (
    <div
      className="fixed inset-0 z-[80] overflow-y-auto bg-slate-900/45 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={() => {
        if (!isLoading) onCancel();
      }}
    >
      <div className="min-h-full flex items-center justify-center py-4">
        <div
          className="w-full max-w-md bg-[#eef2f7] rounded-[28px] p-5 sm:p-7 shadow-[12px_12px_28px_rgba(163,177,198,0.65),-10px_-10px_24px_rgba(255,255,255,0.85)] border border-white/60 space-y-5"
          onClick={(e) => e.stopPropagation()}
        >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl bg-[#eef2f7] shadow-[4px_4px_9px_#d1d9e6,-4px_-4px_9px_#ffffff] flex items-center justify-center shrink-0 ${iconColor}`}
            >
              {variant === 'danger' ? (
                <Trash2 className="w-5 h-5" />
              ) : variant === 'warning' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <Info className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3
                id="confirm-modal-title"
                className="text-base font-black text-slate-800 tracking-tight"
              >
                {title}
              </h3>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Xác nhận thao tác hệ thống
              </p>
            </div>
          </div>

          {!isLoading && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Đóng hộp thoại"
              className="w-8 h-8 rounded-xl bg-[#eef2f7] shadow-[3px_3px_6px_#d1d9e6,-3px_-3px_6px_#ffffff] flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-[#eef2f7] rounded-2xl p-4 shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff]">
          {message}
        </p>

        {progress && progress.total > 0 && (
          <div className="space-y-2 bg-[#eef2f7] rounded-2xl p-4 shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff]">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-700 flex items-center gap-1.5">
                {pct >= 100 ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Loader2 className="w-4 h-4 text-amber-500 animate-spin" />
                )}
                {progress.label || 'Đang xử lý đồng bộ dữ liệu...'}
              </span>
              <span className="font-mono text-amber-600">
                {progress.current}/{progress.total} ({pct}%)
              </span>
            </div>
            <div className="w-full h-3.5 rounded-full bg-[#e2e8f0] shadow-[inset_2px_2px_5px_#cbd5e1,inset_-2px_-2px_5px_#ffffff] overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-500 transition-all duration-300 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-600 bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] hover:text-slate-900 active:shadow-[inset_2px_2px_5px_#d1d9e6] transition-all disabled:opacity-40"
          >
            {cancelText}
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={`py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r ${confirmGradient} active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)] transition-all flex items-center justify-center gap-1.5 disabled:opacity-60`}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {isLoading ? 'Đang xử lý...' : confirmText}
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
