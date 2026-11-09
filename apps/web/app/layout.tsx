import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/common/Navbar';
import { Footer } from '@/components/common/Footer';
import { ChatWidget } from '@/components/common/ChatWidget';

export const metadata: Metadata = {
  title: 'Hệ Sinh Thái So Giá (So Gia Ecosystem) | Nexus-Val Platform',
  description: 'Nền tảng Autonomous Intent-Exchange & Valuation Intelligence. Phân hệ B2C SoiDeal bóc trần giá ảo & Phân hệ B2B ValDex dữ liệu tài sản so sánh chuẩn kiểm toán Tiêu chuẩn 08.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className="dark">
      <body className="min-h-screen flex flex-col bg-slate-900 text-slate-100 antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ChatWidget />
      </body>
    </html>
  );
}
