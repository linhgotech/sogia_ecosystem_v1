'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  ShoppingBag,
  Scale,
  Search,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
  QrCode,
  TrendingDown,
  Award
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const trimmed = query.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      router.push(`/soi-gia?url=${encodeURIComponent(trimmed)}`);
    } else {
      router.push(`/tai-san-so-sanh/nong-co/${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <div className="max-w-6xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-teal-950/80 text-teal-300 border border-teal-800 shadow-inner">
            <Sparkles className="w-4 h-4 mr-1.5 text-amber-300" />
            Hội Đồng 10 Chuyên Gia AI Agent • Khởi Động Vận Hành Hệ Sinh Thái
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
            HẠ TẦNG ĐIỀU PHỐI Ý ĐỊNH TIÊU DÙNG <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-300 via-amber-400 to-teal-400">
              & THẨM ĐỊNH GIÁ ĐỘC LẬP TỰ HÀNH
            </span>
          </h1>

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed">
            Mô hình 2 Trụ cột: <strong>SoiDeal (B2C)</strong> đào ao hút traffic, bóc trần giá ảo sàn TMĐT và điều hướng Affiliate; 
            <strong> ValDex (B2B)</strong> trích xuất bộ hồ sơ chứng lý tài sản so sánh có mã băm SHA-256 chuẩn Tiêu chuẩn Thẩm định giá VN số 08 bán qua VietQR tự động.
          </p>

          {/* UNIFIED SEARCH BOX */}
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSearch} className="relative flex items-center shadow-2xl">
              <div className="absolute left-4 text-slate-400">
                <Search className="w-5 h-5 text-teal-400" />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nhập mã Model (ví dụ: EF494T, L5018, PC200-8) hoặc dán link Shopee, TikTok Shop..."
                className="w-full pl-12 pr-36 py-4 rounded-2xl bg-slate-800/90 border-2 border-slate-700 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition-colors"
              />
              <button
                type="submit"
                className="absolute right-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-sm shadow-md transition-all flex items-center"
              >
                Tra Cứu <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </form>

            {/* Quick Suggestions */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
              <span>Gợi ý tra cứu nhanh B2B:</span>
              <Link
                href="/tai-san-so-sanh/nong-co/EF494T"
                className="px-2.5 py-1 rounded-md bg-slate-800 text-teal-300 hover:bg-slate-700 transition-colors font-mono"
              >
                Yanmar EF494T
              </Link>
              <Link
                href="/tai-san-so-sanh/nong-co/L5018"
                className="px-2.5 py-1 rounded-md bg-slate-800 text-teal-300 hover:bg-slate-700 transition-colors font-mono"
              >
                Kubota L5018
              </Link>
              <Link
                href="/soi-gia"
                className="px-2.5 py-1 rounded-md bg-slate-800 text-amber-300 hover:bg-slate-700 transition-colors"
              >
                Check Giá Ảo Shopee
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* DUAL-ENGINE PILLARS EXPLANATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-xs font-bold text-teal-400 uppercase tracking-widest mb-2">
            KIẾN TRÚC VẬN HÀNH DÒNG TIỀN ĐỘC LẬP
          </h2>
          <p className="text-3xl font-extrabold text-white">Mô Hình Hai Trụ Cột (Dual-Engine)</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* PILLAR 1: B2C SOIDEAL */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl border border-slate-700 p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Phân Hệ Tiêu Dùng (B2C)
                  </span>
                  <h3 className="text-2xl font-bold text-white">SoiDeal - Đánh Chặn Ý Định Mua Sắm</h3>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                Đào ao gom hàng triệu lượt tìm kiếm người tiêu dùng mỗi ngày bằng công cụ bóc trần giá ảo 90 ngày,
                lọc đánh giá seeding rác. Khi người dùng phát hiện giá đắt, hệ thống ngay lập tức gợi ý gian hàng chính ngạch giá xuất xưởng tốt hơn qua Deeplink Affiliate nhận hoa hồng tự động.
              </p>

              <ul className="text-xs space-y-3 text-slate-300">
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-amber-400" />
                  Biểu đồ biến động giá 90 ngày chuẩn xác từng giờ.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-amber-400" />
                  Thuật toán bóc tách chiêu trò nâng giá trước khi giảm giá ảo.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-amber-400" />
                  Deeplink thông minh chuyển đổi sang Shopee, TikTok Shop, Lazada.
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-700/80">
              <Link
                href="/soi-gia"
                className="w-full inline-flex items-center justify-center px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-sm transition-colors border border-amber-500/30"
              >
                Mở Phân Hệ B2C SoiDeal <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>

          {/* PILLAR 2: B2B VALDEX */}
          <div className="bg-gradient-to-br from-slate-900 to-teal-950/40 rounded-3xl border border-teal-800/80 p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-400 border border-teal-500/30 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                    Phân Hệ Doanh Nghiệp (B2B)
                  </span>
                  <h3 className="text-2xl font-bold text-white">ValDex - Dữ Liệu Chuẩn Kiểm Toán Số 08</h3>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                Biến dữ liệu khảo sát thị trường thành bộ hồ sơ tài sản so sánh có dấu vết kiểm toán hoàn chỉnh
                đáp ứng Tiêu chuẩn Thẩm định giá Việt Nam số 08. Mỗi tài sản so sánh đều bảo lưu ảnh chụp màn hình gốc,
                dấu thời gian RFC 3161 và mã băm SHA-256 bất biến trên WORM Object Storage.
              </p>

              <ul className="text-xs space-y-3 text-slate-300">
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-teal-400" />
                  Đầy đủ tối thiểu 03 tài sản so sánh từ các pháp nhân phân phối.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-teal-400" />
                  Mã băm mật mã SHA-256 và tem thời gian TSA chứng minh tính nguyên bản.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-teal-400" />
                  Mở khóa 150.000 VNĐ qua VietQR tự động & Hóa đơn điện tử VAT (thuế suất 0%).
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-teal-800/80">
              <Link
                href="/tai-san-so-sanh/nong-co/EF494T"
                className="w-full inline-flex items-center justify-center px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors shadow-lg"
              >
                Xem Hồ Sơ Mẫu Yanmar EF494T <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* COMPLIANCE & TRUST SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-950 rounded-3xl border border-slate-800 p-8 sm:p-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center sm:text-left">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-teal-900/40 text-teal-400 flex items-center justify-center mb-4">
                <Scale className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white">Chuẩn Tiêu Chuẩn 08</h4>
              <p className="text-xs text-slate-400">
                Cung cấp tối thiểu 3 tài sản so sánh thỏa mãn điều kiện Điều 17 Tiêu chuẩn Thẩm định giá VN số 08.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-900/40 text-amber-400 flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white">Toàn Vẹn SHA-256</h4>
              <p className="text-xs text-slate-400">
                Lưu trữ WORM Object Storage, tem dấu thời gian RFC 3161 TSA chống can thiệp hoặc giả mạo.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-900/40 text-emerald-400 flex items-center justify-center mb-4">
                <QrCode className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white">VietQR Tự Động &lt; 2s</h4>
              <p className="text-xs text-slate-400">
                Tích hợp Webhook SePAY nhận diện biến động số dư, tự động phát hành báo cáo và hóa đơn VAT.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-900/40 text-blue-400 flex items-center justify-center mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white">Mã Ngành 6311 - Thuế 0%</h4>
              <p className="text-xs text-slate-400">
                Cung cấp hạ tầng xử lý dữ liệu và cổng thông tin, tuân thủ 100% chế độ kế toán và hóa đơn điện tử.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
