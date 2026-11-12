import React from 'react';
import Link from 'next/link';
import { BrandLogo } from './BrandLogo';
import { ShieldCheck, Search, Bookmark } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#eef2f7] border-t border-[#d1d9e6]/60 text-slate-500 py-10 px-4 sm:px-6 lg:px-8 mt-16 shadow-[inset_0_4px_12px_rgba(209,217,230,0.5)]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3 md:col-span-1">
          <BrandLogo size="md" />
          <p className="text-xs leading-relaxed text-slate-500 pt-1">
            Hạ tầng so giá chuẩn và thẩm định giá độc lập hàng đầu Việt Nam. Bảo chứng đạo đức thông tin và chứng lý số SHA-256.
          </p>
        </div>

        {/* CỘT 1: TÌM KIẾM NGUỒN */}
        <div>
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-3 flex items-center">
            <Search className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Tìm Kiếm Nguồn
          </h4>
          <ul className="text-xs space-y-2">
            <li>
              <Link href="/so-gia" className="hover:text-amber-600 transition-colors">
                Đồng bộ nguồn hàng uy tín toàn quốc
              </Link>
            </li>
            <li>
              <Link href="/so-gia" className="hover:text-amber-600 transition-colors">
                Bóc tách giá ảo &amp; bẫy giá trả trước
              </Link>
            </li>
            <li>
              <Link href="/so-gia" className="hover:text-amber-600 transition-colors">
                Chứng lý mật mã SHA-256
              </Link>
            </li>
          </ul>
        </div>

        {/* CỘT 2: PHÂN HỆ NGƯỜI DÙNG */}
        <div>
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-3 flex items-center">
            <Bookmark className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Nguồn Đã Lưu &amp; Giám Sát Giá
          </h4>
          <ul className="text-xs space-y-2">
            <li>
              <Link href="/saved-sources" className="hover:text-amber-600 transition-colors">
                Danh mục nguồn đã lưu &amp; Giám sát giá
              </Link>
            </li>
            <li>
              <Link href="/saved-sources" className="hover:text-amber-600 transition-colors">
                Cảnh báo biến động giá tức thì
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-amber-600 transition-colors">
                Xác thực danh tính Gmail OTP 6 số
              </Link>
            </li>
          </ul>
        </div>

        {/* CỘT 3: PHÂN HỆ THẨM ĐỊNH GIÁ */}
        <div>
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-3 flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-teal-600" /> Phân Hệ Thẩm Định Giá
          </h4>
          <ul className="text-xs space-y-2">
            <li>
              <Link href="/tai-san-so-sanh/nong-co/EF494T" className="hover:text-amber-600 transition-colors">
                Hồ sơ tài sản Tiêu chuẩn 08
              </Link>
            </li>
            <li>
              <Link href="/tai-san-so-sanh/nong-co/L5018" className="hover:text-amber-600 transition-colors">
                Mẫu thẩm định máy móc &amp; thiết bị
              </Link>
            </li>
            <li>
              <span className="text-slate-400">
                Thanh toán VietQR SePAY tự động
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-5 border-t border-[#d1d9e6]/50 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400">
        <div>© 2026 SO GIÁ. SO GIÁ CHUẨN. Toàn quyền được bảo lưu.</div>
        <div className="mt-2 sm:mt-0 flex space-x-4 font-mono text-[11px]">
          <span>Tiêu chuẩn TĐG 08</span>
          <span>Bảo chứng SHA-256</span>
          <span>Bảo Chứng Đạo Đức Thông Tin</span>
        </div>
      </div>
    </footer>
  );
}
