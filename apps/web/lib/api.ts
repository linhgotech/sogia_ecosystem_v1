/**
 * Chuẩn hóa Backend API Base URL cho toàn bộ Frontend (Client & SSR).
 * - Khi cấu hình NEXT_PUBLIC_API_URL (Vercel -> Render), gọi trực tiếp tới Render để tránh timeout rewrite 25s khi Cold Start.
 * - Khi chạy localhost/127.0.0.1 mà chưa set NEXT_PUBLIC_API_URL, dùng đường dẫn tương đối '' để đi qua Next.js rewrites (-> http://localhost:4000).
 * - Ở môi trường production nếu thiếu NEXT_PUBLIC_API_URL, fallback về https://sogia-backend-api.onrender.com.
 */
export function getApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return '';
    }
  }

  return process.env.NODE_ENV === 'production'
    ? 'https://sogia-backend-api.onrender.com'
    : '';
}
