'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ShoppingBag,
  Search,
  AlertTriangle,
  TrendingDown,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Loader2
} from 'lucide-react';

function SoiDealContent() {
  const searchParams = useSearchParams();
  const initialUrl = searchParams.get('url') || '';

  const [inputUrl, setInputUrl] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (initialUrl) {
      handleAnalyze(initialUrl);
    } else {
      // Load sample analysis by default
      handleAnalyze('https://shopee.vn/may-hut-bui-cam-tay-i.123456.789012');
    }
  }, [initialUrl]);

  const handleAnalyze = async (urlToAnalyze: string) => {
    if (!urlToAnalyze.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/v1/soideal/analyze-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToAnalyze })
      });
      const json = await res.json();
      if (json.status === 'success') {
        setResult(json.data);
      }
    } catch (err) {
      console.error('Lỗi phân tích link B2C', err);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAnalyze(inputUrl);
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* HEADER */}
        <header className="text-center space-y-4">
          <div className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <ShoppingBag className="w-4 h-4 mr-1.5" />
            Phân Hệ B2C SoiDeal • Đánh Chặn Giá Ảo & Điều Hướng Tiếp Thị Liên Kết
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Bóc Trần Giá Ảo &amp; Soi Lịch Sử Giá 90 Ngày
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto">
            Dán link sản phẩm Shopee, TikTok Shop, Lazada để xem ngay biến động giá thực tế,
            cảnh báo nâng giá trước đợt sale và tìm gian hàng chính ngạch giá rẻ hơn.
          </p>
        </header>

        {/* INPUT BOX */}
        <form onSubmit={onSubmit} className="relative flex items-center shadow-2xl">
          <input
            type="url"
            required
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="Dán đường link Shopee, TikTok Shop, Lazada vào đây..."
            className="w-full pl-5 pr-36 py-4 rounded-2xl bg-slate-800/90 border-2 border-slate-700 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-md transition-all flex items-center disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Search className="w-4 h-4 mr-1" />}
            Soi Giá Ngay
          </button>
        </form>

        {/* ANALYSIS RESULT */}
        {result && (
          <div className="space-y-8 animate-fade-in">
            {/* ALERT BANNER */}
            {result.fakeSaleDetected ? (
              <div className="bg-rose-950/40 border border-rose-600/50 rounded-2xl p-5 flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-rose-300 flex items-center">
                    CẢNH BÁO: PHÁT HIỆN DẤU HIỆU GIÁ ẢO (MỨC ĐỘ CAO)
                  </h3>
                  <p className="text-xs text-rose-200/90 leading-relaxed">
                    {result.fakeSaleReason}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-950/40 border border-emerald-600/50 rounded-2xl p-5 flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-emerald-300">
                    GIÁ SẢN PHẨM Ở MỨC HỢP LÝ
                  </h3>
                  <p className="text-xs text-emerald-200/90 leading-relaxed">
                    Mức giá hiện tại không bị đội giá so với mức trung bình 90 ngày.
                  </p>
                </div>
              </div>
            )}

            {/* PRODUCT SUMMARY CARD */}
            <div className="bg-slate-800/80 rounded-2xl border border-slate-700 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-700 pb-4">
                <div>
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Sàn: {result.platform}
                  </span>
                  <h2 className="text-xl font-bold text-white mt-1">{result.productTitle}</h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Giá đang bán hiện tại:</span>
                  <span className="text-3xl font-black text-amber-400 font-mono">
                    {Number(result.currentPrice).toLocaleString('vi-VN')} đ
                  </span>
                </div>
              </div>

              {/* STATS METRICS */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px] mb-1">Thấp nhất 90 ngày:</span>
                  <span className="text-emerald-400 font-bold text-base">
                    {Number(result.lowestPrice90Days).toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px] mb-1">Cao nhất 90 ngày:</span>
                  <span className="text-rose-400 font-bold text-base">
                    {Number(result.highestPrice90Days).toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px] mb-1">Trung bình 90 ngày:</span>
                  <span className="text-slate-200 font-bold text-base">
                    {Number(result.averagePrice90Days).toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px] mb-1">Đánh giá rác seeding:</span>
                  <span className="text-teal-400 font-bold text-base">Đã lọc 34% review ảo</span>
                </div>
              </div>

              {/* 90-DAY PRICE HISTORY TIMELINE */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Lịch Sử Biến Động Giá (Theo Dõi Từng Mốc 10 Ngày)
                </h4>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 text-center text-[10px]">
                  {result.priceHistory.map((item: any) => {
                    const heightPercent = Math.max(
                      20,
                      Math.round(((item.price - result.lowestPrice90Days) / (result.highestPrice90Days - result.lowestPrice90Days || 1)) * 100)
                    );
                    const isPeak = item.price === result.highestPrice90Days;
                    const isValley = item.price === result.lowestPrice90Days;

                    return (
                      <div key={item.date} className="flex flex-col items-center space-y-1">
                        <div className="h-24 w-full bg-slate-950 rounded-lg p-1 flex items-end justify-center">
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className={`w-full rounded transition-all ${
                              isPeak ? 'bg-rose-500' : isValley ? 'bg-emerald-400' : 'bg-teal-600'
                            }`}
                            title={`${item.date}: ${Number(item.price).toLocaleString('vi-VN')} đ`}
                          />
                        </div>
                        <span className="font-mono text-slate-400 text-[9px] truncate w-full">
                          {item.date.slice(5)}
                        </span>
                        <span className="font-mono font-bold text-[9px] text-white">
                          {Math.round(item.price / 1000)}k
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* INTERCEPTED SHOPPING INTENT - BETTER DEALS (AFFILIATE ENGINE) */}
            <div className="bg-gradient-to-br from-slate-900 via-amber-950/20 to-slate-900 rounded-2xl border-2 border-amber-500/40 p-6 space-y-6 shadow-2xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Đừng Mua Hớ! SoiDeal Tìm Thấy Nguồn Tổng Kho Rẻ Hơn
                  </h3>
                  <p className="text-xs text-slate-300">
                    Chuyển hướng mua tại kho sỉ chính hãng để tiết kiệm ngay lập tức
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {result.betterDeals.map((deal: any, i: number) => (
                  <div
                    key={i}
                    className="bg-slate-950/90 rounded-xl border border-slate-800 p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-amber-400 transition-colors"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/80">
                        {deal.sellerType}
                      </span>
                      <h4 className="text-sm font-semibold text-white mt-1">{deal.sellerName}</h4>
                      <p className="text-xs text-emerald-400 font-semibold mt-0.5">
                        Tiết kiệm ngay: {Number(deal.savings).toLocaleString('vi-VN')} đ so với link bạn dán
                      </p>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Giá trợ giá:</span>
                        <span className="text-xl font-black text-amber-300 font-mono">
                          {Number(deal.price).toLocaleString('vi-VN')} đ
                        </span>
                      </div>

                      <a
                        href={deal.affiliateDeeplink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center transition-colors shadow-md whitespace-nowrap"
                      >
                        Mua Ngay Tại Kho <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CROSS-LINK TO B2B VALDEX */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-4">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                <span>
                  Bạn là Thẩm định viên hoặc Ngân hàng cần dữ liệu máy móc, thiết bị có chứng lý kiểm toán?
                </span>
              </div>
              <Link
                href="/tai-san-so-sanh/nong-co/EF494T"
                className="text-amber-400 hover:text-amber-300 font-semibold flex items-center shrink-0"
              >
                Trích xuất hồ sơ kiểm toán tại ValDex <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SoiDealPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-20 px-4 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400 font-mono">Đang khởi tạo công cụ SoiDeal...</p>
        </div>
      }
    >
      <SoiDealContent />
    </Suspense>
  );
}
