'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { ProofOfTruthModal } from '@/components/common/ProofOfTruthModal';
import { OtpModal } from '@/components/common/OtpModal';
import ConfirmModal, { ConfirmProgress } from '@/components/common/ConfirmModal';
import SystemToast, { ToastMessage } from '@/components/common/SystemToast';
import PaginationBar from '@/components/common/PaginationBar';
import {
  Bookmark,
  ExternalLink,
  ShieldCheck,
  TrendingDown,
  Trash2,
  Tag,
  Building2,
  Car,
  Bike,
  Wrench,
  Smartphone,
  ShoppingBag,
  Bell,
  Search,
  ArrowRight,
  Plus,
  CheckSquare,
  Square,
} from 'lucide-react';

export default function SavedSourcesPage() {
  const { isAuthenticated, token, loginWithDemo } = useAuth();
  const [savedSources, setSavedSources] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showOtpModal, setShowOtpModal] = useState<boolean>(false);
  const [selectedProofItem, setSelectedProofItem] = useState<any | null>(null);

  // Multi-select & System Modal / Progress states
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean;
    mode: 'single' | 'bulk';
    targetId?: string;
    targetName?: string;
  }>({ isOpen: false, mode: 'single' });
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteProgress, setDeleteProgress] = useState<ConfirmProgress | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Independent Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://sogia-ecosystem-api.onrender.com';

  const categories = [
    { id: 'ALL', name: 'Tất Cả Nguồn', icon: Bookmark },
    { id: 'bat-dong-san', name: 'Bất Động Sản', icon: Building2 },
    { id: 'xe-o-to', name: 'Xe Ô Tô', icon: Car },
    { id: 'xe-may', name: 'Xe Máy', icon: Bike },
    { id: 'may-moc-thiet-bi', name: 'Máy Móc Cơ Giới', icon: Wrench },
    { id: 'dien-tu-cong-nghe', name: 'Công Nghệ', icon: Smartphone },
    { id: 'hang-tieu-dung', name: 'Tiêu Dùng', icon: ShoppingBag },
  ];

  const fetchSavedSources = async () => {
    setIsLoading(true);
    try {
      if (token) {
        const res = await fetch(`${API_BASE}/api/v1/user/saved-sources`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();
        if (res.ok && json.status === 'success') {
          setSavedSources(json.data.savedSources || []);
          return;
        }
      }

      // Fallback demo data
      setSavedSources([
        {
          id: 'save-demo-01',
          evidence_id: 'ev-bds-vh-01',
          product_name: 'Căn Hộ Vinhomes Grand Park 2PN 68m2 Sổ Hồng Riêng',
          category_id: 'bat-dong-san',
          seller_name: 'Đại Lý F1 Vinhomes & CĐT',
          source_url: 'https://batdongsan.com.vn/can-ho-vinhomes-grand-park',
          saved_price: 2450000000,
          current_price: 2450000000,
          user_notes: 'Đã gọi ban quản lý check pháp lý: Sổ hồng sở hữu lâu dài, view công viên 36ha.',
          tags: ['Bất Động Sản', 'Chung Cư', 'Đã Kiểm Chứng'],
          alert_on_price_change: true,
          provenance_score: 98,
          sha256_proof: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          saved_at: '2026-11-09T14:20:00Z',
        },
        {
          id: 'save-demo-02',
          evidence_id: 'ev-car-cross-01',
          product_name: 'Toyota Corolla Cross 1.8V 2023 Siêu Lướt 15.000km',
          category_id: 'xe-o-to',
          seller_name: 'Toyota Sure Xe Cũ Chính Hãng',
          source_url: 'https://xe.chotot.com/toyota-corolla-cross-2023',
          saved_price: 785000000,
          current_price: 770000000,
          user_notes: 'Lịch sử bảo dưỡng hãng đầy đủ 100%, sơn zin 98%, bao test hãng.',
          tags: ['Xe Ô Tô', 'Toyota Cross', 'Bao Test Hãng'],
          alert_on_price_change: true,
          provenance_score: 95,
          sha256_proof: 'c2e4f8d9b1a03456789abcdef0123456789abcdef0123456789abcdef0123456',
          saved_at: '2026-11-10T09:15:00Z',
        },
        {
          id: 'save-demo-03',
          evidence_id: 'ev-moto-sh-01',
          product_name: 'Honda SH 160i Phanh ABS 2024 Bản Thể Thao Xám Xi Măng',
          category_id: 'xe-may',
          seller_name: 'Hệ Thống HEAD Phát Tiến',
          source_url: 'https://www.honda.com.vn/xe-may/san-pham/sh-160i',
          saved_price: 104000000,
          current_price: 102500000,
          user_notes: 'Bao gồm giấy tờ lăn bánh TP.HCM, tặng gói bảo hiểm cứu hộ 2 năm.',
          tags: ['Xe Máy', 'Honda SH', 'HEAD Chính Hãng'],
          alert_on_price_change: true,
          provenance_score: 99,
          sha256_proof: 'f4b2a198fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b8999',
          saved_at: '2026-11-10T11:00:00Z',
        },
      ]);
    } catch {
      // Local fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedSources();
  }, [token, isAuthenticated]);

  const filteredSources = useMemo(() => {
    let list = [...savedSources];
    if (selectedCategory !== 'ALL') {
      list = list.filter((item) => item.category_id === selectedCategory);
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (item) =>
          item.product_name.toLowerCase().includes(q) ||
          item.seller_name.toLowerCase().includes(q) ||
          (item.user_notes && item.user_notes.toLowerCase().includes(q))
      );
    }
    return list;
  }, [selectedCategory, searchTerm, savedSources]);

  // Reset về trang 1 khi thay đổi bộ lọc
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [selectedCategory, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredSources.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedSources = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredSources.slice(start, start + pageSize);
  }, [filteredSources, safePage, pageSize]);

  const pageIds = paginatedSources.map((item) => item.id);
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectPage = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const openSingleDeleteModal = (item: any) => {
    setDeleteProgress(null);
    setDeleteDialog({
      isOpen: true,
      mode: 'single',
      targetId: item.id,
      targetName: item.product_name,
    });
  };

  const openBulkDeleteModal = () => {
    if (selectedIds.length === 0) return;
    setDeleteProgress({
      current: 0,
      total: selectedIds.length,
      label: `Sẵn sàng xóa ${selectedIds.length} nguồn đã chọn`,
    });
    setDeleteDialog({
      isOpen: true,
      mode: 'bulk',
    });
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      if (deleteDialog.mode === 'single' && deleteDialog.targetId) {
        const targetId = deleteDialog.targetId;
        setDeleteProgress({ current: 0, total: 1, label: 'Đang xóa nguồn khỏi hệ thống...' });
        if (token) {
          try {
            await fetch(`${API_BASE}/api/v1/user/saved-sources/${targetId}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            });
          } catch {
            // fallback local removal
          }
        }
        setDeleteProgress({ current: 1, total: 1, label: 'Đã xóa hoàn tất!' });
        await new Promise((r) => setTimeout(r, 180));
        setSavedSources((prev) => prev.filter((item) => item.id !== targetId));
        setSelectedIds((prev) => prev.filter((id) => id !== targetId));
        setDeleteDialog({ isOpen: false, mode: 'single' });
        setToast({
          type: 'success',
          title: 'Đã xóa nguồn',
          message: 'Đã gỡ nguồn tin cậy khỏi danh mục theo dõi.',
        });
      } else if (deleteDialog.mode === 'bulk' && selectedIds.length > 0) {
        const idsToDelete = [...selectedIds];
        const total = idsToDelete.length;
        const batchSize = total <= 6 ? 1 : Math.ceil(total / 5);
        let processed = 0;

        for (let i = 0; i < total; i += batchSize) {
          const chunk = idsToDelete.slice(i, i + batchSize);
          if (token) {
            try {
              await fetch(`${API_BASE}/api/v1/user/saved-sources/bulk-delete`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ ids: chunk }),
              });
            } catch {
              // ignore network fallback
            }
          }
          processed += chunk.length;
          setDeleteProgress({
            current: processed,
            total,
            label:
              processed >= total
                ? 'Đã hoàn tất xóa toàn bộ nguồn đã chọn!'
                : `Đang xóa đồng bộ (${processed}/${total})...`,
          });
          await new Promise((r) => setTimeout(r, 140));
        }

        await new Promise((r) => setTimeout(r, 220));
        setSavedSources((prev) => prev.filter((item) => !idsToDelete.includes(item.id)));
        setSelectedIds([]);
        setDeleteDialog({ isOpen: false, mode: 'bulk' });
        setToast({
          type: 'success',
          title: 'Xóa nhiều nguồn thành công',
          message: `Đã xóa ${total} nguồn khỏi danh mục theo dõi của bạn.`,
        });
      }
    } finally {
      setIsDeleting(false);
      setDeleteProgress(null);
    }
  };

  // NẾU CHƯA ĐĂNG NHẬP
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-12 max-w-lg mx-auto">
        <div className="w-full bg-[#eef2f7] rounded-[28px] p-8 sm:p-10 shadow-[10px_10px_24px_#d1d9e6,-10px_-10px_24px_#ffffff] text-center space-y-6 border border-white/50">
          <div className="w-16 h-16 rounded-full bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] flex items-center justify-center text-amber-500 mx-auto">
            <Bookmark className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-800 tracking-tight">
              NGUỒN TIN CẬY ĐÃ LƯU CỦA BẠN
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Vui lòng xác thực tài khoản qua Gmail/Email OTP hoặc đăng nhập để lưu trữ và nhận cảnh báo biến động giá từ các nguồn bất động sản, ô tô, xe máy chính xác thực tế.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => setShowOtpModal(true)}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_12px_rgba(245,158,11,0.4),-4px_-4px_12px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)] transition-all flex items-center justify-center"
            >
              <ShieldCheck className="w-4 h-4 mr-2" />
              Đăng Nhập / Nhận Mã OTP Gmail
            </button>

            <button
              type="button"
              onClick={() => loginWithDemo('user')}
              className="w-full py-3 px-4 rounded-xl font-semibold text-xs text-slate-600 bg-[#eef2f7] shadow-[3px_3px_8px_#d1d9e6,-3px_-3px_8px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
            >
              Trải Nghiệm Nhanh Bằng Tài Khoản Demo
            </button>
          </div>
        </div>

        <OtpModal
          isOpen={showOtpModal}
          onClose={() => setShowOtpModal(false)}
          onSuccess={() => fetchSavedSources()}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
      <SystemToast toast={toast} onClose={() => setToast(null)} />

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold text-amber-600 bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]">
            <Bookmark className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
            NGUỒN ĐÃ LƯU &amp; GIÁM SÁT BIẾN ĐỘNG GIÁ
          </div>
        </div>

        <Link
          href="/so-gia"
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_10px_rgba(245,158,11,0.4),-4px_-4px_10px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>So Giá Nguồn Mới</span>
        </Link>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="bg-[#eef2f7] rounded-[24px] p-4 sm:p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border border-white/50 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((c) => {
            const Icon = c.icon;
            const isSelected = selectedCategory === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.id)}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isSelected
                    ? 'text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_7px_rgba(245,158,11,0.4),-3px_-3px_7px_#ffffff]'
                    : 'text-slate-600 bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] hover:text-slate-900 active:shadow-[inset_1px_1px_3px_#d1d9e6]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm nhanh trong các nguồn đã lưu theo tên tài sản, đơn vị bán hoặc ghi chú cá nhân..."
            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#eef2f7] text-slate-800 placeholder-slate-400 text-xs font-medium focus:outline-none shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff]"
          />
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* BULK ACTION TOOLBAR */}
      {filteredSources.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#eef2f7] rounded-2xl px-4 py-3 shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] border border-white/50">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleSelectPage}
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-amber-600 px-3 py-1.5 rounded-xl bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] transition-all"
            >
              {allOnPageSelected ? (
                <CheckSquare className="w-4 h-4 text-amber-500" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              <span>{allOnPageSelected ? 'Bỏ chọn trang này' : 'Chọn tất cả trang này'}</span>
            </button>

            <span className="text-xs font-mono text-slate-500">
              Đã chọn: <strong className="text-amber-600">{selectedIds.length}</strong> nguồn
            </span>
          </div>

          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={openBulkDeleteModal}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition-all ${
              selectedIds.length > 0
                ? 'text-white bg-gradient-to-r from-rose-500 to-red-600 shadow-[3px_3px_8px_rgba(244,63,94,0.35),-3px_-3px_8px_#ffffff] hover:from-rose-600 hover:to-red-700'
                : 'text-slate-400 bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] cursor-not-allowed'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa Nhiều Nguồn ({selectedIds.length})</span>
          </button>
        </div>
      )}

      {/* SOURCES LIST */}
      {isLoading ? (
        <div className="p-8 text-center text-xs font-semibold text-slate-500 bg-[#eef2f7] rounded-[24px] shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff]">
          Đang tải danh sách nguồn theo dõi...
        </div>
      ) : filteredSources.length === 0 ? (
        <div className="text-center py-16 bg-[#eef2f7] rounded-[24px] shadow-[inset_3px_3px_8px_#d1d9e6,inset_-3px_-3px_8px_#ffffff] p-8 space-y-4">
          <Bookmark className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">Chưa có nguồn tin cậy nào phù hợp</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Hãy bắt đầu tìm kiếm so sánh giá đa ngành trên hệ thống và nhấn biểu tượng &quot;Lưu Nguồn&quot; để quản lý tại đây.
          </p>
          <Link
            href="/so-gia"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold text-amber-600 bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6]"
          >
            <span>Khám phá công cụ So Giá</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4">
            {paginatedSources.map((item) => {
              const hasDropped = item.current_price < item.saved_price;
              const diff = item.saved_price - item.current_price;
              const isChecked = selectedIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={`bg-[#eef2f7] rounded-2xl p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border transition-all hover:shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] space-y-4 ${
                    isChecked ? 'border-amber-400 ring-2 ring-amber-300/40' : 'border-white/50'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleSelectId(item.id)}
                        aria-label={isChecked ? `Bỏ chọn ${item.product_name}` : `Chọn ${item.product_name}`}
                        className="mt-1 w-8 h-8 rounded-xl bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] flex items-center justify-center shrink-0 transition-transform active:scale-95"
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-amber-500" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                            {item.category_id}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center">
                            <ShieldCheck className="w-3 h-3 mr-1" />
                            Trust Score: {item.provenance_score || 95}/100
                          </span>
                          {item.alert_on_price_change && (
                            <span className="text-[10px] font-semibold text-slate-500 flex items-center">
                              <Bell className="w-3 h-3 mr-0.5 text-amber-500" />
                              Giám sát giá: BẬT
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-slate-800">{item.product_name}</h3>
                        <p className="text-xs text-slate-500">
                          Đơn vị phân phối: <strong className="text-slate-700">{item.seller_name}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="text-left md:text-right shrink-0 pl-11 md:pl-0">
                      <span className="text-[10px] text-slate-400 block font-medium">Giá lúc lưu nguồn:</span>
                      <div className="text-xl font-black font-mono text-slate-800">
                        {Number(item.current_price).toLocaleString('vi-VN')} đ
                      </div>
                      {hasDropped && (
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center md:justify-end">
                          <TrendingDown className="w-3.5 h-3.5 mr-0.5" />
                          Giảm {diff.toLocaleString('vi-VN')} đ so với ban đầu
                        </span>
                      )}
                    </div>
                  </div>

                  {/* USER PERSONAL NOTES & TAGS */}
                  <div className="p-3 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] text-xs space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="text-slate-400 font-semibold text-[11px] shrink-0">Ghi chú cá nhân:</span>
                      <span className="text-slate-700 italic">{item.user_notes || 'Chưa có ghi chú.'}</span>
                    </div>

                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <Tag className="w-3 h-3 text-slate-400 mr-0.5" />
                        {item.tags.map((tag: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/70 text-slate-600 shadow-[1px_1px_2px_#d1d9e6]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* BOTTOM ACTIONS */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-200/60">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedProofItem({
                          productName: item.product_name,
                          sellerName: item.seller_name,
                          sellerType: item.category_id,
                          price: item.current_price,
                          sourceUrl: item.source_url,
                          provenanceScore: item.provenance_score,
                          sha256Proof: item.sha256_proof,
                        })
                      }
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#eef2f7] shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff] active:shadow-[inset_1px_1px_2px_#d1d9e6]"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Xem Chứng Lý SHA-256</span>
                    </button>

                    <div className="flex items-center gap-3">
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_7px_rgba(245,158,11,0.4),-3px_-3px_7px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all flex items-center gap-1.5"
                      >
                        <span>Mở Nguồn Gốc</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => openSingleDeleteModal(item)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 bg-[#eef2f7] shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff] active:shadow-[inset_1px_1px_2px_#d1d9e6] transition-all"
                        title="Xóa khỏi danh mục"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <PaginationBar
            currentPage={safePage}
            pageSize={pageSize}
            totalItems={filteredSources.length}
            pageSizeOptions={[5, 10, 20, 50]}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
          />
        </div>
      )}

      {/* PROOF OF TRUTH MODAL */}
      {selectedProofItem && (
        <ProofOfTruthModal
          isOpen={!!selectedProofItem}
          onClose={() => setSelectedProofItem(null)}
          productName={selectedProofItem.productName}
          sellerName={selectedProofItem.sellerName}
          sellerType={selectedProofItem.sellerType}
          price={selectedProofItem.price}
          sourceUrl={selectedProofItem.sourceUrl}
          provenanceScore={selectedProofItem.provenanceScore}
          sha256Proof={selectedProofItem.sha256Proof}
        />
      )}

      {/* SYSTEM CONFIRM MODAL + PROGRESS BAR */}
      <ConfirmModal
        isOpen={deleteDialog.isOpen}
        title={
          deleteDialog.mode === 'bulk'
            ? `Xóa ${selectedIds.length} Nguồn Đã Chọn`
            : 'Xóa Nguồn Theo Dõi'
        }
        message={
          deleteDialog.mode === 'bulk'
            ? `Bạn có chắc muốn xóa ${selectedIds.length} nguồn tin cậy đang chọn khỏi danh mục giám sát giá?`
            : `Bạn có chắc muốn xóa "${deleteDialog.targetName || 'nguồn tin cậy này'}" khỏi danh mục theo dõi?`
        }
        confirmText={deleteDialog.mode === 'bulk' ? `Xóa ${selectedIds.length} Nguồn` : 'Xóa Nguồn'}
        cancelText="Hủy bỏ"
        variant="danger"
        isLoading={isDeleting}
        progress={deleteProgress}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setDeleteDialog({ isOpen: false, mode: 'single' });
            setDeleteProgress(null);
          }
        }}
      />
    </div>
  );
}
