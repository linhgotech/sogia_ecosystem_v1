'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ShieldCheck, Download, CheckCircle2, ChevronRight, FileText, QrCode, Lock } from 'lucide-react';
import { ComparableCard } from '@/components/b2b/ComparableCard';
import { VietQRModal } from '@/components/common/VietQRModal';

export default function AssetDetailPage() {
  const params = useParams();
  const category = params?.category as string;
  const model = params?.model as string;

  const [asset, setAsset] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    async function fetchAsset() {
      try {
        setLoading(true);
        const res = await fetch(`/api/v1/valuation/assets/${encodeURIComponent(model || 'EF494T')}`);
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
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-400 font-mono">Đang truy xuất dữ liệu tài sản so sánh & mã băm SHA-256...</p>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
        <h2 className="text-2xl font-bold text-white">Chưa Có Dữ Liệu Cho Mã Model &quot;{model}&quot;</h2>
        <p className="text-sm text-slate-400 max-w-md">
          Hệ thống cào phân tán đang xếp hàng quét 24 sàn và nhà phân phối đối tác.
          Bạn có thể xem trước hồ sơ mẫu của Yanmar EF494T.
        </p>
        <Link
          href="/tai-san-so-sanh/nong-co/EF494T"
          className="px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm transition-colors"
        >
          Xem Hồ Sơ Yanmar EF494T
        </Link>
      </div>
    );
  }

  // Schema Markup JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://valdex.vn/#software',
        'name': 'ValDex Valuation Intelligence Platform',
        'applicationCategory': 'BusinessApplication',
        'operatingSystem': 'Web',
        'offers': {
          '@type': 'Offer',
          'price': '150000',
          'priceCurrency': 'VND'
        }
      },
      {
        '@type': 'Product',
        '@id': `https://valdex.vn/tai-san-so-sanh/${category}/${model}#product`,
        'name': asset.canonical_name,
        'model': asset.model_number,
        'category': asset.category_id,
        'offers': {
          '@type': 'AggregateOffer',
          'priceCurrency': 'VND',
          'lowPrice': asset.evidences[asset.evidences.length - 1]?.net_estimated_price || '405000000',
          'highPrice': asset.evidences[0]?.net_estimated_price || '425000000',
          'offerCount': String(asset.evidences.length)
        }
      },
      {
        '@type': 'FAQPage',
        '@id': `https://valdex.vn/tai-san-so-sanh/${category}/${model}#faq`,
        'mainEntity': [
          {
            '@type': 'Question',
            'name': 'Hồ sơ tài sản so sánh tại ValDex có đủ điều kiện kiểm toán không?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Có. Mỗi tài sản so sánh đều lưu trữ ảnh chụp màn hình toàn vẹn, có dấu thời gian RFC 3161 và mã băm SHA-256 đối soát theo Tiêu chuẩn Thẩm định giá Việt Nam số 08.'
            }
          }
        ]
      }
    ]
  };

  return (
    <article className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto space-y-8">
        {/* BREADCRUMB */}
        <nav className="flex items-center space-x-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-white transition-colors">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="capitalize">{category}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-teal-400 font-semibold">{asset.model_number}</span>
        </nav>

        {/* HEADER SECTION */}
        <header className="border-b border-slate-800 pb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-950 text-teal-300 border border-teal-800 shadow-sm">
                <ShieldCheck className="w-4 h-4 mr-1 text-teal-400" />
                Đạt Chuẩn Tiêu Chuẩn Thẩm Định Giá VN Số 08
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono bg-slate-800 text-slate-300 border border-slate-700">
                <Lock className="w-3 h-3 mr-1 text-amber-400" />
                Khóa băm SHA-256
              </span>
              <span className="text-xs text-slate-400">Khảo sát ngày: {new Date().toLocaleDateString('vi-VN')}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Hồ Sơ So Sánh: {asset.canonical_name}
            </h1>

            <div className="flex items-center space-x-4 text-xs text-slate-400">
              <p>Mã chuẩn hóa: <code className="text-teal-300 font-mono font-bold">{asset.sku_code}</code></p>
              <span>•</span>
              <p>Thương hiệu: <strong className="text-white">{asset.brand_name}</strong></p>
              <span>•</span>
              <p className="text-emerald-400 font-semibold">Đã xác minh {asset.evidences.length} pháp nhân</p>
            </div>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center px-6 py-4 rounded-xl text-sm font-black text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shadow-xl shadow-amber-500/10 hover:scale-105 active:scale-95"
          >
            <Download className="w-4 h-4 mr-2" />
            Tải Bộ Hồ Sơ Kiểm Toán (PDF) - 150.000 đ
          </button>
        </header>

        {/* TARGET ASSET SPECIFICATIONS MATRIX */}
        <section className="bg-slate-800/60 rounded-2xl border border-slate-700/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center">
            <FileText className="w-4 h-4 mr-2 text-teal-400" />
            Quy Chuẩn Kỹ Thuật Gốc (Nhà Sản Xuất {asset.brand_name})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            {Object.entries(asset.technical_specs || {}).map(([key, val]) => (
              <div key={key} className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 uppercase tracking-wider block mb-1 text-[10px]">
                  {key.replace(/_/g, ' ')}
                </span>
                <span className="text-white font-bold font-mono text-sm">{String(val)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 3 COMPARABLE ASSETS GRID */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-extrabold text-white flex items-center">
              <QrCode className="w-5 h-5 mr-2 text-amber-400" />
              03 Bằng Chứng Tài Sản So Sánh Thu Thập Độc Lập
            </h2>
            <span className="text-xs text-slate-400">
              Độ tương đồng kỹ thuật: <strong className="text-emerald-400 font-mono">≥ 95%</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {asset.evidences.map((item: any, idx: number) => (
              <ComparableCard key={item.id} evidence={item} index={idx + 1} />
            ))}
          </div>
        </section>

        {/* LEGAL COMPLIANCE FOOTNOTE */}
        <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 text-xs text-slate-400 leading-relaxed space-y-2">
          <div className="flex items-center space-x-2 text-teal-400 font-bold uppercase tracking-wider text-[11px]">
            <CheckCircle2 className="w-4 h-4" />
            <span>Căn Cứ Pháp Lý &amp; Kiểm Toán (Audit-Ready Disclaimer)</span>
          </div>
          <p>
            Dữ liệu khảo sát thị trường trên được ValDex thu thập tự động thông qua giao dịch thực tế từ các đơn vị cung ứng có đăng ký kinh doanh hợp pháp.
            Mỗi tài sản so sánh đều bảo lưu ảnh chụp màn hình toàn trang trên Object Storage WORM, được gắn mã băm bất biến <strong>SHA-256</strong> và tem thời gian <strong>RFC 3161 TSA</strong>.
            Hồ sơ này đáp ứng đầy đủ điều kiện quy định tại <strong>Điều 17 Tiêu chuẩn Thẩm định giá Việt Nam số 08</strong> (Cách tiếp cận từ thị trường), bảo đảm tính khách quan, có thể kiểm chứng độc lập trước cơ quan thanh tra và kiểm toán nhà nước.
          </p>
        </div>

        {/* BOTTOM CTA BAR */}
        <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-slate-950 rounded-2xl border border-teal-800/80 p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">
              Bạn Cần Toàn Bộ Hồ Sơ Kiểm Toán Bản Đầy Đủ?
            </h3>
            <p className="text-xs text-slate-400">
              Mở khóa tức thì qua VietQR (150.000 VNĐ) • Tải ngay file PDF có mã QR đối soát • Tự động gửi hóa đơn điện tử VAT 0%.
            </p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="px-6 py-3.5 rounded-xl text-sm font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-all shadow-lg hover:scale-105 whitespace-nowrap"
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
