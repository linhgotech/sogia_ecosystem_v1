import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Scale, ShoppingBag } from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-800 flex items-center justify-center shadow-lg shadow-teal-900/30 group-hover:scale-105 transition-transform">
              <Scale className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-white group-hover:text-amber-400 transition-colors">
                HỆ SINH THÁI SO GIÁ
              </span>
              <span className="block text-[10px] font-mono tracking-widest text-teal-400 uppercase">
                NEXUS-VAL INTELLIGENCE
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-1 pl-4 border-l border-slate-800 text-sm">
            <Link
              href="/tai-san-so-sanh/nong-co/EF494T"
              className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors flex items-center"
            >
              <ShieldCheck className="w-4 h-4 mr-1.5 text-teal-400" />
              B2B ValDex (Chuẩn TĐG 08)
            </Link>
            <Link
              href="/soi-gia"
              className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors flex items-center"
            >
              <ShoppingBag className="w-4 h-4 mr-1.5 text-amber-400" />
              B2C SoiDeal (Soi Giá Ảo)
            </Link>
          </nav>
        </div>

        <div className="flex items-center space-x-3">
          <div className="hidden lg:flex items-center px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-2" />
            Mã ngành 6311 - Thuế GTGT 0%
          </div>
          <Link
            href="/tai-san-so-sanh/nong-co/EF494T"
            className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors shadow-md"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1 text-slate-950" />
            Tra cứu B2B Ngay
          </Link>
        </div>
      </div>
    </header>
  );
}
