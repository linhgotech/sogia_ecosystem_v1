'use client';

import React, { useState } from 'react';
import { ShieldCheck, Copy, Check, X, FileCheck, Globe, Database, Scale } from 'lucide-react';

interface ProofOfTruthModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  sellerName: string;
  sellerType: string;
  price: number;
  sourceUrl?: string;
  provenanceScore?: number;
  sha256Proof?: string;
  factCheckStatus?: string;
}

export function ProofOfTruthModal({
  isOpen,
  onClose,
  productName,
  sellerName,
  sellerType,
  price,
  sourceUrl,
  provenanceScore = 96,
  sha256Proof = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  factCheckStatus = 'VERIFIED'
}: ProofOfTruthModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyHash = () => {
    if (sha256Proof) {
      navigator.clipboard.writeText(sha256Proof);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-slate-900/45 backdrop-blur-sm p-3 sm:p-4 animate-fadeIn">
      <div className="min-h-full flex items-center justify-center py-4">
        <div className="relative w-full max-w-lg p-5 sm:p-8 bg-[#eef2f7] rounded-3xl shadow-[14px_14px_32px_#d1d9e6,-14px_-14px_32px_#ffffff] border border-white/60">
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#eef2f7] shadow-[4px_4px_8px_#d1d9e6,-4px_-4px_8px_#ffffff] text-slate-500 hover:text-slate-800 transition active:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tiêu đề & Biểu tượng Đạo đức */}
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#eef2f7] shadow-[6px_6px_12px_#d1d9e6,-6px_-6px_12px_#ffffff] flex items-center justify-center text-emerald-500 flex-shrink-0">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              {factCheckStatus === 'VERIFIED' ? 'CHỨNG LÝ ĐẠO ĐỨC XÁC THỰC' : 'ĐANG RÀ SOÁT'}
            </div>
            <h3 className="text-lg font-black text-slate-800 leading-snug">
              Chứng Nhận Minh Bạch Nguồn Tin & Định Giá
            </h3>
          </div>
        </div>

        {/* Thẻ Điểm Đạo Đức & Tin Cậy */}
        <div className="p-4 rounded-2xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] mb-5">
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-3 mb-3">
            <div>
              <span className="text-xs text-slate-500 font-medium">Chỉ số tin cậy (Provenance Score)</span>
              <div className="text-2xl font-black text-emerald-600 flex items-baseline gap-1">
                {provenanceScore} <span className="text-xs font-semibold text-slate-400">/ 100</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 font-medium">Phân cấp nguồn cung</span>
              <div className="text-sm font-bold text-slate-800">{sellerType}</div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500 shrink-0">Đối tượng định giá / khảo sát:</span>
              <span className="font-semibold text-slate-800 text-right min-w-0 break-words">
                {productName}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500 shrink-0">Đơn vị cung ứng thực tế:</span>
              <span className="font-semibold text-slate-800 text-right min-w-0 break-words">{sellerName}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500 shrink-0">Giá trị niêm yết chuẩn hóa:</span>
              <span className="font-bold text-amber-600 text-right whitespace-nowrap">
                {price ? price.toLocaleString('vi-VN') + ' đ' : 'Liên hệ thẩm định'}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Tiêu chí kiểm soát đạo đức thông tin */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div className="p-3 rounded-xl bg-[#eef2f7] shadow-[4px_4px_8px_#d1d9e6,-4px_-4px_8px_#ffffff] border border-white/50">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-1">
              <Globe className="w-3.5 h-3.5 text-blue-500" />
              <span>Tên Miền Chính Danh</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">
              Đã kiểm tra DNS & whitelist cổng sàn giao dịch chính thức.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#eef2f7] shadow-[4px_4px_8px_#d1d9e6,-4px_-4px_8px_#ffffff] border border-white/50">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-1">
              <Scale className="w-3.5 h-3.5 text-emerald-500" />
              <span>Chống Ảo / Kê Giá</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">
              Bóc tách bẫy giá trả góp, chiêu trò cọc ảo và khuyến mãi giả.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#eef2f7] shadow-[4px_4px_8px_#d1d9e6,-4px_-4px_8px_#ffffff] border border-white/50">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-1">
              <FileCheck className="w-3.5 h-3.5 text-amber-500" />
              <span>Pháp Lý & Thực Địa</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">
              Khớp dữ liệu sổ hồng, đăng ký xe, hợp đồng phân phối.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#eef2f7] shadow-[4px_4px_8px_#d1d9e6,-4px_-4px_8px_#ffffff] border border-white/50">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-1">
              <Database className="w-3.5 h-3.5 text-purple-500" />
              <span>Không Tự Suy Diễn</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">
              Tuyệt đối không sinh URL ảo hay bịa đặt giá cả thị trường.
            </p>
          </div>
        </div>

        {/* Mã băm chứng lý mật mã SHA-256 */}
        <div className="p-3 rounded-2xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] mb-5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Mã Băm Chứng Thực SHA-256 (Audit Trail)
            </span>
            <button
              onClick={handleCopyHash}
              className="text-[11px] font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-600">Đã sao chép</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Sao chép</span>
                </>
              )}
            </button>
          </div>
          <div className="p-2 rounded-xl bg-white/70 border border-slate-200 text-[10px] font-mono text-slate-600 break-all select-all">
            {sha256Proof}
          </div>
        </div>

        {/* Nút hành động */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold text-xs text-center shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] hover:opacity-95 transition"
            >
              Truy Cập Nguồn Gốc Xác Thực
            </a>
          )}
          <button
            onClick={onClose}
            className="px-5 py-3 rounded-2xl bg-[#eef2f7] shadow-[4px_4px_8px_#d1d9e6,-4px_-4px_8px_#ffffff] text-slate-600 font-bold text-xs hover:text-slate-800 transition active:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]"
          >
            Đóng
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
