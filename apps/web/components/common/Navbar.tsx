'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Scale, Search, ShieldCheck, User, LogOut, LayoutDashboard, Sparkles, Bookmark } from 'lucide-react';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#eef2f7] shadow-[0_4px_16px_rgba(209,217,230,0.6)] border-b border-white/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between">
        {/* BRAND LOGO */}
        <div className="flex items-center space-x-6">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-2xl bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] flex items-center justify-center group-hover:shadow-[inset_2px_2px_5px_#d1d9e6] transition-all">
              <Scale className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-800 group-hover:text-amber-600 transition-colors">
                HỆ SINH THÁI SO GIÁ
              </span>
              <span className="block text-[10px] font-mono tracking-widest text-slate-400 uppercase font-semibold">
                SOGIA INTELLIGENCE
              </span>
            </div>
          </Link>

          {/* MAIN NAV LINKS */}
          <nav className="hidden md:flex items-center space-x-2 pl-4 border-l border-[#d1d9e6] text-xs font-bold">
            <Link
              href="/"
              className="px-3.5 py-2 rounded-xl text-slate-600 hover:text-amber-600 hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] transition-all"
            >
              Trang Chủ
            </Link>

            <Link
              href="/so-gia"
              className="px-3.5 py-2 rounded-xl text-slate-700 hover:text-amber-600 hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] transition-all flex items-center"
            >
              <Search className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
              So Giá Thông Minh (5-7 Nguồn)
            </Link>

            <Link
              href="/saved-sources"
              className="px-3.5 py-2 rounded-xl text-slate-600 hover:text-amber-600 hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] transition-all flex items-center"
            >
              <Bookmark className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
              Nguồn Đã Lưu
            </Link>

            <Link
              href="/tai-san-so-sanh/nong-co/EF494T"
              className="px-3.5 py-2 rounded-xl text-slate-600 hover:text-amber-600 hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] transition-all flex items-center"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-teal-600" />
              Thẩm Định Giá B2B
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                className="px-3.5 py-2 rounded-xl text-amber-700 bg-amber-50/80 hover:bg-amber-100 hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] transition-all flex items-center font-bold"
              >
                <LayoutDashboard className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                Quản Trị Admin
              </Link>
            )}
          </nav>
        </div>

        {/* RIGHT: AUTH STATE BUTTONS */}
        <div className="flex items-center space-x-3">
          {isAuthenticated && user ? (
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex items-center space-x-2 bg-[#eef2f7] px-3 py-1.5 rounded-xl shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]">
                <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-xs">
                  {user.full_name[0]}
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-800 block leading-tight">
                    {user.full_name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono font-semibold">
                    {user.role}
                  </span>
                </div>
              </div>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="p-2 rounded-xl bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] text-slate-700 hover:text-amber-600 transition-all"
                  title="Dashboard Quản Trị"
                >
                  <LayoutDashboard className="w-4 h-4 text-amber-500" />
                </Link>
              )}

              <button
                type="button"
                onClick={logout}
                className="p-2 rounded-xl bg-[#eef2f7] shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] text-slate-600 hover:text-rose-600 transition-all flex items-center"
                title="Đăng xuất"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2.5">
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-[#eef2f7] shadow-[3px_3px_8px_#d1d9e6,-3px_-3px_8px_#ffffff] hover:text-amber-600 active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
              >
                Đăng Nhập
              </Link>

              <Link
                href="/register"
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all"
              >
                Đăng Ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
