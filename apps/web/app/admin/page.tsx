'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import {
  Users,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Database,
  FileCheck2,
  DollarSign,
  Search,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Lock,
  ArrowRight,
  Settings,
  Activity,
  Layers
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, isAdmin, isAuthenticated, loginWithDemo } = useAuth();

  const [activeTab, setActiveTab] = useState<'users' | 'scans' | 'orders' | 'config'>('users');
  const [stats, setStats] = useState<any>({
    totalUsers: 142,
    activeUsers: 138,
    totalScans: 2840,
    fakeDealsDetected: 312,
    totalOrders: 64,
    completedOrdersRevenue: 9600000,
    totalSkus: 28,
    crawlerStatus: 'ACTIVE',
    lastCrawlerRun: new Date().toISOString()
  });

  const [usersList, setUsersList] = useState<any[]>([
    {
      id: 'u1',
      full_name: 'Nguyễn Văn So Giá',
      email: 'user@sogia.vn',
      role: 'USER',
      phone: '0901234567',
      is_active: true,
      created_at: '2026-11-01'
    },
    {
      id: 'u2',
      full_name: 'Quản Trị Viên Hệ Thống',
      email: 'admin@sogia.vn',
      role: 'ADMIN',
      phone: '0988888888',
      is_active: true,
      created_at: '2026-10-15'
    },
    {
      id: 'u3',
      full_name: 'Trần Thị Thẩm Định',
      email: 'thamdinh.test@thamdinhgia.vn',
      role: 'USER',
      phone: '0912334455',
      is_active: true,
      created_at: '2026-11-05'
    },
    {
      id: 'u4',
      full_name: 'Lê Hoàng Kho Sỉ',
      email: 'lehoang.khosi@gmail.com',
      role: 'USER',
      phone: '0933445566',
      is_active: true,
      created_at: '2026-11-08'
    }
  ]);

  const [scansList] = useState<any[]>([
    {
      id: 's1',
      search_query: 'Máy hút bụi mini cầm tay 120W',
      products_synced: 7,
      fake_sale_detected: true,
      lowest_price: 195000,
      highest_price: 450000,
      created_at: 'Vừa xong'
    },
    {
      id: 's2',
      search_query: 'Nồi chiên không dầu 6.5L Lock&Lock',
      products_synced: 7,
      fake_sale_detected: true,
      lowest_price: 850000,
      highest_price: 1450000,
      created_at: '12 phút trước'
    },
    {
      id: 's3',
      search_query: 'Tai nghe Bluetooth ANC Pro',
      products_synced: 6,
      fake_sale_detected: false,
      lowest_price: 320000,
      highest_price: 520000,
      created_at: '35 phút trước'
    },
    {
      id: 's4',
      search_query: 'Máy kéo Yanmar EF494T',
      products_synced: 5,
      fake_sale_detected: false,
      lowest_price: 405000000,
      highest_price: 435000000,
      created_at: '1 giờ trước'
    }
  ]);

  const [ordersList] = useState<any[]>([
    {
      order_code: 'SOGIA686052',
      appraiser_email: 'thamdinh.test@thamdinhgia.vn',
      sku_code: 'VAL-AGRI-TRAC-YANMAR-EF494T',
      amount: 150000,
      payment_status: 'COMPLETED',
      e_invoice_code: 'EINV-SOGIA-2026-833146',
      created_at: '2026-11-09 10:30'
    },
    {
      order_code: 'SOGIA473896',
      appraiser_email: 'bank.auditor@vietcombank.com.vn',
      sku_code: 'VAL-AGRI-TRAC-KUBOTA-L5018',
      amount: 150000,
      payment_status: 'COMPLETED',
      e_invoice_code: 'EINV-SOGIA-2026-515964',
      created_at: '2026-11-09 14:15'
    },
    {
      order_code: 'SOGIA878230',
      appraiser_email: 'khachhang.le@gmail.com',
      sku_code: 'VAL-AGRI-TRAC-YANMAR-EF494T',
      amount: 150000,
      payment_status: 'UNDERPAID',
      e_invoice_code: '-',
      created_at: '2026-11-09 16:40'
    }
  ]);

  const toggleUser = (userId: string) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === userId && u.role !== 'ADMIN') {
          return { ...u, is_active: !u.is_active };
        }
        return u;
      })
    );
  };

  // NẾU CHƯA PHẢI ADMIN -> HIỂN THỊ KHÓA & NÚT LOGIN NHANH
  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#eef2f7] rounded-[28px] p-8 sm:p-10 shadow-[10px_10px_24px_#d1d9e6,-10px_-10px_24px_#ffffff] text-center space-y-6 border border-white/50">
          <div className="w-16 h-16 rounded-full bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] flex items-center justify-center text-amber-500 mx-auto">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-800 tracking-tight">
              TRUNG TÂM QUẢN TRỊ HỆ THỐNG
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Khu vực bảo mật cấp cao, chỉ dành riêng cho tài khoản Quản trị viên (ADMIN) để giám sát người dùng, đối soát giao dịch và cấu hình crawler.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => loginWithDemo('admin')}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[4px_4px_12px_rgba(245,158,11,0.4),-4px_-4px_12px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)] transition-all flex items-center justify-center"
            >
              <ShieldCheck className="w-4 h-4 mr-2" />
              Đăng Nhập Quản Trị Viên (1-Click Demo)
            </button>

            <Link
              href="/login"
              className="block w-full py-3 px-4 rounded-xl font-semibold text-xs text-slate-600 bg-[#eef2f7] shadow-[3px_3px_8px_#d1d9e6,-3px_-3px_8px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d9e6] transition-all"
            >
              Đăng nhập bằng tài khoản khác
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* ADMIN HEADER */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold text-amber-600 bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] mb-2">
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-teal-600" />
            HỆ THỐNG SO GIÁ • TRUNG TÂM ĐIỀU HÀNH QUẢN TRỊ
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Dashboard Quản Trị Hệ Sinh Thái
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Giám sát thời gian thực người dùng, đối soát giao dịch SePAY và crawler đồng bộ 5-7 nguồn hàng.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-3 py-1.5 rounded-xl border border-emerald-300 flex items-center">
            <Activity className="w-3.5 h-3.5 mr-1.5 animate-pulse" />
            Crawler Engine: HOẠT ĐỘNG
          </span>
        </div>
      </div>

      {/* KPI METRIC CARDS - NEUMORPHIC EXTRUSION */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* KPI 1 */}
        <div className="bg-[#eef2f7] rounded-2xl p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border border-white/50 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Tổng Thành Viên</span>
            <div className="w-8 h-8 rounded-full bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-amber-500">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-800 font-mono">
            {stats.totalUsers}
          </div>
          <span className="text-[11px] font-semibold text-emerald-600">
            ✓ {stats.activeUsers} tài khoản đang kích hoạt
          </span>
        </div>

        {/* KPI 2 */}
        <div className="bg-[#eef2f7] rounded-2xl p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border border-white/50 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Lượt So Giá Đã Quét</span>
            <div className="w-8 h-8 rounded-full bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-teal-600">
              <Search className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-800 font-mono">
            {stats.totalScans.toLocaleString('vi-VN')}
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Đồng bộ trung bình 7 nguồn/lần
          </span>
        </div>

        {/* KPI 3 */}
        <div className="bg-[#eef2f7] rounded-2xl p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border border-white/50 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Cảnh Báo Giá Ảo</span>
            <div className="w-8 h-8 rounded-full bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-rose-500">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600 font-mono">
            {stats.fakeDealsDetected}
          </div>
          <span className="text-[11px] font-semibold text-rose-600">
            Đã chặn tình trạng mua hớ
          </span>
        </div>

        {/* KPI 4 */}
        <div className="bg-[#eef2f7] rounded-2xl p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border border-white/50 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Doanh Thu SePAY</span>
            <div className="w-8 h-8 rounded-full bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-amber-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 font-mono">
            {Number(stats.completedOrdersRevenue).toLocaleString('vi-VN')} đ
          </div>
          <span className="text-[11px] font-semibold text-emerald-600">
            100% tự động mở khóa tức thì
          </span>
        </div>
      </div>

      {/* DASHBOARD TABS NAVIGATION */}
      <div className="flex flex-wrap items-center gap-3 p-1.5 rounded-2xl bg-[#eef2f7] shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff]">
        {[
          { key: 'users', label: 'Quản Lý Người Dùng', icon: Users },
          { key: 'scans', label: 'Nhật Ký Quét So Giá (5-7 Sản Phẩm)', icon: Search },
          { key: 'orders', label: 'Giao Dịch SePAY & Chứng Lý', icon: FileCheck2 },
          { key: 'config', label: 'Cấu Hình Hệ Thống', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_8px_rgba(245,158,11,0.4),-3px_-3px_8px_#ffffff]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT PANELS */}
      <div className="bg-[#eef2f7] rounded-[24px] p-6 shadow-[8px_8px_18px_#d1d9e6,-8px_-8px_18px_#ffffff] border border-white/50">
        {/* TAB 1: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#d1d9e6]/60">
              <h3 className="text-base font-black text-slate-800">
                Danh Sách Người Dùng &amp; Quyền Mở Khóa Kho Sỉ
              </h3>
              <span className="text-xs text-slate-500 font-mono">
                Tổng cộng {usersList.length} tài khoản
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#d1d9e6]/70 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Họ và tên</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Số điện thoại</th>
                    <th className="py-3 px-4">Vai trò</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d1d9e6]/40">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-white/30 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-800 flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-full bg-[#eef2f7] shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff] flex items-center justify-center text-amber-600 font-bold">
                          {u.full_name[0]}
                        </div>
                        <span>{u.full_name}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">{u.email}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{u.phone || '-'}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            u.role === 'ADMIN'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {u.is_active ? (
                          <span className="text-emerald-700 font-bold flex items-center">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Hoạt động
                          </span>
                        ) : (
                          <span className="text-rose-700 font-bold flex items-center">
                            <XCircle className="w-3.5 h-3.5 mr-1" /> Tạm khóa
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {u.role !== 'ADMIN' && (
                          <button
                            type="button"
                            onClick={() => toggleUser(u.id)}
                            className="px-3 py-1 rounded-lg text-[11px] font-semibold bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] active:shadow-[inset_1px_1px_3px_#d1d9e6] text-slate-700 hover:text-amber-600 transition-all"
                          >
                            {u.is_active ? 'Khóa Tài Khoản' : 'Mở Khóa'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: SCANS LOG */}
        {activeTab === 'scans' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#d1d9e6]/60">
              <h3 className="text-base font-black text-slate-800">
                Nhật Ký Quét So Giá Gần Đây
              </h3>
              <span className="text-xs text-slate-500">Tự động lưu lịch sử đa sàn</span>
            </div>

            <div className="space-y-3">
              {scansList.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-xl bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] border border-white/50 flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-amber-600 uppercase">
                      Đồng bộ {s.products_synced} nguồn hàng (Top 3 sỉ + Mall + Đại lý)
                    </span>
                    <h4 className="text-sm font-bold text-slate-800">{s.search_query}</h4>
                    <p className="text-xs text-slate-500">{s.created_at}</p>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Biên độ giá:</span>
                      <span className="font-mono text-xs font-bold text-slate-800">
                        {Number(s.lowest_price).toLocaleString('vi-VN')} đ → {Number(s.highest_price).toLocaleString('vi-VN')} đ
                      </span>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-extrabold ${
                        s.fake_sale_detected
                          ? 'bg-rose-100 text-rose-700 border border-rose-300'
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                      }`}
                    >
                      {s.fake_sale_detected ? 'Phát Hiện Giá Ảo' : 'Giá Ổn Định'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SEPAY TRANSACTIONS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#d1d9e6]/60">
              <h3 className="text-base font-black text-slate-800">
                Đối Soát Giao Dịch SePAY &amp; Mở Khóa Hồ Sơ Thẩm Định
              </h3>
              <span className="text-xs text-slate-500 font-mono">Đơn giá 150.000 VNĐ</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#d1d9e6]/70 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Mã đơn hàng</th>
                    <th className="py-3 px-4">Thẩm định viên / Email</th>
                    <th className="py-3 px-4">SKU Tài sản</th>
                    <th className="py-3 px-4">Số tiền</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4">Hóa đơn VAT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d1d9e6]/40">
                  {ordersList.map((o) => (
                    <tr key={o.order_code} className="hover:bg-white/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-600">
                        {o.order_code}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">{o.appraiser_email}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{o.sku_code}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                        {Number(o.amount).toLocaleString('vi-VN')} đ
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            o.payment_status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}
                        >
                          {o.payment_status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{o.e_invoice_code}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: SYSTEM CONFIG */}
        {activeTab === 'config' && (
          <div className="space-y-6 max-w-2xl">
            <h3 className="text-base font-black text-slate-800 pb-2 border-b border-[#d1d9e6]/60">
              Cấu Hình Tham Số Nghiệp Vụ So Giá &amp; Bảo Mật
            </h3>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] space-y-1">
                <span className="font-bold text-slate-800 block">
                  1. Ngưỡng Cảnh Báo Giá Ảo Trước Đợt Sale
                </span>
                <p className="text-slate-500">
                  Hiện đang thiết lập: <strong className="text-amber-600">Tăng vượt 25%</strong> so với đáy 90 ngày sẽ gắn cờ cảnh báo người dùng.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] space-y-1">
                <span className="font-bold text-slate-800 block">
                  2. Cơ Chế Khóa Top 3 Nguồn Sỉ Cho Khách Chưa Đăng Ký
                </span>
                <p className="text-slate-500">
                  Hiện đang kích hoạt: <strong className="text-emerald-600">BẬT (Khóa 3 dòng đầu)</strong> để khuyến khích người dùng tạo tài khoản.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] space-y-1">
                <span className="font-bold text-slate-800 block">
                  3. Chu Kỳ Embedded Crawler Đồng Bộ Nguồn Hàng
                </span>
                <p className="text-slate-500">
                  Chạy ngầm đơn tiến trình trên Render Web Service: <strong className="text-amber-600">Mỗi 15 phút/lần</strong>.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
