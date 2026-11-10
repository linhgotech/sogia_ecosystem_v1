import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { Navbar } from '@/components/common/Navbar';
import { Footer } from '@/components/common/Footer';
import { ChatWidget } from '@/components/common/ChatWidget';

export const metadata: Metadata = {
  title: 'Hệ Sinh Thái So Giá (SoGia Ecosystem) | Nền Tảng So Giá Toàn Diện',
  description: 'Nền tảng So Giá Thông Minh đồng bộ 5 đến 7 nguồn hàng hóa, phát hiện giá ảo và bóc tách dữ liệu tài sản thẩm định giá theo Tiêu chuẩn Thẩm định giá Việt Nam số 08.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col bg-[#eef2f7] text-slate-800 antialiased font-sans">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <ChatWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
