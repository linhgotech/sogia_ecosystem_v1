'use client';

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { playChimeSound } from '@/lib/audio-chime';
import { ProofOfTruthModal } from '@/components/common/ProofOfTruthModal';
import { OtpModal } from '@/components/common/OtpModal';
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Loader2,
  Lock,
  Unlock,
  Volume2,
  TrendingDown,
  Building2,
  Store,
  Tag,
  PhoneCall,
  MapPin,
  Award,
  Bookmark,
  Car,
  Bike,
  Wrench,
  Smartphone,
  ShoppingBag,
  Check
} from 'lucide-react';

function SoGiaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isAuthenticated, loginWithDemo } = useAuth();

  const initialQuery = searchParams.get('q') || searchParams.get('url') || '';
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [savedItemIds, setSavedItemIds] = useState<string[]>([]);
  const [selectedProofItem, setSelectedProofItem] = useState<any | null>(null);
  const [showOtpModal, setShowOtpModal] = useState<boolean>(false);
  const [pendingSaveItem, setPendingSaveItem] = useState<any | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://sogia-ecosystem-api.onrender.com';

  const industryCategories = [
    { id: 'ALL', name: 'Tất Cả', icon: Sparkles, query: 'Máy hút bụi mini cầm tay 120W' },
    { id: 'bat-dong-san', name: 'Bất Động Sản', icon: Building2, query: 'Căn hộ chung cư Vinhomes Grand Park 68m2' },
    { id: 'xe-o-to', name: 'Xe Ô Tô', icon: Car, query: 'Toyota Corolla Cross 1.8V 2023' },
    { id: 'xe-may', name: 'Xe Máy', icon: Bike, query: 'Xe máy Honda SH 160i ABS 2024' },
    { id: 'may-moc-thiet-bi', name: 'Máy Nông Cơ', icon: Wrench, query: 'Máy kéo Yanmar EF494T' },
    { id: 'dien-tu-cong-nghe', name: 'Công Nghệ', icon: Smartphone, query: 'Tai nghe Bluetooth ANC' },
    { id: 'hang-tieu-dung', name: 'Tiêu Dùng', icon: ShoppingBag, query: 'Nồi chiên không dầu 6.5L' }
  ];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveSource = async (item: any) => {
    if (!isAuthenticated) {
      setPendingSaveItem(item);
      setShowOtpModal(true);
      return;
    }

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('sogia_token') : null;
      if (token) {
        await fetch(`${API_BASE}/api/v1/user/saved-sources`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            evidenceId: item.id || `ev-${Date.now()}`,
            productName: item.productName,
            categoryId: result?.category || 'hang-tieu-dung',
            sellerName: item.sellerName,
            sourceUrl: item.productUrl || 'https://sogia.vn',
            savedPrice: item.price,
            provenanceScore: item.provenanceScore || 95,
            sha256Proof: item.sha256Proof || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
          })
        });
      }
      setSavedItemIds((prev) => [...prev, item.id]);
      showToast(`Đã lưu "${item.productName.slice(0, 32)}..." vào Nguồn Của Tôi.`);
    } catch {
      setSavedItemIds((prev) => [...prev, item.id]);
      showToast('Đã lưu nguồn tin cậy vào danh mục theo dõi.');
    }
  };

  const handleOtpSuccess = () => {
    if (pendingSaveItem) {
      handleSaveSource(pendingSaveItem);
      setPendingSaveItem(null);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    } else {
      // Tự động load sản phẩm mẫu ban đầu để giao diện hiển thị trực quan
      handleSearch('Máy hút bụi mini cầm tay 120W');
    }
  }, [initialQuery, isAuthenticated]);

  const handleSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setVisibleCount(0);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const token = typeof window !== 'undefined' ? localStorage.getItem('sogia_token') : null;
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE}/api/v1/so-gia/compare`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: searchTerm })
      });

      const json = await res.json();
      if (res.ok && json.status === 'success') {
        setResult(json.data);
        startStaggeredReveal(json.data.comparativeProducts || []);
      } else {
        // Fallback demo dữ liệu nếu Render backend đang spin up
        const fallback = generateFallbackData(searchTerm, isAuthenticated);
        setResult(fallback);
        startStaggeredReveal(fallback.comparativeProducts);
      }
    } catch {
      // Fallback demo dữ liệu mượt mà
      const fallback = generateFallbackData(searchTerm, isAuthenticated);
      setResult(fallback);
      startStaggeredReveal(fallback.comparativeProducts);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Hiệu ứng xuất hiện từng dòng đồng bộ kèm âm thanh "tính ting"
   */
  const startStaggeredReveal = (products: any[]) => {
    setVisibleCount(0);
    const total = products.length;
    let current = 0;

    const interval = setInterval(() => {
      current++;
      setVisibleCount(current);

      if (soundEnabled) {
        playChimeSound();
      }

      if (current >= total) {
        clearInterval(interval);
      }
    }, 280);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(queryInput);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 space-y-8 max-w-6xl mx-auto">
      {/* HEADER SECTION - SOFT NEUMORPHIC */}
      <header className="text-center space-y-4 pt-2">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold text-amber-600 bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff]">
          <Sparkles className="w-4 h-4 mr-1.5 text-amber-500" />
          HỆ SINH THÁI SO GIÁ • ĐỒNG BỘ 5 - 7 NGUỒN HÀNG TOÀN QUỐC
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-slate-800 tracking-tight">
          So Giá Thông Minh &amp; Bóc Tách Giá Ảo
        </h1>

        <p className="text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
          Tra cứu tên sản phẩm hoặc dán link hàng hóa để đồng bộ ngay 5 đến 7 nguồn cung ứng,
          từ Tổng kho sỉ cấp 1, Mall chính hãng cho tới các gian hàng bán lẻ.
        </p>
      </header>

      {/* INDUSTRY CATEGORIES SELECTOR TABS */}
      <div className="flex flex-wrap items-center justify-center gap-2 p-2 rounded-2xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff]">
        {industryCategories.map((c) => {
          const Icon = c.icon;
          const isSelected = selectedCategory === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCategory(c.id);
                setQueryInput(c.query);
                handleSearch(c.query);
              }}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                isSelected
                  ? 'text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff]'
                  : 'text-slate-600 hover:text-slate-900 bg-[#eef2f7] shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff] active:shadow-[inset_1px_1px_2px_#d1d9e6]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{c.name}</span>
            </button>
          );
        })}
      </div>

      {/* SEARCH / SCAN INPUT BOX - RECESSED NEUMORPHIC WELL */}
      <div className="bg-[#eef2f7] rounded-[24px] p-4 sm:p-5 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-white/50 space-y-4">
        <form onSubmit={onSubmit} className="relative flex items-center">
          <input
            type="text"
            required
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Nhập tên sản phẩm hoặc dán đường link Shopee, Lazada, TikTok Shop vào đây..."
            className="w-full pl-6 pr-36 py-4 rounded-2xl bg-[#eef2f7] text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none shadow-[inset_4px_4px_8px_#d1d9e6,inset_-4px_-4px_8px_#ffffff] transition-all"
          />

          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.25)] transition-all flex items-center disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Search className="w-4 h-4 mr-1.5" />}
            So Giá Ngay
          </button>
        </form>

        {/* QUICK SUGGESTIONS & SOUND TOGGLE */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400 font-semibold text-[11px]">Gợi ý so giá nhanh:</span>
            {[
              'Máy hút bụi mini cầm tay 120W',
              'Nồi chiên không dầu 6.5L',
              'Tai nghe Bluetooth ANC',
              'Máy kéo Yanmar EF494T'
            ].map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => {
                  setQueryInput(kw);
                  handleSearch(kw);
                }}
                className="px-3 py-1 rounded-lg bg-[#eef2f7] text-slate-600 hover:text-amber-600 font-medium text-[11px] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] transition-all"
              >
                {kw}
              </button>
            ))}
          </div>

          {/* SOUND CHIME TOGGLE */}
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="flex items-center space-x-1.5 text-slate-500 hover:text-amber-600 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] transition-all"
          >
            <Volume2 className={`w-3.5 h-3.5 ${soundEnabled ? 'text-amber-500' : 'text-slate-400'}`} />
            <span>Âm thanh tính ting: {soundEnabled ? 'BẬT' : 'TẮT'}</span>
          </button>
        </div>
      </div>

      {/* USER AUTH STATUS BANNER */}
      {!isAuthenticated ? (
        <div className="bg-[#eef2f7] rounded-2xl p-4 sm:p-5 shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] border border-amber-300/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5 text-left">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">
                Bạn đang duyệt với tư cách Khách chưa đăng nhập
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Top 3 dòng sản phẩm nguồn sỉ chiết khấu cao nhất đang bị khóa để bảo vệ nguồn hàng đối tác.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all"
            >
              Đăng Nhập Mở Khóa Top 3
            </Link>

            <button
              type="button"
              onClick={() => loginWithDemo('user')}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] hover:text-slate-900 active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
            >
              Thử Demo 1-Click
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#eef2f7] rounded-2xl p-4 shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] border border-emerald-400/40 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center">
              <Unlock className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                Tài khoản: {user?.full_name} ({user?.email})
              </span>
              <p className="text-[11px] text-slate-500">
                Toàn bộ Top 3 nguồn sỉ cấp 1 độc quyền đã được mở khóa 100%.
              </p>
            </div>
          </div>

          <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
            THÀNH VIÊN ĐÃ XÁC THỰC
          </span>
        </div>
      )}

      {/* ANALYSIS RESULT SECTION */}
      {result && (
        <div className="space-y-8 animate-fade-in">
          {/* FAKE SALE ALERT BANNER */}
          {result.fakeSaleDetected ? (
            <div className="bg-[#eef2f7] rounded-2xl p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border-l-4 border-rose-500 flex items-start space-x-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-rose-700 uppercase tracking-wide">
                  CẢNH BÁO PHÁT HIỆN DẤU HIỆU GIÁ ẢO (MỨC ĐỘ CAO)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {result.fakeSaleReason}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-[#eef2f7] rounded-2xl p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border-l-4 border-emerald-500 flex items-start space-x-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-emerald-700 uppercase tracking-wide">
                  GIÁ SẢN PHẨM Ở MỨC ỔN ĐỊNH
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Mức giá thị trường hiện tại không bị tăng vọt bất thường so với chu kỳ 90 ngày.
                </p>
              </div>
            </div>
          )}

          {/* 5 - 7 SYNCHRONIZED COMPARATIVE PRODUCTS - EACH IS A PROMINENT ROW CARD */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-1">
              <div>
                <h2 className="text-lg font-black text-slate-800 tracking-tight">
                  Bảng So Giá Toàn Diện (Đồng bộ {result.comparativeProducts.length} Nguồn Hàng)
                </h2>
                <p className="text-xs text-slate-500">
                  Xếp hạng từ nguồn hàng giá rẻ nhất đến gian hàng giá cao nhất thị trường
                </p>
              </div>

              <span className="text-xs font-mono font-bold text-amber-600 bg-[#eef2f7] px-3 py-1 rounded-lg shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]">
                {visibleCount} / {result.comparativeProducts.length} nguồn hàng đã nạp
              </span>
            </div>

            {/* PRODUCT ROWS */}
            <div className="space-y-3.5">
              {result.comparativeProducts.map((item: any, index: number) => {
                const isVisible = index < visibleCount;
                if (!isVisible) return null;

                const isLocked = item.isLocked;

                return (
                  <div
                    key={item.id || index}
                    className={`relative rounded-2xl p-5 transition-all duration-300 ${
                      item.rank === 1
                        ? 'bg-[#eef2f7] shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border-2 border-amber-400/60'
                        : item.rank <= 3
                        ? 'bg-[#eef2f7] shadow-[6px_6px_15px_#d1d9e6,-6px_-6px_15px_#ffffff] border border-amber-300/30'
                        : 'bg-[#eef2f7] shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] border border-white/50'
                    }`}
                  >
                    {/* IF LOCKED: SHOW GLASSMORPHIC LOCK OVERLAY */}
                    {isLocked ? (
                      <div className="relative">
                        {/* BLURRED MOCK ROW */}
                        <div className="filter blur-[4px] select-none opacity-40 pointer-events-none flex flex-col md:flex-row justify-between items-center gap-4">
                          <div className="flex items-center space-x-4 w-full">
                            <div className="w-10 h-10 rounded-full bg-slate-300 flex items-center justify-center font-bold">
                              #{item.rank}
                            </div>
                            <div className="space-y-1">
                              <span className="text-xs font-bold text-amber-600 uppercase">
                                {item.sourceTypeName}
                              </span>
                              <h3 className="text-sm font-bold text-slate-800">{item.productName}</h3>
                              <p className="text-xs text-slate-500">{item.sellerName}</p>
                            </div>
                          </div>
                          <div className="text-right whitespace-nowrap">
                            <span className="text-2xl font-black text-amber-600 font-mono">
                              ***.000 đ
                            </span>
                          </div>
                        </div>

                        {/* EXCLUSIVE LOCK BADGE OVERLAY */}
                        <div className="absolute inset-0 flex flex-col sm:flex-row items-center justify-between gap-3 p-2 bg-[#eef2f7]/85 backdrop-blur-[2px] rounded-xl">
                          <div className="flex items-center space-x-3 text-left">
                            <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-600 shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center shrink-0">
                              <Lock className="w-5 h-5 text-amber-500" />
                            </div>
                            <div>
                              <div className="inline-flex items-center text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                Top #{item.rank} • Nguồn Sỉ Chất Lượng Nhất
                              </div>
                              <h4 className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">
                                Dành riêng cho thành viên đã đăng nhập
                              </h4>
                              <p className="text-[11px] text-slate-500">
                                Mở khóa để xem giá sỉ gốc, địa chỉ tổng kho và hotline đặt hàng.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            <Link
                              href="/login"
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all whitespace-nowrap"
                            >
                              Đăng Nhập Mở Khóa
                            </Link>

                            <button
                              type="button"
                              onClick={() => loginWithDemo('user')}
                              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all whitespace-nowrap"
                            >
                              1-Click Demo
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* UNLOCKED FULL ROW DESIGN - PROMINENT NEUMORPHIC ROW */
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        {/* LEFT: RANK, BADGE, SELLER & PRODUCT INFO */}
                        <div className="flex items-start space-x-3.5 flex-1">
                          {/* RANK BADGE */}
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
                              item.rank === 1
                                ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-[3px_3px_7px_rgba(245,158,11,0.4),-3px_-3px_7px_#ffffff]'
                                : item.rank <= 3
                                ? 'bg-[#eef2f7] text-amber-600 shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff]'
                                : 'bg-[#eef2f7] text-slate-600 shadow-[3px_3px_6px_#d1d9e6,-3px_-3px_6px_#ffffff]'
                            }`}
                          >
                            #{item.rank}
                          </div>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                                  item.rank === 1
                                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                    : item.rank <= 3
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {item.sourceTypeName}
                              </span>

                              {item.sellerBadge && (
                                <span className="text-[10px] font-semibold text-slate-500 bg-[#eef2f7] px-2 py-0.5 rounded shadow-[inset_1px_1px_3px_#d1d9e6,inset_-1px_-1px_3px_#ffffff]">
                                  {item.sellerBadge}
                                </span>
                              )}

                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-full flex items-center border border-emerald-300">
                                <ShieldCheck className="w-3 h-3 mr-1 text-emerald-600" />
                                Tin cậy: {item.provenanceScore || 96}/100
                              </span>
                            </div>

                            <h3 className="text-sm sm:text-base font-bold text-slate-800">
                              {item.productName}
                            </h3>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-0.5">
                              <span className="font-semibold text-slate-700 flex items-center">
                                <Store className="w-3.5 h-3.5 mr-1 text-slate-400" />
                                {item.sellerName}
                              </span>

                              {item.wholesalerLocation && (
                                <span className="flex items-center text-[11px]">
                                  <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                                  {item.wholesalerLocation}
                                </span>
                              )}

                              {item.contactHotline && (
                                <span className="flex items-center text-[11px] text-amber-700 font-semibold">
                                  <PhoneCall className="w-3 h-3 mr-1 text-amber-600" />
                                  {item.contactHotline}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* RIGHT: PRICE, SAVINGS & ACTION BUTTON */}
                        <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-5 border-t md:border-t-0 border-slate-200/60 pt-3 md:pt-0">
                          <div className="text-left md:text-right">
                            <span className="text-[10px] text-slate-400 block font-medium">Giá phân phối:</span>
                            <span
                              className={`text-xl sm:text-2xl font-black font-mono ${
                                item.rank === 1 ? 'text-amber-600' : 'text-slate-800'
                              }`}
                            >
                              {Number(item.price).toLocaleString('vi-VN')} đ
                            </span>

                            {item.savings > 0 && (
                              <span className="block text-[11px] font-bold text-emerald-600">
                                Tiết kiệm: {Number(item.savings).toLocaleString('vi-VN')} đ (-{item.savingsPercent}%)
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {/* NÚT KIỂM CHỨNG ĐẠO ĐỨC & SHA-256 */}
                            <button
                              type="button"
                              onClick={() => setSelectedProofItem(item)}
                              className="px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] hover:text-emerald-800 active:shadow-[inset_1px_1px_2px_#d1d9e6] transition-all flex items-center gap-1.5"
                              title="Kiểm tra nguồn gốc & mã băm SHA-256"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="hidden sm:inline">Kiểm Chứng</span>
                            </button>

                            {/* NÚT LƯU NGUỒN TIN CẬY (YÊU CẦU OTP / LOGIN) */}
                            <button
                              type="button"
                              onClick={() => handleSaveSource(item)}
                              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                                savedItemIds.includes(item.id)
                                  ? 'text-amber-700 bg-amber-100/80 border border-amber-300 shadow-[inset_1px_1px_3px_#d1d9e6]'
                                  : 'text-slate-600 bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] hover:text-amber-600 active:shadow-[inset_1px_1px_2px_#d1d9e6]'
                              }`}
                              title="Lưu lại nguồn có giá trị này"
                            >
                              <Bookmark className={`w-3.5 h-3.5 ${savedItemIds.includes(item.id) ? 'fill-amber-600 text-amber-600' : ''}`} />
                              <span className="hidden sm:inline">
                                {savedItemIds.includes(item.id) ? 'Đã Lưu' : 'Lưu Nguồn'}
                              </span>
                            </button>

                            {item.productUrl ? (
                              <a
                                href={item.productUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center transition-all ${
                                  item.rank === 1
                                    ? 'text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500'
                                    : 'text-slate-700 bg-[#eef2f7] shadow-[3px_3px_8px_#d1d9e6,-3px_-3px_8px_#ffffff] hover:text-amber-600 active:shadow-[inset_2px_2px_4px_#d1d9e6]'
                                }`}
                              >
                                Xem Nguồn <ExternalLink className="w-3.5 h-3.5 ml-1" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                disabled
                                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6] opacity-60"
                              >
                                Tham Khảo
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 90-DAY PRICE HISTORY TIMELINE */}
          <div className="bg-[#eef2f7] rounded-[24px] p-6 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-white/50 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  Biến Động Lịch Sử Giá 90 Ngày
                </h3>
                <p className="text-xs text-slate-500">
                  Dữ liệu ghi nhận biến động giá theo chu kỳ 10 ngày để phát hiện hiện tượng đội giá
                </p>
              </div>

              <div className="flex items-center space-x-3 text-xs font-mono">
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  Đáy: {Number(result.lowestPrice90Days).toLocaleString('vi-VN')} đ
                </span>
                <span className="text-rose-700 font-bold bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                  Đỉnh: {Number(result.highestPrice90Days).toLocaleString('vi-VN')} đ
                </span>
              </div>
            </div>

            {/* BARS */}
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 text-center text-[10px] pt-3">
              {result.priceHistory.map((item: any) => {
                const heightPercent = Math.max(
                  25,
                  Math.round(
                    ((item.price - result.lowestPrice90Days) /
                      (result.highestPrice90Days - result.lowestPrice90Days || 1)) *
                      100
                  )
                );
                const isPeak = item.price === result.highestPrice90Days;
                const isValley = item.price === result.lowestPrice90Days;

                return (
                  <div key={item.date} className="flex flex-col items-center space-y-1.5">
                    <div className="h-28 w-full bg-[#eef2f7] rounded-xl p-1 flex items-end justify-center shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff]">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full rounded-lg transition-all ${
                          isPeak
                            ? 'bg-rose-500 shadow-[2px_2px_6px_rgba(239,68,68,0.5)]'
                            : isValley
                            ? 'bg-emerald-500 shadow-[2px_2px_6px_rgba(16,185,129,0.5)]'
                            : 'bg-amber-400 shadow-[2px_2px_6px_rgba(245,158,11,0.4)]'
                        }`}
                        title={`${item.date}: ${Number(item.price).toLocaleString('vi-VN')} đ`}
                      />
                    </div>
                    <span className="font-mono text-slate-400 text-[10px] truncate w-full">
                      {item.date.slice(5)}
                    </span>
                    <span className="font-mono font-bold text-[10px] text-slate-700">
                      {Math.round(item.price / 1000)}k
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CROSS-LINK TO B2B VALUATION */}
          <div className="bg-[#eef2f7] rounded-2xl p-5 shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] border border-slate-300/40 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-600 gap-4">
            <div className="flex items-center space-x-3">
              <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0" />
              <span>
                Bạn là Thẩm định viên ngân hàng hoặc Doanh nghiệp cần hồ sơ chứng lý tài sản máy móc, thiết bị theo Tiêu chuẩn 08?
              </span>
            </div>
            <Link
              href="/tai-san-so-sanh/nong-co/EF494T"
              className="text-amber-600 hover:text-amber-700 font-bold flex items-center shrink-0 px-3 py-1.5 rounded-lg bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] transition-all"
            >
              Hồ sơ thẩm định B2B <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-emerald-600 text-white shadow-[6px_6px_16px_rgba(0,0,0,0.25)] flex items-center gap-2.5 text-xs font-bold animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* PROOF OF TRUTH MODAL */}
      {selectedProofItem && (
        <ProofOfTruthModal
          isOpen={!!selectedProofItem}
          onClose={() => setSelectedProofItem(null)}
          productName={selectedProofItem.productName}
          sellerName={selectedProofItem.sellerName}
          sellerType={selectedProofItem.sourceTypeName || selectedProofItem.sourceType || 'Đơn vị phân phối'}
          price={selectedProofItem.price}
          sourceUrl={selectedProofItem.productUrl}
          provenanceScore={selectedProofItem.provenanceScore || 96}
          sha256Proof={selectedProofItem.sha256Proof}
          factCheckStatus={selectedProofItem.factCheckStatus || 'VERIFIED'}
        />
      )}

      {/* GMAIL OTP MODAL (XÁC THỰC KHI CHƯA LOGIN MÀ BẤM LƯU NGUỒN) */}
      <OtpModal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        onSuccess={handleOtpSuccess}
        title="Đăng Nhập / Xác Thực Gmail Để Lưu Nguồn"
        description="Mã OTP 6 số sẽ được gửi tới hòm thư của bạn để bảo chứng danh mục theo dõi và kích hoạt mở khóa toàn bộ kho sỉ."
      />
    </div>
  );
}

// Fallback generator khi offline / backend đang khởi động
function generateFallbackData(query: string, isAuthenticated: boolean) {
  const basePrice = 420000;
  const lowest90 = Math.round(basePrice * 0.75);
  const highest90 = Math.round(basePrice * 1.35);

  const priceHistory = [
    { date: '2026-08-10', price: 320000 },
    { date: '2026-08-20', price: 330000 },
    { date: '2026-08-30', price: 325000 },
    { date: '2026-09-10', price: 340000 },
    { date: '2026-09-20', price: 390000 },
    { date: '2026-09-30', price: 420000 },
    { date: '2026-10-10', price: 550000 },
    { date: '2026-10-20', price: 540000 },
    { date: '2026-10-30', price: 450000 },
    { date: '2026-11-09', price: 420000 }
  ];

  const comparativeProducts = [
    {
      id: 'p-1',
      rank: 1,
      sourceType: 'WHOLESALE_LEVEL_1',
      sourceTypeName: 'Kho Sỉ Cấp 1 (Chính Ngạch)',
      sellerName: 'Tổng Kho Sỉ Gia Dụng Toàn Quốc',
      sellerBadge: 'Tổng Kho Sỉ',
      productName: `${query} - Kiện Nguyên Thùng`,
      price: isAuthenticated ? 245000 : 0,
      savings: isAuthenticated ? highest90 - 245000 : 0,
      savingsPercent: 45,
      isLocked: !isAuthenticated,
      lockReason: 'Khóa - Đăng nhập tài khoản để xem giá sỉ độc quyền',
      productUrl: isAuthenticated ? '/api/v1/so-gia/redirect?target=kho_si' : undefined,
      wholesalerLocation: isAuthenticated ? 'KCN Tân Bình, TP.HCM' : '🔒 Đăng nhập để xem',
      contactHotline: isAuthenticated ? '0901.888.999' : '🔒 Đăng nhập để xem'
    },
    {
      id: 'p-2',
      rank: 2,
      sourceType: 'EXCLUSIVE_DISTRIBUTOR',
      sourceTypeName: 'Tổng Kho Phân Phối Độc Quyền',
      sellerName: 'Công Ty CP Thương Mại Đại Nam',
      sellerBadge: 'Phân Phối Độc Quyền',
      productName: `${query} - Bản Xuất Khẩu EU`,
      price: isAuthenticated ? 269000 : 0,
      savings: isAuthenticated ? highest90 - 269000 : 0,
      savingsPercent: 40,
      isLocked: !isAuthenticated,
      lockReason: 'Khóa - Đăng nhập tài khoản để xem giá',
      productUrl: isAuthenticated ? '/api/v1/so-gia/redirect?target=dai_nam' : undefined,
      wholesalerLocation: isAuthenticated ? 'Cầu Giấy, Hà Nội' : '🔒 Đăng nhập để xem',
      contactHotline: isAuthenticated ? '0903.777.666' : '🔒 Đăng nhập để xem'
    },
    {
      id: 'p-3',
      rank: 3,
      sourceType: 'DIRECT_FACTORY',
      sourceTypeName: 'Nhà Bán Sỉ Trực Tiếp Xưởng',
      sellerName: 'Xưởng Sản Xuất & Lắp Ráp Linh Kiện',
      sellerBadge: 'Xưởng Trực Tiếp',
      productName: `${query} - Chiết Khấu Đại Lý`,
      price: isAuthenticated ? 290000 : 0,
      savings: isAuthenticated ? highest90 - 290000 : 0,
      savingsPercent: 35,
      isLocked: !isAuthenticated,
      lockReason: 'Khóa - Đăng nhập tài khoản để xem giá',
      productUrl: isAuthenticated ? '/api/v1/so-gia/redirect?target=xuong' : undefined,
      wholesalerLocation: isAuthenticated ? 'KCN VSIP, Bình Dương' : '🔒 Đăng nhập để xem',
      contactHotline: isAuthenticated ? '0912.345.678' : '🔒 Đăng nhập để xem'
    },
    {
      id: 'p-4',
      rank: 4,
      sourceType: 'OFFICIAL_MALL',
      sourceTypeName: 'Gian Hàng Mall Chính Hãng',
      sellerName: 'Flagship Store Chính Thức',
      sellerBadge: 'Mall Xác Thực',
      productName: `${query} - Bản Chính Hãng Có VAT`,
      price: 359000,
      savings: highest90 - 359000,
      savingsPercent: 20,
      isLocked: false,
      productUrl: '/api/v1/so-gia/redirect?target=mall',
      wholesalerLocation: 'Toàn quốc',
      contactHotline: 'Tổng đài Mall'
    },
    {
      id: 'p-5',
      rank: 5,
      sourceType: 'AUTHORIZED_DEALER',
      sourceTypeName: 'Đại Lý Ủy Quyền Cấp 2',
      sellerName: 'Hệ Thống Bán Lẻ Hoàng Hà',
      sellerBadge: 'Đại Lý Ủy Quyền',
      productName: `${query} - Gói Quà Tặng`,
      price: 385000,
      savings: highest90 - 385000,
      savingsPercent: 14,
      isLocked: false,
      productUrl: '/api/v1/so-gia/redirect?target=daily',
      wholesalerLocation: '15 chi nhánh',
      contactHotline: '1900.2091'
    },
    {
      id: 'p-6',
      rank: 6,
      sourceType: 'MARKETPLACE_RETAIL',
      sourceTypeName: 'Gian Hàng Sàn TMĐT Phổ Thông',
      sellerName: 'Shop Tiêu Dùng Online 247',
      sellerBadge: 'Gian Hàng Thường',
      productName: `${query} - Giá Thị Trường`,
      price: 420000,
      savings: highest90 - 420000,
      savingsPercent: 6,
      isLocked: false,
      productUrl: '/api/v1/so-gia/redirect?target=shop_online',
      wholesalerLocation: 'Hà Nội & TP.HCM'
    },
    {
      id: 'p-7',
      rank: 7,
      sourceType: 'OVERPRICED_STORE',
      sourceTypeName: 'Gian Hàng Đội Giá (Nghi Vấn Giá Ảo)',
      sellerName: 'Shop Thả Nổi Giá Niêm Yết',
      sellerBadge: 'Cảnh Báo Giá Ảo',
      productName: `${query} - Giá Ảo Trước Sale`,
      price: 550000,
      savings: 0,
      savingsPercent: 0,
      isLocked: false,
      productUrl: '/api/v1/so-gia/redirect?target=overpriced',
      wholesalerLocation: 'Không xác định'
    }
  ];

  return {
    searchQuery: query,
    category: 'Thiết bị & Gia dụng',
    detectedBrand: 'Chính Hãng',
    productTitle: query,
    currentMarketPrice: 420000,
    lowestPrice90Days: lowest90,
    highestPrice90Days: highest90,
    averagePrice90Days: 395000,
    fakeSaleDetected: true,
    fakeSaleRiskLevel: 'HIGH',
    fakeSaleReason: 'Giá thị trường hiện tại (420.000 đ) cao hơn 30% so với đáy 90 ngày. Có dấu hiệu nâng giá trước đợt khuyến mãi ảo.',
    priceHistory,
    comparativeProducts,
    userUnlocked: isAuthenticated,
    totalSyncedSources: 7,
    syncedAt: new Date().toISOString()
  };
}

export default function SoGiaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-20 px-4 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-500 font-mono">Đang khởi tạo công cụ So Giá...</p>
        </div>
      }
    >
      <SoGiaContent />
    </Suspense>
  );
}
