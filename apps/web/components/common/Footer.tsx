import React from 'react';
import Link from 'next/link';
import { Scale, ShieldCheck, Search, Award } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#eef2f7] border-t border-[#d1d9e6]/60 text-slate-500 py-12 px-4 sm:px-6 lg:px-8 mt-16 shadow-[inset_0_4px_12px_rgba(209,217,230,0.5)]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] flex items-center justify-center text-amber-500">
              <Scale className="w-4 h-4" />
            </div>
            <span className="text-base font-black text-slate-800 tracking-wide">
              HỆ SINH THÁI SO GIÁ (SOGIA ECOSYSTEM)
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-500 max-w-lg">
            Hạ tầng thông minh đồng bộ 5 đến 7 nguồn hàng hóa toàn diện. Tự động so sánh giá,
            phát hiện nâng giá ảo trước đợt khuyến mãi và kết nối trực tiếp nguồn tổng kho sỉ cấp 1
            đáp ứng nhu cầu tối ưu chi phí cho người tiêu dùng và doanh nghiệp.
          </p>
          <div className="text-[11px] text-slate-400 space-y-1">
            <p>Mã ngành hoạt động: <strong>6311</strong> (Xử lý dữ liệu) &amp; <strong>6312</strong> (Cổng thông tin dữ liệu).</p>
            <p>Chính sách Thuế: Dịch vụ phần mềm dữ liệu áp dụng <strong>thuế suất GTGT 0%</strong> theo quy định hiện hành.</p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-3 flex items-center">
            <Search className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Phân Hệ So Giá Thông Minh
          </h4>
          <ul className="text-xs space-y-2">
            <li>
              <Link href="/so-gia" className="hover:text-amber-600 transition-colors">
                So giá 5 đến 7 nguồn hàng đồng bộ
              </Link>
            </li>
            <li>
              <Link href="/so-gia" className="hover:text-amber-600 transition-colors">
                Bóc tách giá ảo 90 ngày
              </Link>
            </li>
            <li>
              <Link href="/so-gia" className="hover:text-amber-600 transition-colors">
                Mở khóa Top 3 kho sỉ cấp 1
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-amber-600 transition-colors">
                Đăng nhập nhận giá độc quyền
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-3 flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-teal-600" /> Thẩm Định Giá B2B
          </h4>
          <ul className="text-xs space-y-2">
            <li>
              <Link href="/tai-san-so-sanh/nong-co/EF494T" className="hover:text-amber-600 transition-colors">
                Máy kéo nông nghiệp Yanmar EF494T
              </Link>
            </li>
            <li>
              <Link href="/tai-san-so-sanh/nong-co/L5018" className="hover:text-amber-600 transition-colors">
                Máy kéo Kubota L5018
              </Link>
            </li>
            <li>
              <span className="text-slate-400">
                Xuất hồ sơ chứng lý: 150.000 đ (VietQR tự động)
              </span>
            </li>
            <li>
              <span className="text-slate-400">
                Chuẩn Thẩm định giá Việt Nam số 08
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-[#d1d9e6]/50 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400">
        <div>© 2026 Hệ Sinh Thái So Giá. Toàn quyền được bảo lưu.</div>
        <div className="mt-2 sm:mt-0 flex space-x-4 font-mono text-[11px]">
          <span>Tiêu chuẩn TĐG 08</span>
          <span>Bảo mật SHA-256</span>
          <span>WORM Audit Trail</span>
        </div>
      </div>
    </footer>
  );
}
