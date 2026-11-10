'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Search,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
  QrCode,
  Award,
  Layers,
  Store,
  FileCheck2
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const trimmed = query.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      router.push(`/so-gia?url=${encodeURIComponent(trimmed)}`);
    } else {
      router.push(`/so-gia?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="space-y-16 pb-20">
      {/* HERO SECTION - NEUMORPHIC SOFT LIGHT CANVAS */}
      <section className="pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-[#d1d9e6]/50">
        <div className="max-w-6xl mx-auto text-center space-y-7">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold text-amber-700 bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff]">
            <Sparkles className="w-4 h-4 mr-1.5 text-amber-500" />
            HỆ SINH THÁI SO GIÁ • KIẾN TRÚC MODULE TOÀN DIỆN
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-800 tracking-tight leading-tight">
            NỀN TẢNG SO GIÁ THÔNG MINH <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600">
              ĐỒNG BỘ 5 - 7 NGUỒN HÀNG HÓA
            </span>
          </h1>

          <p className="max-w-3xl mx-auto text-sm sm:text-base text-slate-500 leading-relaxed">
            Hệ thống tự động quét và đối chiếu giá bán từ <strong>Tổng Kho Sỉ Cấp 1</strong>, Nhà phân phối độc quyền,
            Mall chính hãng cho tới các sàn thương mại điện tử. Giúp bóc tách hiện tượng nâng giá ảo và trích xuất hồ sơ tài sản so sánh có dấu vết kiểm toán độc lập.
          </p>

          {/* UNIFIED SEARCH BOX - NEUMORPHIC INSET WELL */}
          <div className="max-w-3xl mx-auto pt-2">
            <div className="bg-[#eef2f7] rounded-[24px] p-3 sm:p-4 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-white/50">
              <form onSubmit={handleSearch} className="relative flex items-center">
                <div className="absolute left-4 text-slate-400">
                  <Search className="w-5 h-5 text-amber-500" />
                </div>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Nhập tên sản phẩm (ví dụ: Máy hút bụi 120W, Nồi chiên 6.5L) hoặc dán đường link..."
                  className="w-full pl-12 pr-36 py-4 rounded-xl bg-[#eef2f7] text-slate-800 placeholder-slate-400 text-sm focus:outline-none shadow-[inset_4px_4px_8px_#d1d9e6,inset_-4px_-4px_8px_#ffffff] transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-2 px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.25)] transition-all flex items-center"
                >
                  So Giá <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </form>
            </div>

            {/* Quick Suggestions */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[11px]">Tra cứu nhanh:</span>
              <Link
                href="/so-gia?q=Máy hút bụi mini cầm tay 120W"
                className="px-3 py-1 rounded-lg bg-[#eef2f7] text-slate-700 hover:text-amber-600 font-semibold text-[11px] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] transition-all"
              >
                Máy hút bụi 120W
              </Link>
              <Link
                href="/so-gia?q=Nồi chiên không dầu điện tử 6.5L"
                className="px-3 py-1 rounded-lg bg-[#eef2f7] text-slate-700 hover:text-amber-600 font-semibold text-[11px] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] transition-all"
              >
                Nồi chiên 6.5L
              </Link>
              <Link
                href="/tai-san-so-sanh/nong-co/EF494T"
                className="px-3 py-1 rounded-lg bg-[#eef2f7] text-teal-700 hover:text-teal-800 font-semibold text-[11px] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] transition-all"
              >
                Máy kéo Yanmar EF494T (B2B)
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* DUAL PILLARS ARCHITECTURE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block mb-1">
            KIẾN TRÚC HAI PHÂN HỆ ĐỘC LẬP
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800">
            Giải Pháp Toàn Diện Cho Người Tiêu Dùng &amp; Thẩm Định Viên
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* PILLAR 1: SO GIA THONG MINH */}
          <div className="bg-[#eef2f7] rounded-[28px] p-8 shadow-[8px_8px_20px_#d1d9e6,-8px_-8px_20px_#ffffff] border border-white/60 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#eef2f7] shadow-[4px_4px_9px_#d1d9e6,-4px_-4px_9px_#ffffff] flex items-center justify-center text-amber-500 font-bold">
                  <Search className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-600 block">
                    Phân Hệ Hàng Hóa &amp; Người Dùng
                  </span>
                  <h3 className="text-xl font-black text-slate-800">
                    So Giá Thông Minh &amp; Bóc Tách Giá Ảo
                  </h3>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Đồng bộ tự động 5 đến 7 nguồn hàng hóa: Kho sỉ cấp 1, Nhà phân phối độc quyền, Mall chính hãng và gian hàng bán lẻ.
                Hiển thị từng dòng sinh động kèm âm thanh thông báo "tính ting", bảo vệ Top 3 nguồn sỉ rẻ nhất cho thành viên.
              </p>

              <ul className="text-xs space-y-2.5 text-slate-600 font-medium">
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                  Đồng bộ đồng thời 5 đến 7 nguồn cung ứng phân cấp.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                  Biểu đồ lịch sử giá 90 ngày phát hiện chiêu trò nâng giá trước sale.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                  Âm thanh "tính ting" thông báo khi mỗi dòng sản phẩm xuất hiện.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                  Mở khóa độc quyền Top 3 nguồn hàng sỉ khi đăng nhập.
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#d1d9e6]/50">
              <Link
                href="/so-gia"
                className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all"
              >
                Mở Phân Hệ So Giá Ngay <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>

          {/* PILLAR 2: THAM DINH GIA B2B */}
          <div className="bg-[#eef2f7] rounded-[28px] p-8 shadow-[8px_8px_20px_#d1d9e6,-8px_-8px_20px_#ffffff] border border-white/60 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#eef2f7] shadow-[4px_4px_9px_#d1d9e6,-4px_-4px_9px_#ffffff] flex items-center justify-center text-teal-600 font-bold">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-600 block">
                    Phân Hệ Doanh Nghiệp &amp; Ngân Hàng
                  </span>
                  <h3 className="text-xl font-black text-slate-800">
                    Dữ Liệu Thẩm Định Giá Chuẩn Tiêu Chuẩn 08
                  </h3>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Tạo lập bộ hồ sơ tài sản so sánh có dấu vết kiểm toán hoàn chỉnh đáp ứng Tiêu chuẩn Thẩm định giá Việt Nam số 08.
                Mỗi tài sản so sánh đều bảo lưu ảnh chụp màn hình gốc, tem thời gian TSA và mã băm SHA-256 bất biến.
              </p>

              <ul className="text-xs space-y-2.5 text-slate-600 font-medium">
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-teal-600 shrink-0" />
                  Đầy đủ tối thiểu 03 tài sản so sánh từ các pháp nhân uy tín.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-teal-600 shrink-0" />
                  Mã băm mật mã SHA-256 chống chỉnh sửa trên WORM Storage.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-teal-600 shrink-0" />
                  Thanh toán 150.000 VNĐ qua VietQR SePAY tự động mở khóa tức thì.
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-teal-600 shrink-0" />
                  Tự động phát hành Hóa đơn điện tử VAT (thuế suất GTGT 0%).
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#d1d9e6]/50">
              <Link
                href="/tai-san-so-sanh/nong-co/EF494T"
                className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-700 bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] hover:text-amber-600 active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
              >
                Xem Hồ Sơ Mẫu Yanmar EF494T <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST & COMPLIANCE METRICS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#eef2f7] rounded-[28px] p-8 shadow-[8px_8px_20px_#d1d9e6,-8px_-8px_20px_#ffffff] border border-white/60">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center sm:text-left">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-amber-500 mb-3">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">5 - 7 Nguồn Đồng Bộ</h4>
              <p className="text-xs text-slate-500">
                Đối chiếu từ Kho sỉ, Mall cho tới các gian hàng bán lẻ toàn quốc.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-teal-600 mb-3">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Chuẩn Tiêu Chuẩn 08</h4>
              <p className="text-xs text-slate-500">
                Thỏa mãn điều kiện chứng lý so sánh giá phục vụ kiểm toán và thẩm định.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-emerald-600 mb-3">
                <QrCode className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">VietQR Tự Động &lt; 2s</h4>
              <p className="text-xs text-slate-500">
                Xử lý webhook thanh toán tức thời, tự động xuất file và hóa đơn điện tử.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-blue-600 mb-3">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Mã Ngành 6311 - Thuế 0%</h4>
              <p className="text-xs text-slate-500">
                Dịch vụ cổng dữ liệu và phần mềm hưởng chính sách thuế suất ưu đãi 0%.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
