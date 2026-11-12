'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShieldCheck,
  Bookmark,
  ArrowRight,
  Sparkles,
  Building2,
  Car,
  Bike,
  Wrench,
  Smartphone,
  ShoppingBag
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

  const quickCategories = [
    { name: 'Bất Động Sản', query: 'Căn hộ chung cư Vinhomes Grand Park 68m2', icon: Building2 },
    { name: 'Xe Ô Tô', query: 'Toyota Corolla Cross 1.8V 2023', icon: Car },
    { name: 'Xe Máy', query: 'Xe máy Honda SH 160i ABS 2024', icon: Bike },
    { name: 'Máy Móc Cơ Giới', query: 'Máy kéo Yanmar EF494T', icon: Wrench },
    { name: 'Công Nghệ', query: 'Tai nghe Bluetooth ANC', icon: Smartphone },
    { name: 'Tiêu Dùng', query: 'Máy hút bụi mini cầm tay 120W', icon: ShoppingBag }
  ];

  return (
    <div className="space-y-12 pb-16">
      {/* HERO SECTION - REFINED NEUMORPHIC SOFT LIGHT CANVAS */}
      <section className="pt-8 sm:pt-14 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold text-amber-700 bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff]">
            <Sparkles className="w-4 h-4 mr-1.5 text-amber-500" />
            BẢO CHỨNG ĐẠO ĐỨC THÔNG TIN • ZERO-HALLUCINATION
          </div>

          <div className="space-y-2">
            <h1
              className="text-4xl sm:text-6xl font-black tracking-tight"
              style={{
                color: '#0f172a',
                textShadow:
                  '0 1px 0 #cbd5e1, 0 2px 0 #94a3b8, 0 3px 2px rgba(15, 23, 42, 0.15), 0 0 10px rgba(245, 158, 11, 0.2)'
              }}
            >
              SO <span className="text-amber-500" style={{ textShadow: '0 1px 0 #d97706, 0 2px 0 #b45309, 0 3px 2px rgba(180, 83, 9, 0.3)' }}>GIÁ</span>
            </h1>

            <p className="text-xs sm:text-sm font-mono font-black tracking-[0.3em] text-amber-600/90 uppercase">
              SO GIÁ CHUẨN
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            Hạ tầng bóc tách dữ liệu giá trị từ các nguồn uy tín toàn quốc.
            Không tự suy diễn, bảo chứng chứng lý số SHA-256 cho người mua và chuyên gia thẩm định.
          </p>

          {/* UNIFIED SEARCH BOX */}
          <div className="max-w-2xl mx-auto pt-2">
            <div className="bg-[#eef2f7] rounded-[24px] p-2.5 sm:p-3.5 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-white/50">
              <form onSubmit={handleSearch} className="relative flex items-center">
                <div className="absolute left-4 text-slate-400">
                  <Search className="w-5 h-5 text-amber-500" />
                </div>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Nhập tên sản phẩm hoặc dán link khảo sát..."
                  className="w-full pl-12 pr-32 py-3.5 rounded-xl bg-[#eef2f7] text-slate-800 placeholder-slate-400 text-xs sm:text-sm font-medium focus:outline-none shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff]"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.25)] transition-all flex items-center"
                >
                  So Giá <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </form>
            </div>

            {/* QUICK SELECTION PILLS */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              {quickCategories.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      setQuery(item.query);
                      router.push(`/so-gia?q=${encodeURIComponent(item.query)}`);
                    }}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#eef2f7] text-slate-600 hover:text-amber-600 font-bold text-[11px] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] transition-all"
                  >
                    <Icon className="w-3.5 h-3.5 text-amber-500" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3 CORE PILLARS SECTION - GỌN NHẸ & THÔNG THOÁNG */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* PILLAR 1: TÌM KIẾM NGUỒN */}
          <div className="bg-[#eef2f7] rounded-[24px] p-6 sm:p-7 shadow-[6px_6px_16px_#d1d9e6,-6px_-6px_16px_#ffffff] border border-white/60 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] flex items-center justify-center text-amber-500">
                <Search className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 block">
                NGHIỆP VỤ 1
              </span>
              <h2 className="text-lg font-black text-slate-800">
                Tìm Kiếm Nguồn
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Đồng bộ 5 - 7 nguồn cung ứng thực tế từ tổng kho sỉ, đại lý ủy quyền và sàn uy tín. Bóc tách bẫy giá ảo và cấp mã băm SHA-256.
              </p>
            </div>

            <Link
              href="/so-gia"
              className="w-full inline-flex items-center justify-center py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_7px_rgba(245,158,11,0.4),-3px_-3px_7px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all"
            >
              Mở Tìm Kiếm Nguồn <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </div>

          {/* PILLAR 2: PHÂN HỆ NGƯỜI DÙNG */}
          <div className="bg-[#eef2f7] rounded-[24px] p-6 sm:p-7 shadow-[6px_6px_16px_#d1d9e6,-6px_-6px_16px_#ffffff] border border-white/60 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] flex items-center justify-center text-amber-600">
                <Bookmark className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 block">
                NGHIỆP VỤ 2
              </span>
              <h2 className="text-lg font-black text-slate-800">
                Phân Hệ Người Dùng
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Quản lý danh mục nguồn tin cậy đã lưu, cảnh báo giảm giá tự động, đăng ký/đăng nhập nhanh gọn qua mã OTP Gmail 6 số.
              </p>
            </div>

            <Link
              href="/saved-sources"
              className="w-full inline-flex items-center justify-center py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-700 bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] hover:text-amber-600 active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
            >
              Xem Nguồn Đã Lưu <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </div>

          {/* PILLAR 3: PHÂN HỆ THẨM ĐỊNH GIÁ */}
          <div className="bg-[#eef2f7] rounded-[24px] p-6 sm:p-7 shadow-[6px_6px_16px_#d1d9e6,-6px_-6px_16px_#ffffff] border border-white/60 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] flex items-center justify-center text-teal-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-600 block">
                NGHIỆP VỤ 3
              </span>
              <h2 className="text-lg font-black text-slate-800">
                Phân Hệ Thẩm Định Giá
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tạo lập bộ hồ sơ tài sản so sánh chuẩn Tiêu chuẩn Thẩm định giá Việt Nam số 08. Bảo lưu ảnh gốc WORM và tích hợp VietQR tự động.
              </p>
            </div>

            <Link
              href="/tai-san-so-sanh/nong-co/EF494T"
              className="w-full inline-flex items-center justify-center py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-700 bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] hover:text-amber-600 active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
            >
              Hồ Sơ Thẩm Định B2B <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
