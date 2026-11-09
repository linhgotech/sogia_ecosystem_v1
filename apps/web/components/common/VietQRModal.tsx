'use client';

import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Copy, Loader2, Download, AlertCircle, ShieldCheck } from 'lucide-react';

interface VietQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  skuCode: string;
  skuName: string;
}

export function VietQRModal({ isOpen, onClose, skuCode, skuName }: VietQRModalProps) {
  const [step, setStep] = useState<'FORM' | 'QR' | 'SUCCESS'>('FORM');
  const [email, setEmail] = useState('');
  const [org, setOrg] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [pollInterval, setPollInterval] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setStep('FORM');
      if (pollInterval) clearInterval(pollInterval);
    }
  }, [isOpen]);

  // Polling trạng thái đơn hàng khi đang ở bước QR
  useEffect(() => {
    if (step === 'QR' && orderData?.order_code) {
      const interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/v1/valuation/orders/${orderData.order_code}`);
          const json = await res.json();
          if (json.status === 'success' && json.data.status === 'COMPLETED') {
            setOrderData((prev: any) => ({ ...prev, ...json.data }));
            setStep('SUCCESS');
            clearInterval(interval);
          }
        } catch (e) {
          console.error('Lỗi kiểm tra trạng thái đơn hàng', e);
        }
      }, 2000);
      setPollInterval(interval);
      return () => clearInterval(interval);
    }
  }, [step, orderData?.order_code]);

  if (!isOpen) return null;

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/v1/valuation/dossier-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sku_code: skuCode,
          appraiser_email: email,
          appraiser_org: org,
          appraiser_phone: phone
        })
      });
      const json = await res.json();
      if (json.status === 'success') {
        setOrderData(json.data);
        setStep('QR');
      } else {
        alert(json.message || 'Lỗi tạo đơn hàng');
      }
    } catch (err: any) {
      alert(`Lỗi kết nối máy chủ: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Giả lập thanh toán nhanh trong môi trường Test/Demo
  const handleSimulatePayment = async () => {
    if (!orderData?.order_code) return;
    setLoading(true);
    try {
      const res = await fetch('/api/v1/webhooks/sepay-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `THANH TOAN DON HANG ${orderData.order_code}`,
          transferAmount: 150000,
          referenceCode: `SIMULATED_${Date.now()}`
        })
      });
      const json = await res.json();
      if (json.success) {
        setOrderData((prev: any) => ({
          ...prev,
          status: 'COMPLETED',
          e_invoice_code: json.eInvoiceCode
        }));
        setStep('SUCCESS');
      }
    } catch (err: any) {
      alert(`Lỗi giả lập thanh toán: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-6 overflow-hidden">
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* STEP 1: FORM THÔNG TIN THẨM ĐỊNH VIÊN */}
        {step === 'FORM' && (
          <div>
            <div className="flex items-center space-x-2 text-teal-400 mb-2">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Xuất Hồ Sơ Chứng Lý Kiểm Toán</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              Bộ Hồ Sơ Chuẩn Tiêu Chuẩn TĐG Số 08
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Tài sản mục tiêu: <strong className="text-slate-200">{skuName}</strong>
            </p>

            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Email nhận hồ sơ & Hóa đơn điện tử *
                </label>
                <input
                  type="email"
                  required
                  placeholder="thamdinhvien@company.vn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Công ty Thẩm định giá / Ngân hàng (Không bắt buộc)
                </label>
                <input
                  type="text"
                  placeholder="Công ty CP Thẩm định giá ABC"
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Số điện thoại đối soát
                </label>
                <input
                  type="tel"
                  placeholder="0912 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                <span className="text-slate-400">Phí mở khóa & Báo cáo độc lập:</span>
                <span className="text-base font-bold text-amber-400 font-mono">150.000 VNĐ</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-2.5 rounded-lg text-sm flex items-center justify-center transition-colors shadow-lg disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Tiếp Tục Quét Mã VietQR (150.000 đ)
              </button>
            </form>
          </div>
        )}

        {/* STEP 2: HIỂN THỊ VIETQR & CHỜ WEBHOOK */}
        {step === 'QR' && orderData && (
          <div className="text-center">
            <h3 className="text-lg font-bold text-white mb-1">Quét VietQR Tự Động Kích Hoạt</h3>
            <p className="text-xs text-slate-400 mb-4">
              Mã giao dịch: <strong className="text-amber-400 font-mono">{orderData.order_code}</strong>
            </p>

            <div className="bg-white p-3 rounded-xl inline-block shadow-inner mb-4">
              <img
                src={orderData.vietqr_payload_url}
                alt="VietQR Code"
                className="w-56 h-auto mx-auto object-contain"
              />
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-left text-xs space-y-1 mb-4 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Số tiền:</span>
                <span className="text-amber-400 font-bold">150.000 VND</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Nội dung CK:</span>
                <div className="flex items-center space-x-1">
                  <span className="text-teal-400 font-bold">{orderData.order_code}</span>
                  <button
                    onClick={() => copyCode(orderData.order_code)}
                    className="p-1 hover:text-white text-slate-400"
                    title="Sao chép nội dung"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-2 text-xs text-slate-400 mb-4">
              <Loader2 className="w-4 h-4 animate-spin text-teal-400" />
              <span>Đang lắng nghe Webhook ngân hàng thời gian thực (&lt; 2s)...</span>
            </div>

            {/* Nút giả lập demo */}
            <div className="border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={handleSimulatePayment}
                disabled={loading}
                className="text-xs text-amber-400/80 hover:text-amber-300 underline"
              >
                [Sandbox Test] Nhấn để Giả lập SePAY Webhook Chuyển khoản Thành Công
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS STATE - MỞ KHÓA TẢI PDF */}
        {step === 'SUCCESS' && (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-white">Xác Thực Thanh Toán Thành Công!</h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              Hệ thống đã ghi nhận 150.000 VNĐ cho mã đơn <span className="text-amber-400 font-mono font-bold">{orderData?.order_code}</span>.
              Hóa đơn điện tử <span className="text-teal-400 font-mono">{orderData?.e_invoice_code || 'EINV-SOGIA-VERIFIED'}</span> đã được phát hành.
            </p>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-400 font-mono text-left space-y-1">
              <div>Mã băm SHA-256: {orderData?.dossier_pdf_sha256?.substring(0, 32)}...</div>
              <div>Tem thời gian TSA: RFC 3161 Đã ký số điện tử</div>
            </div>

            <a
              href={`/api/v1/valuation/orders/${orderData?.order_code}/download`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-lg text-sm flex items-center justify-center transition-colors shadow-lg"
            >
              <Download className="w-4 h-4 mr-2" />
              Tải Bộ Hồ Sơ Kiểm Toán (HTML / PDF) Ngay
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
