'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { BrandLogo } from './BrandLogo';
import { UserNavMenu } from './UserNavMenu';
import { Search, ShieldCheck, Bookmark, LayoutDashboard } from 'lucide-react';

export function Navbar() {
  const { isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#eef2f7] shadow-[0_4px_16px_rgba(209,217,230,0.6)] border-b border-white/60">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-[64px] py-2.5 flex items-center justify-between gap-2 sm:gap-4">
        {/* BRAND LOGO 3D & SLOGAN */}
        <div className="flex items-center space-x-3 sm:space-x-6 min-w-0">
          <BrandLogo size="md" />

          {/* MAIN 3 CORE PILLARS */}
          <nav className="hidden lg:flex items-center space-x-2 pl-4 border-l border-[#d1d9e6] text-xs font-bold">
            <Link
              href="/so-gia"
              className="px-3.5 py-2 rounded-xl text-slate-700 hover:text-amber-600 hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] transition-all flex items-center"
            >
              <Search className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
              Tìm Kiếm Nguồn
            </Link>

            <Link
              href="/saved-sources"
              className="px-3.5 py-2 rounded-xl text-slate-600 hover:text-amber-600 hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] transition-all flex items-center"
            >
              <Bookmark className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
              Nguồn Đã Lưu &amp; Giám Sát Giá
            </Link>

            <Link
              href="/tai-san-so-sanh/nong-co/EF494T"
              className="px-3.5 py-2 rounded-xl text-slate-600 hover:text-amber-600 hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] transition-all flex items-center"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-teal-600" />
              Phân Hệ Thẩm Định Giá
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                className="px-3 py-2 rounded-xl text-amber-700 bg-amber-50/80 hover:bg-amber-100 hover:shadow-[3px_3px_7px_#d1d9e6,-3px_-3px_7px_#ffffff] transition-all flex items-center font-bold"
              >
                <LayoutDashboard className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                Quản Trị
              </Link>
            )}
          </nav>
        </div>

        {/* RIGHT: 3D AUDIO TOGGLE & 3D USER ICON DROPDOWN MENU */}
        <UserNavMenu />
      </div>
    </header>
  );
}
