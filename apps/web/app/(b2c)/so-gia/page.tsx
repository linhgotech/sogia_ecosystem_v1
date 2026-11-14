'use client';

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { getApiBase } from '@/lib/api';
import { playChimeSound, isSoundEnabled } from '@/lib/audio-chime';
import { ProofOfTruthModal } from '@/components/common/ProofOfTruthModal';
import { OtpModal } from '@/components/common/OtpModal';
import PaginationBar from '@/components/common/PaginationBar';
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
  VolumeX,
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

function formatCompactPrice(price: number): string {
  const value = Number(price) || 0;
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '')} tỷ`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')} tr`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}k`;
  }
  return `${value}đ`;
}

function SoGiaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, token, isAuthenticated } = useAuth();

  const initialQuery = searchParams.get('q') || searchParams.get('url') || '';
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [result, setResult] = useState<any>(null);
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    setSoundEnabled(isSoundEnabled());
    const handleSoundChange = (e: any) => {
      setSoundEnabled(e.detail?.enabled ?? isSoundEnabled());
    };
    window.addEventListener('sogia_sound_changed', handleSoundChange);
    return () => window.removeEventListener('sogia_sound_changed', handleSoundChange);
  }, []);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [savedItemIds, setSavedItemIds] = useState<string[]>([]);
  const [selectedProofItem, setSelectedProofItem] = useState<any | null>(null);
  const [showOtpModal, setShowOtpModal] = useState<boolean>(false);
  const [pendingSaveItem, setPendingSaveItem] = useState<any | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [productsPage, setProductsPage] = useState<number>(1);
  const [productsPageSize, setProductsPageSize] = useState<number>(5);
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const revealIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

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
    // 1. NẾU ĐÃ LƯU: BẤM LẦN NỮA LÀ BỎ LƯU (ON/OFF TOGGLE)
    if (savedItemIds.includes(item.id)) {
      try {
        if (!token) {
          showToast('Vui lòng đăng nhập lại để cập nhật nguồn đã lưu.');
          return;
        }
        const res = await fetch(`${getApiBase()}/api/v1/user/saved-sources/${item.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          setSavedItemIds((prev) => prev.filter((id) => id !== item.id));
          showToast(`Đã bỏ lưu "${item.productName.slice(0, 32)}..."`);
        } else {
          showToast('Không thể bỏ lưu nguồn lúc này, vui lòng thử lại.');
        }
      } catch {
        showToast('Mất kết nối máy chủ khi bỏ lưu nguồn.');
      }
      return;
    }

    // 2. NẾU CHƯA LƯU: YÊU CẦU ĐĂNG NHẬP HOẶC OTP GMAIL
    if (!isAuthenticated || !token) {
      setPendingSaveItem(item);
      setShowOtpModal(true);
      return;
    }

    try {
      const res = await fetch(`${getApiBase()}/api/v1/user/saved-sources`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          evidenceId: item.id,
          productName: item.productName,
          categoryId: result?.category || 'hang-tieu-dung',
          sellerName: item.sellerName,
          sourceUrl: item.productUrl || '',
          savedPrice: item.price,
          provenanceScore: item.provenanceScore || 95,
          sha256Proof: item.sha256Proof || ''
        })
      });
      if (res.ok) {
        setSavedItemIds((prev) => [...prev, item.id]);
        showToast(`Đã lưu "${item.productName.slice(0, 32)}..." vào Nguồn Của Tôi.`);
      } else {
        showToast('Không thể lưu nguồn lên Database. Vui lòng kiểm tra phiên đăng nhập.');
      }
    } catch {
      showToast('Mất kết nối máy chủ khi lưu nguồn. Vui lòng thử lại.');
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

  useEffect(() => {
    return () => {
      if (revealIntervalRef.current) {
        clearInterval(revealIntervalRef.current);
      }
    };
  }, []);

  const handleSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setApiError('');
    setVisibleCount(0);
    setProductsPage(1);
    setHoveredBarIndex(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${getApiBase()}/api/v1/so-gia/compare`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: searchTerm })
      });

      const json = await res.json();
      if (res.ok && json.status === 'success') {
        setResult(json.data);
        if (json.data.found !== false && json.data.comparativeProducts && json.data.comparativeProducts.length > 0) {
          startStaggeredReveal(json.data.comparativeProducts);
        } else {
          setVisibleCount(0);
        }
      } else {
        setResult(null);
        setVisibleCount(0);
        setApiError(json?.message || `Không thể truy xuất dữ liệu từ máy chủ So Giá (HTTP ${res.status}).`);
      }
    } catch {
      setResult(null);
      setVisibleCount(0);
      setApiError('Không thể kết nối tới máy chủ So Giá để truy xuất nguồn hàng thực tế. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Hiệu ứng xuất hiện từng dòng đồng bộ kèm âm thanh "tính ting"
   */
  const startStaggeredReveal = (products: any[]) => {
    if (revealIntervalRef.current) {
      clearInterval(revealIntervalRef.current);
      revealIntervalRef.current = null;
    }
    setVisibleCount(0);
    const total = products.length;
    let current = 0;

    revealIntervalRef.current = setInterval(() => {
      current++;
      setVisibleCount(current);

      if (soundEnabled) {
        playChimeSound();
      }

      if (current >= total) {
        if (revealIntervalRef.current) {
          clearInterval(revealIntervalRef.current);
          revealIntervalRef.current = null;
        }
      }
    }, 280);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(queryInput);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 space-y-8 max-w-6xl mx-auto">
      {/* HEADER SECTION - TÌM KIẾM NGUỒN SO GIÁ CHUẨN */}
      <header className="text-center pt-2">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold text-amber-600 bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff]">
          <Sparkles className="w-4 h-4 mr-1.5 text-amber-500" />
          TÌM KIẾM NGUỒN SO GIÁ CHUẨN
        </div>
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
      <div className="bg-[#eef2f7] rounded-[24px] p-3.5 sm:p-5 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-white/50 space-y-4">
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row sm:relative items-stretch sm:items-center gap-2.5 sm:gap-0">
          <input
            type="text"
            required
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Nhập tên sản phẩm hoặc dán đường link Shopee, Lazada, TikTok Shop vào đây..."
            className="w-full min-w-0 px-4 sm:pl-6 sm:pr-44 py-3.5 sm:py-4 rounded-2xl bg-[#eef2f7] text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none shadow-[inset_4px_4px_8px_#d1d9e6,inset_-4px_-4px_8px_#ffffff] transition-all"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto sm:absolute sm:right-2 px-5 sm:px-6 py-3 sm:py-2.5 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.25)] transition-all flex items-center justify-center shrink-0 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Search className="w-4 h-4 mr-1.5" />}
            So Giá Ngay
          </button>
        </form>

        {/* QUICK SUGGESTIONS */}
        <div className="flex flex-wrap items-center gap-2 text-xs pt-1 px-1">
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
        </div>
      )}

      {/* API ERROR BANNER (REALTIME PRODUCTION STATE) */}
      {apiError && !loading && (
        <div className="bg-[#eef2f7] rounded-2xl p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border border-rose-300/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-700">Chưa thể đồng bộ dữ liệu thực tế</h4>
              <p className="text-xs text-slate-600 mt-0.5">{apiError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleSearch(queryInput || 'Máy hút bụi mini cầm tay 120W')}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500 transition-all shrink-0"
          >
            Thử Tải Lại
          </button>
        </div>
      )}

      {/* UNVERIFIED / ANTI-HALLUCINATION STATE */}
      {result && result.found === false && (
        <div className="bg-[#eef2f7] rounded-[24px] p-6 sm:p-8 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-amber-300/50 space-y-5 animate-fade-in">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] flex items-center justify-center text-amber-500 shrink-0">
              <ShieldCheck className="w-6 h-6 text-amber-500" />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-black uppercase text-amber-700 bg-amber-100/80 border border-amber-300">
                CAM KẾT ĐẠO ĐỨC THÔNG TIN • KHÔNG TỰ SUY DIỄN
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-800">
                Chưa Tìm Thấy Nguồn Kiểm Chứng Uy Tín Toàn Quốc
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {result.unverifiedReason ||
                  'Hệ thống SO GIÁ cam kết dữ liệu thực tế 100%: Tuyệt đối không tự suy diễn hoặc hiển thị sản phẩm ảo khi đường link hoặc từ khóa chưa được xác thực qua các sàn TMĐT chính thống, tổng kho cấp 1 và đại lý có pháp nhân.'}
              </p>
            </div>
          </div>

          {/* SUGGESTED VERIFIED QUERIES */}
          <div className="pt-2 border-t border-slate-200/60 space-y-3">
            <span className="text-xs font-bold text-slate-500 block">
              Gợi ý các tài sản &amp; nguồn hàng đã được kiểm chứng chứng lý (Click để so giá ngay):
            </span>
            <div className="flex flex-wrap gap-2.5">
              {(result.suggestedQueries || [
                'Máy hút bụi mini cầm tay 120W',
                'Nồi chiên không dầu 6.5L',
                'Tai nghe Bluetooth ANC',
                'Căn hộ chung cư Vinhomes Grand Park',
                'Toyota Corolla Cross 1.8V 2023',
                'Xe máy Honda SH 160i ABS 2024',
                'Máy kéo Yanmar EF494T'
              ]).map((sq: string) => (
                <button
                  key={sq}
                  type="button"
                  onClick={() => {
                    setQueryInput(sq);
                    handleSearch(sq);
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] hover:text-amber-600 active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5 text-amber-500" />
                  <span>{sq}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ANALYSIS RESULT SECTION (ONLY WHEN VERIFIED & FOUND) */}
      {result && result.found !== false && result.comparativeProducts && (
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

          {/* SYNCHRONIZED COMPARATIVE PRODUCTS - EACH IS A PROMINENT ROW CARD */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
              <div className="min-w-0">
                <h2 className="text-lg font-black text-slate-800 tracking-tight">
                  Bảng So Giá Toàn Diện ({result.comparativeProducts.length} Nguồn Đồng Bộ)
                </h2>
                <p className="text-xs text-slate-500">
                  Xếp hạng từ nguồn hàng giá rẻ nhất đến gian hàng giá cao nhất thị trường
                </p>
              </div>

              <span className="self-start sm:self-auto whitespace-nowrap text-xs font-mono font-bold text-amber-600 bg-[#eef2f7] px-3 py-1 rounded-lg shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] shrink-0">
                {visibleCount} / {result.comparativeProducts.length} nguồn đã nạp
              </span>
            </div>

            {/* PRODUCT ROWS */}
            <div className="space-y-3.5">
              {(() => {
                const allProducts = result.comparativeProducts || [];
                const totalPages = Math.max(1, Math.ceil(allProducts.length / productsPageSize));
                const safePage = Math.min(productsPage, totalPages);
                const startIndex = (safePage - 1) * productsPageSize;
                const pagedProducts = allProducts.slice(startIndex, startIndex + productsPageSize);

                return pagedProducts.map((item: any, localIdx: number) => {
                  const index = startIndex + localIdx;
                  const isVisible = safePage > 1 || index < visibleCount;
                  if (!isVisible) return null;

                  const isLocked = item.isLocked;

                return (
                  <div
                    key={item.id || index}
                    className={`relative overflow-hidden rounded-2xl p-4 sm:p-5 transition-all duration-300 ${
                      item.rank === 1
                        ? 'bg-[#eef2f7] shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border-2 border-amber-400/60'
                        : item.rank <= 3
                        ? 'bg-[#eef2f7] shadow-[6px_6px_15px_#d1d9e6,-6px_-6px_15px_#ffffff] border border-amber-300/30'
                        : 'bg-[#eef2f7] shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] border border-white/50'
                    }`}
                  >
                    {/* IF LOCKED: SHOW GLASSMORPHIC LOCK OVERLAY */}
                    {isLocked ? (
                      <div className="relative min-h-[124px] sm:min-h-[84px] flex items-center overflow-hidden rounded-xl">
                        {/* BLURRED MOCK ROW (BEHIND OVERLAY SO IT NEVER CLIPS TEXT) */}
                        <div className="absolute inset-0 filter blur-[4px] select-none opacity-35 pointer-events-none flex flex-col md:flex-row justify-between items-center gap-4 px-2 overflow-hidden">
                          <div className="flex items-center space-x-4 w-full min-w-0">
                            <div className="w-10 h-10 rounded-full bg-slate-300 flex items-center justify-center font-bold shrink-0">
                              {item.rank}
                            </div>
                            <div className="space-y-1 min-w-0">
                              <span className="text-xs font-bold text-amber-600 uppercase">
                                {item.sourceTypeName}
                              </span>
                              <h3 className="text-sm font-bold text-slate-800 truncate">{item.productName}</h3>
                              <p className="text-xs text-slate-500 truncate">{item.sellerName}</p>
                            </div>
                          </div>
                          <div className="text-right whitespace-nowrap shrink-0">
                            <span className="text-2xl font-black text-amber-600 font-mono">
                              ***.000 đ
                            </span>
                          </div>
                        </div>

                        {/* EXCLUSIVE LOCK BADGE OVERLAY */}
                        <div className="relative z-10 w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 bg-[#eef2f7]/85 backdrop-blur-[2px] rounded-xl">
                          <div className="flex items-start sm:items-center space-x-3 text-left min-w-0">
                            <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-600 shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center shrink-0">
                              <Lock className="w-5 h-5 text-amber-500" />
                            </div>
                            <div className="min-w-0">
                              <div className="inline-flex items-center text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                Top {item.rank} • Nguồn Sỉ Chất Lượng Nhất
                              </div>
                              <h4 className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">
                                Dành riêng cho thành viên đã đăng nhập
                              </h4>
                              <p className="text-[11px] text-slate-500">
                                Mở khóa để xem giá sỉ gốc, địa chỉ tổng kho và hotline đặt hàng.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center w-full sm:w-auto shrink-0">
                            <Link
                              href="/login"
                              className="w-full sm:w-auto text-center px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all whitespace-nowrap"
                            >
                              Đăng Nhập Mở Khóa
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* UNLOCKED FULL ROW DESIGN - PROMINENT NEUMORPHIC ROW */
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 min-w-0">
                        {/* LEFT: RANK, BADGE, SELLER & PRODUCT INFO */}
                        <div className="flex items-start space-x-3 sm:space-x-3.5 flex-1 min-w-0 w-full">
                          {/* RANK BADGE */}
                          <div
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
                              item.rank === 1
                                ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-[3px_3px_7px_rgba(245,158,11,0.4),-3px_-3px_7px_#ffffff]'
                                : item.rank <= 3
                                ? 'bg-[#eef2f7] text-amber-600 shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff]'
                                : 'bg-[#eef2f7] text-slate-600 shadow-[3px_3px_6px_#d1d9e6,-3px_-3px_6px_#ffffff]'
                            }`}
                          >
                            {item.rank}
                          </div>

                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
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
                                <ShieldCheck className="w-3 h-3 mr-1 text-emerald-600 shrink-0" />
                                Tin cậy: {item.provenanceScore || 96}/100
                              </span>
                            </div>

                            <h3 className="text-sm sm:text-base font-bold text-slate-800 break-words">
                              {item.productName}
                            </h3>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-0.5">
                              <span className="font-semibold text-slate-700 flex items-center min-w-0">
                                <Store className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />
                                <span className="break-words">{item.sellerName}</span>
                              </span>

                              {item.wholesalerLocation && (
                                <span className="flex items-center text-[11px]">
                                  <MapPin className="w-3 h-3 mr-1 text-slate-400 shrink-0" />
                                  {item.wholesalerLocation}
                                </span>
                              )}

                              {item.contactHotline && (
                                <span className="flex items-center text-[11px] text-amber-700 font-semibold">
                                  <PhoneCall className="w-3 h-3 mr-1 text-amber-600 shrink-0" />
                                  {item.contactHotline}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* RIGHT: PRICE, SAVINGS & ACTION BUTTON */}
                        <div className="flex flex-col sm:flex-row sm:items-center md:justify-end w-full md:w-auto gap-3 sm:gap-4 border-t md:border-t-0 border-slate-200/60 pt-3 md:pt-0 shrink-0 max-w-full">
                          <div className="text-left md:text-right min-w-0">
                            <span className="text-[10px] text-slate-400 block font-medium">Giá phân phối:</span>
                            <span
                              className={`inline-block text-xl sm:text-2xl font-black font-mono whitespace-nowrap ${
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

                          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                            <div className="flex items-center gap-2">
                              {/* NÚT KIỂM CHỨNG ĐẠO ĐỨC & SHA-256 */}
                              <button
                                type="button"
                                onClick={() => setSelectedProofItem(item)}
                                className="px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] hover:text-emerald-800 active:shadow-[inset_1px_1px_2px_#d1d9e6] transition-all flex items-center gap-1.5"
                                title="Kiểm tra nguồn gốc & mã băm SHA-256"
                              >
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span className="hidden sm:inline">Kiểm Chứng</span>
                              </button>

                              {/* NÚT LƯU / BỎ LƯU NGUỒN TIN CẬY (ON/OFF TOGGLE) */}
                              <button
                                type="button"
                                onClick={() => handleSaveSource(item)}
                                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                                  savedItemIds.includes(item.id)
                                    ? 'text-amber-700 bg-amber-100/90 border border-amber-300 shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]'
                                    : 'text-slate-600 bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] hover:text-amber-600 active:shadow-[inset_1px_1px_2px_#d1d9e6]'
                                }`}
                                title={savedItemIds.includes(item.id) ? 'Bấm để bỏ lưu nguồn này' : 'Bấm để lưu nguồn này vào Nguồn Của Tôi'}
                              >
                                <Bookmark className={`w-3.5 h-3.5 shrink-0 ${savedItemIds.includes(item.id) ? 'fill-amber-600 text-amber-600' : ''}`} />
                                <span className="hidden sm:inline">
                                  {savedItemIds.includes(item.id) ? 'Đã Lưu' : 'Lưu Nguồn'}
                                </span>
                              </button>
                            </div>

                            {item.productUrl ? (
                              <a
                                href={item.productUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center whitespace-nowrap transition-all ${
                                  item.rank === 1
                                    ? 'text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500'
                                    : 'text-slate-700 bg-[#eef2f7] shadow-[3px_3px_8px_#d1d9e6,-3px_-3px_8px_#ffffff] hover:text-amber-600 active:shadow-[inset_2px_2px_4px_#d1d9e6]'
                                }`}
                              >
                                <span>Xem Nguồn</span>
                                <ExternalLink className="w-3.5 h-3.5 ml-1 shrink-0" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                disabled
                                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6] opacity-60 whitespace-nowrap"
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
                });
              })()}
            </div>

            <PaginationBar
              currentPage={Math.min(
                productsPage,
                Math.max(1, Math.ceil((result.comparativeProducts?.length || 0) / productsPageSize))
              )}
              pageSize={productsPageSize}
              totalItems={result.comparativeProducts?.length || 0}
              pageSizeOptions={[3, 5, 10, 20]}
              onPageChange={(page) => setProductsPage(page)}
              onPageSizeChange={(size) => {
                setProductsPageSize(size);
                setProductsPage(1);
              }}
              labelPrefix="Hiển thị"
              labelSuffix="nguồn / trang"
            />
          </div>

          {/* 90-DAY PRICE HISTORY TIMELINE */}
          {(() => {
            const history = result.priceHistory || [];
            const avgPrice90Days =
              history.length > 0
                ? Math.round(
                    history.reduce((sum: number, p: any) => sum + Number(p.price || 0), 0) / history.length
                  )
                : 0;
            const lowPrice = Number(result.lowestPrice90Days || 0);
            const highPrice = Number(result.highestPrice90Days || 0);

            return (
              <div className="bg-[#eef2f7] rounded-[24px] p-6 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-white/50 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                      Biến Động Lịch Sử Giá 90 Ngày
                    </h3>
                    <p className="text-xs text-slate-500">
                      Di chuột hoặc chạm vào từng cột kỳ 10 ngày để xem phân tích chênh lệch chi tiết
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      Đáy: {lowPrice.toLocaleString('vi-VN')} đ
                    </span>
                    <span className="text-slate-700 font-bold bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                      TB: {avgPrice90Days.toLocaleString('vi-VN')} đ
                    </span>
                    <span className="text-rose-700 font-bold bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                      Đỉnh: {highPrice.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>

                {/* BARS WITH INTERACTIVE NEUMORPHIC TOOLTIP */}
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 text-center text-[10px] pt-3">
                  {history.map((item: any, barIdx: number) => {
                    const price = Number(item.price || 0);
                    const heightPercent = Math.max(
                      25,
                      Math.round(((price - lowPrice) / (highPrice - lowPrice || 1)) * 100)
                    );
                    const isPeak = price === highPrice && highPrice > lowPrice;
                    const isValley = price === lowPrice;
                    const isActive = hoveredBarIndex === barIdx;

                    const diffVsLow = price - lowPrice;
                    const pctVsLow = lowPrice > 0 ? (diffVsLow / lowPrice) * 100 : 0;
                    const diffVsAvg = price - avgPrice90Days;
                    const pctVsAvg = avgPrice90Days > 0 ? (diffVsAvg / avgPrice90Days) * 100 : 0;
                    const prevPrice = barIdx > 0 ? Number(history[barIdx - 1]?.price || 0) : null;
                    const diffPrev = prevPrice !== null ? price - prevPrice : null;

                    const dateParts = String(item.date || '').split('-');
                    const formattedDate =
                      dateParts.length === 3
                        ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`
                        : String(item.date || '');

                    let statusLabel = 'Quanh TB';
                    let statusStyle = 'bg-slate-100 text-slate-700 border-slate-200';
                    if (isPeak) {
                      statusLabel = 'Đỉnh 90 ngày';
                      statusStyle = 'bg-rose-50 text-rose-700 border-rose-200';
                    } else if (isValley) {
                      statusLabel = 'Đáy tốt nhất';
                      statusStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                    } else if (pctVsAvg <= -2) {
                      statusLabel = 'Vùng giá tốt';
                      statusStyle = 'bg-teal-50 text-teal-700 border-teal-200';
                    } else if (pctVsAvg >= 5) {
                      statusLabel = 'Cao hơn TB';
                      statusStyle = 'bg-amber-50 text-amber-700 border-amber-200';
                    }

                    let alignClass = 'left-1/2 -translate-x-1/2';
                    let arrowClass = 'left-1/2 -translate-x-1/2';
                    if (barIdx === 0) {
                      alignClass = 'left-0';
                      arrowClass = 'left-4';
                    } else if (barIdx === 1) {
                      alignClass = 'left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0';
                      arrowClass = 'left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0';
                    } else if (barIdx === 4) {
                      alignClass = 'right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2';
                      arrowClass = 'right-4 sm:right-auto sm:left-1/2 sm:-translate-x-1/2';
                    } else if (barIdx === 5) {
                      alignClass = 'left-0 sm:left-1/2 sm:-translate-x-1/2';
                      arrowClass = 'left-4 sm:left-1/2 sm:-translate-x-1/2';
                    } else if (barIdx === 8) {
                      alignClass = 'left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-0';
                      arrowClass = 'left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6';
                    } else if (barIdx === 9) {
                      alignClass = 'right-0';
                      arrowClass = 'right-4';
                    }

                    return (
                      <div
                        key={item.date || barIdx}
                        role="button"
                        tabIndex={0}
                        aria-label={`Ngày ${formattedDate}: ${price.toLocaleString('vi-VN')} đồng`}
                        onMouseEnter={() => setHoveredBarIndex(barIdx)}
                        onMouseLeave={() => setHoveredBarIndex((prev) => (prev === barIdx ? null : prev))}
                        onFocus={() => setHoveredBarIndex(barIdx)}
                        onBlur={() => setHoveredBarIndex((prev) => (prev === barIdx ? null : prev))}
                        onClick={() => setHoveredBarIndex((prev) => (prev === barIdx ? null : barIdx))}
                        className="relative flex flex-col items-center space-y-1.5 outline-none cursor-pointer group"
                      >
                        {/* NEUMORPHIC FLOATING TOOLTIP */}
                        {isActive && (
                          <div
                            className={`absolute bottom-full mb-2.5 z-40 w-56 sm:w-60 bg-[#eef2f7]/95 backdrop-blur-md rounded-2xl p-3.5 text-left shadow-[10px_10px_22px_rgba(163,177,198,0.65),-6px_-6px_14px_#ffffff] border border-white pointer-events-none ${alignClass}`}
                          >
                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-300/60">
                              <span className="font-mono font-bold text-[11px] text-slate-600">
                                {formattedDate}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyle}`}
                              >
                                {statusLabel}
                              </span>
                            </div>

                            <div className="py-2">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Giá ghi nhận
                              </p>
                              <p className="text-base font-black text-slate-800 font-mono tracking-tight">
                                {price.toLocaleString('vi-VN')} đ
                              </p>
                            </div>

                            <div className="space-y-1 pt-1.5 border-t border-slate-300/60 text-[11px]">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-500">So với đáy:</span>
                                <span
                                  className={`font-mono font-bold ${
                                    diffVsLow === 0 ? 'text-emerald-600' : 'text-amber-700'
                                  }`}
                                >
                                  {diffVsLow === 0
                                    ? 'Mức thấp nhất'
                                    : `+${pctVsLow.toFixed(1)}% (+${formatCompactPrice(diffVsLow)})`}
                                </span>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-slate-500">So với TB 90N:</span>
                                <span
                                  className={`font-mono font-bold ${
                                    diffVsAvg <= 0 ? 'text-emerald-600' : 'text-rose-600'
                                  }`}
                                >
                                  {diffVsAvg === 0
                                    ? 'Bằng TB'
                                    : `${diffVsAvg > 0 ? '+' : ''}${pctVsAvg.toFixed(1)}% (${
                                        diffVsAvg > 0 ? '+' : '-'
                                      }${formatCompactPrice(Math.abs(diffVsAvg))})`}
                                </span>
                              </div>

                              {diffPrev !== null && (
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-500">Kỳ trước:</span>
                                  <span
                                    className={`font-mono font-bold ${
                                      diffPrev < 0
                                        ? 'text-emerald-600'
                                        : diffPrev > 0
                                        ? 'text-rose-600'
                                        : 'text-slate-500'
                                    }`}
                                  >
                                    {diffPrev === 0
                                      ? 'Không đổi'
                                      : `${diffPrev > 0 ? '▲ +' : '▼ -'}${formatCompactPrice(
                                          Math.abs(diffPrev)
                                        )}`}
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* TOOLTIP DIAMOND ARROW */}
                            <div
                              className={`absolute top-full -mt-1.5 w-3 h-3 bg-[#eef2f7] border-r border-b border-white rotate-45 ${arrowClass}`}
                            />
                          </div>
                        )}

                        <div
                          className={`h-28 w-full bg-[#eef2f7] rounded-xl p-1 flex items-end justify-center transition-all ${
                            isActive
                              ? 'shadow-[inset_3px_3px_6px_#c3cddb,inset_-3px_-3px_6px_#ffffff] ring-2 ring-amber-400/70'
                              : 'shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff]'
                          }`}
                        >
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className={`w-full rounded-lg transition-all duration-200 ${
                              isActive ? 'brightness-105 scale-[1.03]' : ''
                            } ${
                              isPeak
                                ? 'bg-rose-500 shadow-[2px_2px_6px_rgba(239,68,68,0.5)]'
                                : isValley
                                ? 'bg-emerald-500 shadow-[2px_2px_6px_rgba(16,185,129,0.5)]'
                                : 'bg-amber-400 shadow-[2px_2px_6px_rgba(245,158,11,0.4)]'
                            }`}
                          />
                        </div>
                        <span
                          className={`font-mono text-[10px] truncate w-full transition-colors ${
                            isActive ? 'text-amber-600 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {String(item.date || '').slice(5)}
                        </span>
                        <span
                          className={`font-mono font-bold text-[10px] transition-colors ${
                            isActive ? 'text-slate-900' : 'text-slate-700'
                          }`}
                        >
                          {formatCompactPrice(price)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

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
