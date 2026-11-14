'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { isSoundEnabled, setSoundEnabled } from '@/lib/audio-chime';
import {
  User as UserIcon,
  Volume2,
  VolumeX,
  LogOut,
  LogIn,
  UserPlus,
  Bookmark,
  Search,
  LayoutDashboard,
  Edit3,
  ShieldCheck,
  CheckCircle2,
  X,
  Phone,
  Mail,
  Loader2,
  AlertCircle
} from 'lucide-react';

export function UserNavMenu() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, logout, updateProfile } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Form edit profile state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const menuRef = useRef<HTMLDivElement>(null);

  // Sync sound state
  useEffect(() => {
    setSoundOn(isSoundEnabled());
    const handler = (e: any) => {
      setSoundOn(e.detail?.enabled ?? true);
    };
    window.addEventListener('sogia_sound_changed', handler);
    return () => window.removeEventListener('sogia_sound_changed', handler);
  }, []);

  // Sync edit form with user data
  useEffect(() => {
    if (user) {
      setEditName(user.full_name || '');
      setEditPhone(user.phone || '');
    }
  }, [user]);

  // Click outside to close menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    showToast(next ? 'Đã bật âm thanh tính ting' : 'Đã tắt âm thanh');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    setProfileError('');
    setIsSavingProfile(true);
    try {
      const res = await updateProfile({
        full_name: editName.trim(),
        phone: editPhone.trim()
      });
      if (res.success) {
        setShowEditModal(false);
        showToast(res.message || 'Cập nhật thông tin thành công!');
      } else {
        setProfileError(res.message || 'Không thể lưu thay đổi lên Database.');
      }
    } catch {
      setProfileError('Lỗi kết nối máy chủ khi lưu hồ sơ.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="relative flex items-center space-x-2.5 sm:space-x-3" ref={menuRef}>
      {/* 1. ICON ÂM THANH 3D NỔI BẬT (KẾ ICON USER) */}
      <button
        type="button"
        onClick={handleToggleSound}
        className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${
          soundOn
            ? 'bg-[#eef2f7] text-amber-500 shadow-[4px_4px_9px_#d1d9e6,-4px_-4px_9px_#ffffff] border border-amber-300/40 hover:text-amber-600 active:shadow-[inset_2px_2px_4px_#d1d9e6]'
            : 'bg-[#eef2f7] text-slate-400 shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] hover:text-slate-600'
        }`}
        title={soundOn ? 'Âm thanh: ĐANG BẬT (Click để tắt)' : 'Âm thanh: ĐÃ TẮT (Click để bật)'}
        aria-label="Bật tắt âm thanh"
      >
        {soundOn ? (
          <Volume2 className="w-5 h-5 drop-shadow-[0_2px_4px_rgba(245,158,11,0.45)]" />
        ) : (
          <VolumeX className="w-5 h-5" />
        )}
      </button>

      {/* 2. ICON USER 3D NỔI BẬT */}
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        className={`relative w-10 h-10 rounded-2xl flex items-center justify-center transition-all select-none ${
          menuOpen
            ? 'bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] border border-amber-400/60 text-amber-600'
            : 'bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] hover:shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] text-slate-700'
        }`}
        title={isAuthenticated ? `Tài khoản: ${user?.full_name}` : 'Tài khoản người dùng (Menu)'}
        aria-label="Menu người dùng"
      >
        {isAuthenticated ? (
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 text-white font-black text-xs flex items-center justify-center shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
          </div>
        ) : (
          <UserIcon className="w-5 h-5 drop-shadow-[0_2px_3px_rgba(15,23,42,0.2)]" />
        )}

        {/* ACTIVE STATUS DOT */}
        {isAuthenticated && (
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#eef2f7] shadow-[0_1px_3px_rgba(16,185,129,0.5)]" />
        )}
      </button>

      {/* 3. MENU DROPDOWN KHOA HỌC CHUYÊN NGHIỆP */}
      {menuOpen && (
        <div className="absolute right-0 top-full mt-3 w-[min(20rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-[24px] bg-[#eef2f7] p-4 shadow-[8px_8px_22px_#d1d9e6,-8px_-8px_22px_#ffffff] border border-white/70 z-[70] animate-fadeIn space-y-3">
          {/* HEADER PROFILE CARD */}
          {isAuthenticated && user ? (
            <div className="p-3.5 rounded-2xl bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] flex items-center space-x-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-white font-black text-base flex items-center justify-center shrink-0 shadow-[2px_2px_5px_rgba(245,158,11,0.4)]">
                {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-slate-800 truncate block">
                    {user.full_name}
                  </span>
                  {isAdmin && (
                    <span className="text-[9px] font-mono font-black uppercase text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-300">
                      ADMIN
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500 font-mono truncate block">
                  {user.email}
                </span>
                {user.phone && (
                  <span className="text-[10px] text-slate-400 block pt-0.5">
                    {user.phone}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#eef2f7] shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] text-slate-400 flex items-center justify-center shrink-0">
                <UserIcon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-800 block">Khách Vãng Lai</span>
                <span className="text-[11px] text-slate-500 block">
                  Đăng nhập để mở khóa đầy đủ kho sỉ
                </span>
              </div>
            </div>
          )}

          {/* MENU ITEMS LIST */}
          <div className="space-y-1.5 pt-1 text-xs font-bold">
            {isAuthenticated ? (
              <>
                {/* CHỈNH SỬA THÔNG TIN */}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowEditModal(true);
                  }}
                  className="w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-slate-700 hover:text-amber-600 bg-[#eef2f7] hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
                >
                  <Edit3 className="w-4 h-4 text-amber-500" />
                  <span>Chỉnh Sửa Thông Tin</span>
                </button>

                {/* NGUỒN ĐÃ LƯU */}
                <Link
                  href="/saved-sources"
                  onClick={() => setMenuOpen(false)}
                  className="w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-slate-700 hover:text-amber-600 bg-[#eef2f7] hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
                >
                  <Bookmark className="w-4 h-4 text-amber-500" />
                  <span>Nguồn Đã Lưu &amp; Giám Sát Giá</span>
                </Link>

                {/* TÌM KIẾM NGUỒN */}
                <Link
                  href="/so-gia"
                  onClick={() => setMenuOpen(false)}
                  className="w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-slate-700 hover:text-amber-600 bg-[#eef2f7] hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
                >
                  <Search className="w-4 h-4 text-amber-500" />
                  <span>Tìm Kiếm Nguồn So Giá</span>
                </Link>

                {/* ADMIN DASHBOARD (NẾU LÀ ADMIN) */}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-amber-700 hover:text-amber-800 bg-[#eef2f7] hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
                  >
                    <LayoutDashboard className="w-4 h-4 text-amber-600" />
                    <span>Quản Trị Hệ Thống</span>
                  </Link>
                )}

                <div className="border-t border-slate-200/60 my-1" />

                {/* THOÁT */}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                    showToast('Đã đăng xuất thành công.');
                  }}
                  className="w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-rose-600 hover:text-rose-700 bg-[#eef2f7] hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Thoát Tài Khoản</span>
                </button>
              </>
            ) : (
              <>
                {/* ĐĂNG NHẬP */}
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all uppercase tracking-wider text-[11px]"
                >
                  <LogIn className="w-3.5 h-3.5 mr-1" />
                  <span>Đăng Nhập</span>
                </Link>

                {/* ĐĂNG KÝ */}
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-slate-700 bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] hover:text-amber-600 active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all uppercase tracking-wider text-[11px]"
                >
                  <UserPlus className="w-3.5 h-3.5 mr-1 text-amber-500" />
                  <span>Đăng Ký Tài Khoản</span>
                </Link>
              </>
            )}

            {/* ĐIỀU HƯỚNG NHANH TRÊN THIẾT BỊ NHỎ (< 1024px) */}
            <div className="lg:hidden pt-2.5 mt-2 border-t border-[#d1d9e6]/70 space-y-1">
              <div className="px-2 pb-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                Điều Hướng Phân Hệ
              </div>
              <Link
                href="/so-gia"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-[#e5ebf3] hover:text-amber-600 transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Tìm Kiếm Nguồn So Giá</span>
              </Link>
              <Link
                href="/saved-sources"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-[#e5ebf3] hover:text-amber-600 transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Nguồn Đã Lưu &amp; Giám Sát</span>
              </Link>
              <Link
                href="/tai-san-so-sanh/nong-co/EF494T"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-[#e5ebf3] hover:text-teal-700 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>Phân Hệ Thẩm Định Giá</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 4. MODAL CHỈNH SỬA THÔNG TIN (PORTAL RA BODY ĐỂ KHÔNG BỊ HEADER STICKY CHE KHUẤT) */}
      {showEditModal && mounted && createPortal(
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-slate-900/45 backdrop-blur-sm p-3 sm:p-4 animate-fadeIn">
          <div className="min-h-full flex items-center justify-center py-4">
            <div className="w-full max-w-md rounded-[28px] bg-[#eef2f7] p-5 sm:p-7 shadow-[10px_10px_25px_#d1d9e6,-10px_-10px_25px_#ffffff] border border-white/60 space-y-5">
            <div className="flex items-center justify-between pb-1 border-b border-slate-200/60">
              <div className="flex items-center space-x-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center shrink-0">
                  <Edit3 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-black text-slate-800 truncate">
                  Chỉnh Sửa Thông Tin Cá Nhân
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="w-8 h-8 rounded-xl bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] flex items-center justify-center text-slate-500 hover:text-slate-800 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs font-bold text-slate-600">
              {profileError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-start space-x-1.5 font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{profileError}</span>
                </div>
              )}

              {/* HỌ VÀ TÊN */}
              <div className="space-y-1.5">
                <label className="block text-[11px] text-slate-500">Họ và Tên</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#eef2f7] text-slate-800 text-xs font-semibold focus:outline-none shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]"
                  />
                  <UserIcon className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                </div>
              </div>

              {/* SỐ ĐIỆN THOẠI */}
              <div className="space-y-1.5">
                <label className="block text-[11px] text-slate-500">Số Điện Thoại</label>
                <div className="relative">
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="Nhập số điện thoại liên hệ..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#eef2f7] text-slate-800 text-xs font-semibold focus:outline-none shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]"
                  />
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                </div>
              </div>

              {/* EMAIL (READONLY) */}
              <div className="space-y-1.5 opacity-70">
                <label className="block text-[11px] text-slate-500">Email Đăng Nhập (Cố định)</label>
                <div className="relative">
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#eef2f7] text-slate-500 text-xs font-mono shadow-[inset_1px_1px_3px_#d1d9e6] cursor-not-allowed"
                  />
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                </div>
              </div>

              {/* BUTTONS */}
              <div className="flex items-center space-x-3 pt-3">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  {isSavingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSavingProfile ? 'Đang Đồng Bộ...' : 'Lưu Thay Đổi'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] hover:text-slate-800 active:shadow-[inset_1px_1px_3px_#d1d9e6]"
                >
                  Hủy
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* TOAST MESSAGE (PORTAL RA BODY) */}
      {toastMessage && mounted && createPortal(
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[90] max-w-[calc(100vw-2rem)] p-3.5 rounded-2xl bg-slate-800 text-white shadow-[6px_6px_16px_rgba(0,0,0,0.25)] flex items-center gap-2 text-xs font-bold animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>,
        document.body
      )}
    </div>
  );
}
