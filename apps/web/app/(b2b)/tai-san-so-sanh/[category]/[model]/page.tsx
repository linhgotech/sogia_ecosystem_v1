'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ShieldCheck, Download, CheckCircle2, ChevronRight, FileText, QrCode, Lock } from 'lucide-react';
import { ComparableCard } from '@/components/b2b/ComparableCard';
import { VietQRModal } from '@/components/common/VietQRModal';
import PaginationBar from '@/components/common/PaginationBar';
import { getApiBase } from '@/lib/api';

export default function AssetDetailPage() {
  const params = useParams();
  const category = params?.category as string;
  const model = params?.model as string;

  const [asset, setAsset] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [evidencePage, setEvidencePage] = useState(1);
  const [evidencePageSize, setEvidencePageSize] = useState(3);

  useEffect(() => {
    async function fetchAsset() {
      try {
        setLoading(true);
        const res = await fetch(`${getApiBase()}/api/v1/valuation/assets/${encodeURIComponent(model || 'EF494T')}`);
        const json = await res.json();
        if (json.status === 'success') {
          setAsset(json.data);
        }
      } catch (e) {
        console.error('Lỗi tải dữ liệu tài sản', e);
      } finally {
        setLoading(false);
      }
    }
    fetchAsset();
  }, [model]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md bg-[#eef2f7] rounded-[24px] p-6 sm:p-8 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-white/50 space-y-4 text-center">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-1">
            <span className="flex items-center text-amber-600">
              <ShieldCheck className="w-4 h-4 mr-1.5 text-amber-500" />
              SO GIÁ CHUẨN
            </span>
            <span className="font-mono text-amber-600">Đang đồng bộ...</span>
          </div>

          {/* NEUMORPHIC PROGRESS BAR */}
          <div className="h-4 w-full bg-[#eef2f7] rounded-full shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] p-0.5 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 shadow-[2px_2px_6px_rgba(245,158,11,0.5)] animate-pulse w-3/4 transition-all duration-700" />
          </div>
        </div>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Chưa Có Dữ Liệu Cho Mã Model &quot;{model}&quot;</h2>
        <p className="text-sm text-slate-500 max-w-md">
          Hệ thống cào phân tán đang xếp hàng quét các đơn vị phân phối đối tác.
          Bạn có thể xem trước hồ sơ mẫu của Yanmar EF494T.
        </p>
        <Link
          href="/tai-san-so-sanh/nong-co/EF494T"
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-white font-bold text-sm shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff]"
        >
          Xem Hồ Sơ Yanmar EF494T
        </Link>
      </div>
    );
  }

  return (
    <article className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* BREADCRUMB */}
        <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <Link href="/" className="hover:text-amber-600 transition-colors">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="capitalize">{category}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-amber-600 font-bold">{asset.model_number}</span>
        </nav>

        {/* HEADER SECTION - NEUMORPHIC LIGHT */}
        <header className="bg-[#eef2f7] rounded-[24px] p-5 sm:p-8 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-white/50 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#eef2f7] text-amber-600 shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]">
                <ShieldCheck className="w-4 h-4 mr-1 text-amber-500" />
                PHÂN HỆ THẨM ĐỊNH GIÁ
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#eef2f7] text-teal-700 shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]">
                Tiêu Chuẩn Thẩm Định Giá VN Số 08
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono bg-[#eef2f7] text-slate-600 shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff]">
                <Lock className="w-3 h-3 mr-1 text-amber-500" />
                Khóa băm SHA-256
              </span>
              <span className="text-xs text-slate-400">Khảo sát ngày: {new Date().toLocaleDateString('vi-VN')}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-800 tracking-tight break-words">
              Hồ Sơ So Sánh: {asset.canonical_name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <p>Mã chuẩn hóa: <code className="text-teal-700 font-mono font-bold">{asset.sku_code}</code></p>
              <span>•</span>
              <p>Thương hiệu: <strong className="text-slate-800">{asset.brand_name}</strong></p>
              <span>•</span>
              <p className="text-emerald-700 font-bold">Đã xác minh {asset.evidences.length} pháp nhân</p>
            </div>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="w-full md:w-auto inline-flex items-center justify-center px-5 sm:px-6 py-3.5 rounded-xl text-xs sm:text-sm font-black text-white text-center bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-orange-500 shadow-[4px_4px_12px_rgba(245,158,11,0.4),-4px_-4px_12px_#ffffff] active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all shrink-0"
          >
            <Download className="w-4 h-4 mr-2 shrink-0" />
            <span>Tải Hồ Sơ Kiểm Toán (PDF) - 150.000 đ</span>
          </button>
        </header>

        {/* TARGET ASSET SPECIFICATIONS MATRIX */}
        <section className="bg-[#eef2f7] rounded-[24px] p-5 sm:p-6 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border border-white/50 space-y-4">
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center">
            <FileText className="w-4 h-4 mr-2 text-teal-600 shrink-0" />
            <span>Quy Chuẩn Kỹ Thuật Gốc (Nhà Sản Xuất {asset.brand_name})</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs">
            {Object.entries(asset.technical_specs || {}).map(([key, val]) => (
              <div key={key} className="bg-[#eef2f7] p-3 rounded-xl shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] min-w-0">
                <span className="text-slate-400 uppercase tracking-wider block mb-1 text-[10px]">
                  {key.replace(/_/g, ' ')}
                </span>
                <span className="text-slate-800 font-bold font-mono text-sm break-words">{String(val)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 3 COMPARABLE ASSETS GRID */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
            <h2 className="text-lg font-black text-slate-800 flex items-center">
              <QrCode className="w-5 h-5 mr-2 text-amber-500 shrink-0" />
              <span>{String(asset.evidences.length).padStart(2, '0')} Bằng Chứng Tài Sản So Sánh Thu Thập Độc Lập</span>
            </h2>
            <span className="text-xs text-slate-500">
              Độ tương đồng kỹ thuật: <strong className="text-emerald-700 font-mono">≥ 95%</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {asset.evidences
              .slice((evidencePage - 1) * evidencePageSize, evidencePage * evidencePageSize)
              .map((item: any, idx: number) => (
                <ComparableCard
                  key={item.id}
                  evidence={item}
                  index={(evidencePage - 1) * evidencePageSize + idx + 1}
                />
              ))}
          </div>

          <PaginationBar
            currentPage={evidencePage}
            pageSize={evidencePageSize}
            totalItems={asset.evidences.length}
            pageSizeOptions={[3, 6, 12]}
            onPageChange={setEvidencePage}
            onPageSizeChange={(size) => {
              setEvidencePageSize(size);
              setEvidencePage(1);
            }}
          />
        </section>

        {/* LEGAL COMPLIANCE FOOTNOTE */}
        <div className="bg-[#eef2f7] rounded-2xl p-6 shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] border border-white/50 text-xs text-slate-600 leading-relaxed space-y-2">
          <div className="flex items-center space-x-2 text-teal-700 font-bold uppercase tracking-wider text-[11px]">
            <CheckCircle2 className="w-4 h-4" />
            <span>Căn Cứ Pháp Lý &amp; Kiểm Toán (Audit-Ready Disclaimer)</span>
          </div>
          <p>
            Dữ liệu khảo sát thị trường trên được hệ thống thu thập tự động thông qua giao dịch thực tế từ các đơn vị cung ứng có đăng ký kinh doanh hợp pháp.
            Mỗi tài sản so sánh đều bảo lưu ảnh chụp màn hình toàn trang trên Object Storage WORM, được gắn mã băm bất biến <strong>SHA-256</strong> và tem thời gian <strong>RFC 3161 TSA</strong>.
            Hồ sơ này đáp ứng đầy đủ điều kiện quy định tại <strong>Điều 17 Tiêu chuẩn Thẩm định giá Việt Nam số 08</strong> (Cách tiếp cận từ thị trường), bảo đảm tính khách quan, có thể kiểm chứng độc lập trước cơ quan thanh tra và kiểm toán nhà nước.
          </p>
        </div>

        {/* BOTTOM CTA BAR */}
        <div className="bg-[#eef2f7] rounded-[24px] p-5 sm:p-8 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border-2 border-amber-400/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">
          <div className="min-w-0">
            <h3 className="text-lg font-black text-slate-800 mb-1">
              Bạn Cần Toàn Bộ Hồ Sơ Kiểm Toán Bản Đầy Đủ?
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Mở khóa tức thì qua VietQR (150.000 VNĐ) • Tải ngay file PDF có mã QR đối soát • Tự động gửi hóa đơn điện tử VAT 0%.
            </p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="w-full md:w-auto px-5 sm:px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-wider text-white text-center bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all whitespace-normal sm:whitespace-nowrap shrink-0"
          >
            Quét VietQR Tải Báo Cáo Ngay
          </button>
        </div>
      </div>

      {/* VIETQR PAYMENT MODAL */}
      <VietQRModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        skuCode={asset.sku_code}
        skuName={asset.canonical_name}
      />
    </article>
  );
}
