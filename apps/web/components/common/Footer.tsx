import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Scale, FileText } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center space-x-2">
            <Scale className="w-5 h-5 text-amber-400" />
            <span className="text-base font-bold text-white tracking-wide">
              HỆ SINH THÁI SO GIÁ (PROJECT NEXUS-VAL)
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400 max-w-lg">
            Hạ tầng Autonomous Intent-Exchange & Valuation Intelligence Swarm tiên phong tại Việt Nam.
            Tự động hóa bóc tách giá ảo tiêu dùng B2C (SoiDeal) và tạo lập bộ hồ sơ chứng lý tài sản so sánh
            có dấu vết kiểm toán độc lập đáp ứng Tiêu chuẩn Thẩm định giá Việt Nam số 08 (ValDex).
          </p>
          <div className="text-[11px] text-slate-500 space-y-1">
            <p>Đăng ký kinh doanh Mã ngành: <strong>6311</strong> (Xử lý dữ liệu) & <strong>6312</strong> (Cổng thông tin).</p>
            <p>Chính sách Thuế: Dịch vụ phần mềm dữ liệu hưởng <strong>thuế suất GTGT 0%</strong> theo quy định hiện hành.</p>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-3 flex items-center">
            <ShieldCheck className="w-4 h-4 mr-1 text-teal-400" /> Phân Hệ B2B ValDex
          </h4>
          <ul className="text-xs space-y-2">
            <li>
              <Link href="/tai-san-so-sanh/nong-co/EF494T" className="hover:text-amber-400 transition-colors">
                Máy kéo Yanmar EF494T
              </Link>
            </li>
            <li>
              <Link href="/tai-san-so-sanh/nong-co/L5018" className="hover:text-amber-400 transition-colors">
                Máy kéo Kubota L5018
              </Link>
            </li>
            <li>
              <Link href="/tai-san-so-sanh/may-xay-dung/PC200-8" className="hover:text-amber-400 transition-colors">
                Máy xúc Komatsu PC200-8
              </Link>
            </li>
            <li className="pt-2 text-slate-500">
              Xuất PDF kiểm toán: 150.000đ/lượt (VietQR tự động)
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-3 flex items-center">
            <FileText className="w-4 h-4 mr-1 text-amber-400" /> Phân Hệ B2C SoiDeal
          </h4>
          <ul className="text-xs space-y-2">
            <li>
              <Link href="/soi-gia" className="hover:text-amber-400 transition-colors">
                Soi lịch sử giá Shopee 90 ngày
              </Link>
            </li>
            <li>
              <Link href="/soi-gia" className="hover:text-amber-400 transition-colors">
                Bóc phốt giá ảo TikTok Shop
              </Link>
            </li>
            <li>
              <Link href="/soi-gia" className="hover:text-amber-400 transition-colors">
                Truy tìm nguồn tổng kho sỉ
              </Link>
            </li>
            <li>
              <Link href="/soi-gia" className="hover:text-amber-400 transition-colors">
                Cảnh báo shop seeding review rác
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
        <div>© 2026 Hệ Sinh Thái So Giá (SOGIA.VN / VALDEX.VN). Mọi quyền được bảo lưu.</div>
        <div className="mt-2 sm:mt-0 flex space-x-4">
          <span>Tiêu chuẩn TĐG số 08</span>
          <span>Bảo mật SHA-256</span>
          <span>RFC 3161 TSA</span>
        </div>
      </div>
    </footer>
  );
}
