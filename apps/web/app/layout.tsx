import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { Navbar } from '@/components/common/Navbar';
import { Footer } from '@/components/common/Footer';

export const metadata: Metadata = {
  title: 'SO GIÁ | SO GIÁ CHUẨN',
  description: 'Nền tảng So Giá Chuẩn & Thẩm định giá tài sản đa ngành uy tín toàn quốc. Đồng bộ nguồn hàng, bóc tách giá trị thực tế và bảo chứng chứng lý số SHA-256.',
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/icon.png'
  }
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
        </AuthProvider>
      </body>
    </html>
  );
}
