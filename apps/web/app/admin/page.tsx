'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import ConfirmModal from '@/components/common/ConfirmModal';
import SystemToast, { ToastMessage } from '@/components/common/SystemToast';
import PaginationBar from '@/components/common/PaginationBar';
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
  Layers,
  Plus,
  Trash2,
  ExternalLink,
  Percent,
  Clock,
  Check
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, isAdmin, isAuthenticated, loginWithDemo, token } = useAuth();

  const [activeTab, setActiveTab] = useState<'users' | 'scans' | 'orders' | 'affiliate' | 'config'>('users');
  const [stats, setStats] = useState<any>({
    totalUsers: 142,
    activeUsers: 138,
    totalScans: 2840,
    fakeDealsDetected: 312,
    totalOrders: 64,
    completedOrdersRevenue: 9600000,
    totalSkus: 28,
    totalAffiliateConfigs: 6,
    totalSavedSources: 18,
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

  const [scansList, setScansList] = useState<any[]>([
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

  const [ordersList, setOrdersList] = useState<any[]>([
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

  const [affiliateConfigs, setAffiliateConfigs] = useState<any[]>([
    {
      id: 'aff-bds-01',
      category_id: 'bat-dong-san',
      category_name: 'Bất Động Sản',
      platform_name: 'Batdongsan.com.vn & Vay Thế Chấp',
      partner_legal_name: 'PropertyGuru Group & Đối Tác Tài Chính VPBank/Techcombank',
      base_url_pattern: 'https://batdongsan.com.vn/du-an?aff_ref=SOGIA_{SUB_ID}&sku={SKU}',
      tracking_param_name: 'aff_ref',
      subid_template: 'sogia_bds_{timestamp}',
      commission_rate_percentage: 1.5,
      cookie_ttl_days: 60,
      is_active: true
    },
    {
      id: 'aff-car-02',
      category_id: 'xe-o-to',
      category_name: 'Xe Ô Tô',
      platform_name: 'Chợ Tốt Xe & Đại Lý Chính Hãng',
      partner_legal_name: 'Carousell Group & Mạng Lưới Showroom Ủy Quyền',
      base_url_pattern: 'https://xe.chotot.com/mua-ban-oto?utm_source=sogia&sub_id={SUB_ID}&model={SKU}',
      tracking_param_name: 'sub_id',
      subid_template: 'sogia_car_{timestamp}',
      commission_rate_percentage: 2.0,
      cookie_ttl_days: 30,
      is_active: true
    },
    {
      id: 'aff-moto-03',
      category_id: 'xe-may',
      category_name: 'Xe Máy',
      platform_name: 'Hệ Thống HEAD Honda & Yamaha Town',
      partner_legal_name: 'Mạng Lưới Đại Lý Xe Máy Toàn Quốc',
      base_url_pattern: 'https://sogia.vn/redirect?category=xe-may&target=dealer&sku={SKU}&sub_id={SUB_ID}',
      tracking_param_name: 'sub_id',
      subid_template: 'sogia_moto_{timestamp}',
      commission_rate_percentage: 2.5,
      cookie_ttl_days: 30,
      is_active: true
    },
    {
      id: 'aff-machinery-04',
      category_id: 'may-moc-thiet-bi',
      category_name: 'Máy Móc Cơ Giới',
      platform_name: 'Tổng Kho Nông Cơ & Máy Công Trình',
      partner_legal_name: 'Liên Minh Đại Lý Máy Nông Nghiệp & Xây Dựng VN',
      base_url_pattern: 'https://tongkhonongco.vn/san-pham/{SKU}?ref=SOGIA_{SUB_ID}',
      tracking_param_name: 'ref',
      subid_template: 'sogia_machinery_{timestamp}',
      commission_rate_percentage: 3.0,
      cookie_ttl_days: 45,
      is_active: true
    },
    {
      id: 'aff-tech-05',
      category_id: 'dien-tu-cong-nghe',
      category_name: 'Điện Tử & Thiết Bị Số',
      platform_name: 'CellphoneS, FPT Shop & Shopee Mall',
      partner_legal_name: 'AccessTrade & E-Commerce Authorized Stores',
      base_url_pattern: 'https://cellphones.com.vn/catalogsearch/result?q={SKU}&aff_sid={SUB_ID}',
      tracking_param_name: 'aff_sid',
      subid_template: 'sogia_tech_{timestamp}',
      commission_rate_percentage: 4.5,
      cookie_ttl_days: 30,
      is_active: true
    },
    {
      id: 'aff-consumer-06',
      category_id: 'hang-tieu-dung',
      category_name: 'Hàng Tiêu Dùng & Đời Sống',
      platform_name: 'Shopee, TikTok Shop & Lazada',
      partner_legal_name: 'Shopee Vietnam, TikTok Shop & Lazada Affiliate Program',
      base_url_pattern: 'https://shopee.vn/search?keyword={SKU}&utm_campaign=sogia&utm_sub_id={SUB_ID}',
      tracking_param_name: 'utm_sub_id',
      subid_template: 'sogia_fmcg_{timestamp}',
      commission_rate_percentage: 6.0,
      cookie_ttl_days: 30,
      is_active: true
    }
  ]);

  const [testSku, setTestSku] = useState('VINHOMES-GP-68M2');
  const [selectedAffCategory, setSelectedAffCategory] = useState('bat-dong-san');
  const [generatedTestUrl, setGeneratedTestUrl] = useState('');

  const [newAffConfig, setNewAffConfig] = useState({
    category_id: 'bat-dong-san',
    category_name: 'Bất Động Sản',
    platform_name: '',
    partner_legal_name: '',
    base_url_pattern: '',
    tracking_param_name: 'sub_id',
    subid_template: 'sogia_{timestamp}',
    commission_rate_percentage: 2.0,
    cookie_ttl_days: 30
  });
  const [showAddModal, setShowAddModal] = useState(false);

  // Toast & Confirm Modal states (thay thế hoàn toàn alert / confirm trình duyệt)
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pendingDeleteAff, setPendingDeleteAff] = useState<{ id: string; name: string } | null>(null);

  // State phân trang độc lập cho từng tab (chỉ gọi API của tab đang mở)
  const [usersPage, setUsersPage] = useState(1);
  const [usersLimit, setUsersLimit] = useState(5);
  const [usersTotal, setUsersTotal] = useState<number | null>(null);
  const [usersServerPaged, setUsersServerPaged] = useState(false);

  const [scansPage, setScansPage] = useState(1);
  const [scansLimit, setScansLimit] = useState(5);
  const [scansTotal, setScansTotal] = useState<number | null>(null);
  const [scansServerPaged, setScansServerPaged] = useState(false);

  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersLimit, setOrdersLimit] = useState(5);
  const [ordersTotal, setOrdersTotal] = useState<number | null>(null);
  const [ordersServerPaged, setOrdersServerPaged] = useState(false);

  const [affPage, setAffPage] = useState(1);
  const [affLimit, setAffLimit] = useState(5);
  const [affTotal, setAffTotal] = useState<number | null>(null);
  const [affServerPaged, setAffServerPaged] = useState(false);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://sogia-ecosystem-api.onrender.com';

  // Tải KPI tổng quan 1 lần khi đăng nhập quyền Admin
  useEffect(() => {
    if (!isAuthenticated || !isAdmin || !token) return;
    const controller = new AbortController();
    fetch(`${API_BASE}/api/v1/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (ok && json.status === 'success' && json.data) {
          setStats((prev: any) => ({ ...prev, ...json.data }));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [API_BASE, isAuthenticated, isAdmin, token]);

  // Phân trang độc lập Tab Users: chỉ tải khi activeTab === 'users'
  useEffect(() => {
    if (!isAuthenticated || !isAdmin || !token || activeTab !== 'users') return;
    const controller = new AbortController();
    fetch(`${API_BASE}/api/v1/admin/users?page=${usersPage}&limit=${usersLimit}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (ok && json.status === 'success' && Array.isArray(json.data?.users)) {
          setUsersList(json.data.users);
          setUsersTotal(json.data.pagination?.total ?? json.data.users.length);
          setUsersServerPaged(Boolean(json.data.pagination));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [API_BASE, isAuthenticated, isAdmin, token, activeTab, usersPage, usersLimit]);

  // Phân trang độc lập Tab Scans: chỉ tải khi activeTab === 'scans'
  useEffect(() => {
    if (!isAuthenticated || !isAdmin || !token || activeTab !== 'scans') return;
    const controller = new AbortController();
    fetch(`${API_BASE}/api/v1/admin/scans?page=${scansPage}&limit=${scansLimit}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (ok && json.status === 'success' && Array.isArray(json.data?.scans)) {
          setScansList(json.data.scans);
          setScansTotal(json.data.pagination?.total ?? json.data.scans.length);
          setScansServerPaged(Boolean(json.data.pagination));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [API_BASE, isAuthenticated, isAdmin, token, activeTab, scansPage, scansLimit]);

  // Phân trang độc lập Tab Orders: chỉ tải khi activeTab === 'orders'
  useEffect(() => {
    if (!isAuthenticated || !isAdmin || !token || activeTab !== 'orders') return;
    const controller = new AbortController();
    fetch(`${API_BASE}/api/v1/admin/orders?page=${ordersPage}&limit=${ordersLimit}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (ok && json.status === 'success' && Array.isArray(json.data?.orders)) {
          setOrdersList(json.data.orders);
          setOrdersTotal(json.data.pagination?.total ?? json.data.orders.length);
          setOrdersServerPaged(Boolean(json.data.pagination));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [API_BASE, isAuthenticated, isAdmin, token, activeTab, ordersPage, ordersLimit]);

  // Phân trang độc lập Tab Affiliate: chỉ tải khi activeTab === 'affiliate'
  useEffect(() => {
    if (!isAuthenticated || !isAdmin || activeTab !== 'affiliate') return;
    const controller = new AbortController();
    fetch(`${API_BASE}/api/v1/admin/affiliate-configs?page=${affPage}&limit=${affLimit}`, {
      signal: controller.signal
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (ok && json.status === 'success' && Array.isArray(json.data?.configs)) {
          setAffiliateConfigs(json.data.configs);
          setAffTotal(json.data.pagination?.total ?? json.data.configs.length);
          setAffServerPaged(Boolean(json.data.pagination));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [API_BASE, isAuthenticated, isAdmin, activeTab, affPage, affLimit]);

  const handleTestGenerateUrl = () => {
    const config = affiliateConfigs.find((c) => c.category_id === selectedAffCategory);
    if (!config) {
      setGeneratedTestUrl('Chưa có cấu hình cho danh mục này.');
      return;
    }
    const timestamp = Date.now();
    const subId = `sogia_${config.category_id}_${timestamp}`;
    const url = config.base_url_pattern
      .replace('{SKU}', encodeURIComponent(testSku.trim() || 'SAMPLE-SKU'))
      .replace('{SUB_ID}', encodeURIComponent(subId))
      .replace('{TIMESTAMP}', String(timestamp));
    setGeneratedTestUrl(url);
  };

  const handleCreateAffiliateConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `aff-${Date.now()}`;
    const item = { ...newAffConfig, id, is_active: true };

    if (token) {
      try {
        await fetch(`${API_BASE}/api/v1/admin/affiliate-configs`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(item)
        });
      } catch {
        // fallback
      }
    }

    setAffiliateConfigs((prev) => [item, ...prev]);
    if (affTotal !== null) setAffTotal((prev) => (prev !== null ? prev + 1 : null));
    setShowAddModal(false);
    setToast({
      type: 'success',
      title: 'Thêm cấu hình thành công',
      message: 'Đã thêm cấu hình mạng lưới Affiliate mới vào hệ thống.'
    });
  };

  const handleToggleAffiliateActive = async (id: string) => {
    setAffiliateConfigs((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const nextActive = !c.is_active;
          if (token) {
            fetch(`${API_BASE}/api/v1/admin/affiliate-configs/${id}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify({ is_active: nextActive })
            }).catch(() => {});
          }
          return { ...c, is_active: nextActive };
        }
        return c;
      })
    );
  };

  const handleConfirmDeleteAffiliate = async () => {
    if (!pendingDeleteAff) return;
    const { id } = pendingDeleteAff;
    if (token) {
      try {
        await fetch(`${API_BASE}/api/v1/admin/affiliate-configs/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {}
    }
    setAffiliateConfigs((prev) => prev.filter((c) => c.id !== id));
    if (affTotal !== null) setAffTotal((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    setPendingDeleteAff(null);
    setToast({
      type: 'success',
      title: 'Đã xóa cấu hình',
      message: 'Đã gỡ cấu hình Affiliate đối tác khỏi danh sách.'
    });
  };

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
      <SystemToast toast={toast} onClose={() => setToast(null)} />
      <ConfirmModal
        isOpen={!!pendingDeleteAff}
        title="Xóa Cấu Hình Affiliate"
        message={`Bạn có chắc muốn xóa cấu hình đối tác "${pendingDeleteAff?.name || ''}"?`}
        confirmText="Xóa Cấu Hình"
        cancelText="Hủy bỏ"
        variant="danger"
        onConfirm={handleConfirmDeleteAffiliate}
        onCancel={() => setPendingDeleteAff(null)}
      />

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
          { key: 'affiliate', label: 'Cấu Hình Mạng Lưới Affiliate Đa Ngành', icon: Layers },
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
                Tổng cộng {usersTotal ?? usersList.length} tài khoản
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
                  {(usersServerPaged
                    ? usersList
                    : usersList.slice((usersPage - 1) * usersLimit, usersPage * usersLimit)
                  ).map((u) => (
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

            <PaginationBar
              currentPage={usersPage}
              pageSize={usersLimit}
              totalItems={usersTotal ?? usersList.length}
              pageSizeOptions={[5, 10, 20, 50]}
              onPageChange={setUsersPage}
              onPageSizeChange={(size) => {
                setUsersLimit(size);
                setUsersPage(1);
              }}
            />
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
              {(scansServerPaged
                ? scansList
                : scansList.slice((scansPage - 1) * scansLimit, scansPage * scansLimit)
              ).map((s) => (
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

            <PaginationBar
              currentPage={scansPage}
              pageSize={scansLimit}
              totalItems={scansTotal ?? scansList.length}
              pageSizeOptions={[5, 10, 20, 50]}
              onPageChange={setScansPage}
              onPageSizeChange={(size) => {
                setScansLimit(size);
                setScansPage(1);
              }}
            />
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
                  {(ordersServerPaged
                    ? ordersList
                    : ordersList.slice((ordersPage - 1) * ordersLimit, ordersPage * ordersLimit)
                  ).map((o) => (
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

            <PaginationBar
              currentPage={ordersPage}
              pageSize={ordersLimit}
              totalItems={ordersTotal ?? ordersList.length}
              pageSizeOptions={[5, 10, 20, 50]}
              onPageChange={setOrdersPage}
              onPageSizeChange={(size) => {
                setOrdersLimit(size);
                setOrdersPage(1);
              }}
            />
          </div>
        )}

        {/* TAB: AFFILIATE NETWORK CONFIGURATION */}
        {activeTab === 'affiliate' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#d1d9e6]/60">
              <div>
                <h3 className="text-base font-black text-slate-800">
                  Cấu Hình Mạng Lưới Tiếp Thị Liên Kết (Affiliate) Đa Ngành
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Quản lý URL mẫu, hoa hồng đối tác, cookie TTL và mã tracking chuyển đổi cho từng phân nhóm danh mục.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_7px_rgba(245,158,11,0.4),-3px_-3px_7px_#ffffff] hover:from-amber-500 hover:to-orange-500 active:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm Cấu Hình Mới</span>
              </button>
            </div>

            {/* INTERACTIVE TESTER WELL */}
            <div className="p-4 rounded-2xl bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                🧪 Kiểm Tra Sinh Link Affiliate &amp; Tham Số Tracking Thử Nghiệm
              </span>
              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={selectedAffCategory}
                  onChange={(e) => setSelectedAffCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] text-xs font-bold text-slate-700 focus:outline-none"
                >
                  <option value="bat-dong-san">Bất Động Sản</option>
                  <option value="xe-o-to">Xe Ô Tô</option>
                  <option value="xe-may">Xe Máy</option>
                  <option value="may-moc-thiet-bi">Máy Móc Cơ Giới</option>
                  <option value="dien-tu-cong-nghe">Điện Tử &amp; Công Nghệ</option>
                  <option value="hang-tieu-dung">Hàng Tiêu Dùng</option>
                </select>

                <input
                  type="text"
                  placeholder="Nhập mã SKU hoặc từ khóa (ví dụ: VINHOMES-GP-68M2)"
                  value={testSku}
                  onChange={(e) => setTestSku(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] text-xs font-mono text-slate-800 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={handleTestGenerateUrl}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-teal-500 to-emerald-600 shadow-[2px_2px_5px_#d1d9e6] active:shadow-[inset_1px_1px_3px_rgba(0,0,0,0.2)] shrink-0"
                >
                  Sinh Link Test
                </button>
              </div>

              {generatedTestUrl && (
                <div className="p-3 rounded-xl bg-white/80 border border-slate-200 text-xs flex items-center justify-between gap-3">
                  <span className="font-mono text-slate-700 text-[11px] truncate flex-1 select-all">
                    {generatedTestUrl}
                  </span>
                  <a
                    href={generatedTestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-600 font-bold hover:underline flex items-center gap-1 shrink-0 text-xs"
                  >
                    <span>Mở Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            {/* AFFILIATE CONFIGS TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#d1d9e6]/70 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-3">Danh Mục</th>
                    <th className="py-3 px-3">Nền Tảng / Đối Tác</th>
                    <th className="py-3 px-3">Mẫu URL Affiliate</th>
                    <th className="py-3 px-3">Hoa Hồng</th>
                    <th className="py-3 px-3">Cookie TTL</th>
                    <th className="py-3 px-3">Trạng Thái</th>
                    <th className="py-3 px-3 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d1d9e6]/40">
                  {(affServerPaged
                    ? affiliateConfigs
                    : affiliateConfigs.slice((affPage - 1) * affLimit, affPage * affLimit)
                  ).map((cfg) => (
                    <tr key={cfg.id} className="hover:bg-white/30 transition-colors">
                      <td className="py-3.5 px-3">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 border border-amber-300">
                          {cfg.category_name || cfg.category_id}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-800">{cfg.platform_name}</div>
                        <div className="text-[10px] text-slate-400">{cfg.partner_legal_name}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="font-mono text-[11px] text-slate-600 max-w-[280px] block truncate">
                          {cfg.base_url_pattern}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="font-black text-amber-600 font-mono text-xs">
                          {cfg.commission_rate_percentage}%
                        </span>
                      </td>

                      <td className="py-3.5 px-3 font-mono text-slate-600">
                        {cfg.cookie_ttl_days} ngày
                      </td>

                      <td className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() => handleToggleAffiliateActive(cfg.id)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            cfg.is_active
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {cfg.is_active ? 'HOẠT ĐỘNG' : 'TẠM TẮT'}
                        </button>
                      </td>

                      <td className="py-3.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDeleteAff({ id: cfg.id, name: cfg.platform_name })
                          }
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 bg-[#eef2f7] shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff] active:shadow-[inset_1px_1px_2px_#d1d9e6]"
                          title="Xóa cấu hình"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <PaginationBar
              currentPage={affPage}
              pageSize={affLimit}
              totalItems={affTotal ?? affiliateConfigs.length}
              pageSizeOptions={[5, 10, 20, 50]}
              onPageChange={setAffPage}
              onPageSizeChange={(size) => {
                setAffLimit(size);
                setAffPage(1);
              }}
            />

            {/* MODAL THÊM CẤU HÌNH AFFILIATE MỚI */}
            {showAddModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
                <div className="w-full max-w-lg p-6 bg-[#eef2f7] rounded-3xl shadow-[12px_12px_28px_#d1d9e6,-12px_-12px_28px_#ffffff] border border-white/60 space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <h4 className="text-base font-black text-slate-800">
                      Thêm Mạng Lưới Affiliate Đối Tác
                    </h4>
                    <button
                      onClick={() => setShowAddModal(false)}
                      className="text-slate-400 hover:text-slate-700 font-bold"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleCreateAffiliateConfig} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Nhóm Ngành Nghề</label>
                      <select
                        value={newAffConfig.category_id}
                        onChange={(e) => {
                          const catId = e.target.value;
                          const names: Record<string, string> = {
                            'bat-dong-san': 'Bất Động Sản',
                            'xe-o-to': 'Xe Ô Tô',
                            'xe-may': 'Xe Máy',
                            'may-moc-thiet-bi': 'Máy Móc Cơ Giới',
                            'dien-tu-cong-nghe': 'Điện Tử & Thiết Bị Số',
                            'hang-tieu-dung': 'Hàng Tiêu Dùng'
                          };
                          setNewAffConfig({
                            ...newAffConfig,
                            category_id: catId,
                            category_name: names[catId] || catId
                          });
                        }}
                        className="w-full p-2.5 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] focus:outline-none font-semibold text-slate-800"
                      >
                        <option value="bat-dong-san">Bất Động Sản</option>
                        <option value="xe-o-to">Xe Ô Tô</option>
                        <option value="xe-may">Xe Máy</option>
                        <option value="may-moc-thiet-bi">Máy Móc Cơ Giới</option>
                        <option value="dien-tu-cong-nghe">Điện Tử &amp; Thiết Bị Số</option>
                        <option value="hang-tieu-dung">Hàng Tiêu Dùng</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Tên Nền Tảng Đối Tác</label>
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Anycar Việt Nam, VinFast Official"
                        value={newAffConfig.platform_name}
                        onChange={(e) =>
                          setNewAffConfig({ ...newAffConfig, platform_name: e.target.value })
                        }
                        className="w-full p-2.5 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] focus:outline-none font-medium text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Pháp Nhân Đối Tác</label>
                      <input
                        type="text"
                        placeholder="Ví dụ: Công ty Cổ phần Anycar Việt Nam"
                        value={newAffConfig.partner_legal_name}
                        onChange={(e) =>
                          setNewAffConfig({ ...newAffConfig, partner_legal_name: e.target.value })
                        }
                        className="w-full p-2.5 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] focus:outline-none font-medium text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Mẫu URL Deeplink Affiliate (Chứa &#123;SKU&#125; và &#123;SUB_ID&#125;)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="https://partner.vn/item/{SKU}?ref=SOGIA_{SUB_ID}"
                        value={newAffConfig.base_url_pattern}
                        onChange={(e) =>
                          setNewAffConfig({ ...newAffConfig, base_url_pattern: e.target.value })
                        }
                        className="w-full p-2.5 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] focus:outline-none font-mono text-xs text-slate-800"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Hoa Hồng (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={newAffConfig.commission_rate_percentage}
                          onChange={(e) =>
                            setNewAffConfig({
                              ...newAffConfig,
                              commission_rate_percentage: Number(e.target.value)
                            })
                          }
                          className="w-full p-2.5 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] focus:outline-none font-bold text-amber-600"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Cookie TTL (Ngày)</label>
                        <input
                          type="number"
                          required
                          value={newAffConfig.cookie_ttl_days}
                          onChange={(e) =>
                            setNewAffConfig({
                              ...newAffConfig,
                              cookie_ttl_days: Number(e.target.value)
                            })
                          }
                          className="w-full p-2.5 rounded-xl bg-[#eef2f7] shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] focus:outline-none font-bold text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => setShowAddModal(false)}
                        className="px-4 py-2 rounded-xl text-slate-600 font-bold bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff]"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl text-white font-bold bg-gradient-to-r from-amber-400 to-amber-500 shadow-[3px_3px_7px_rgba(245,158,11,0.4)]"
                      >
                        Lưu Cấu Hình
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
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
