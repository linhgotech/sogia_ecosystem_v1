'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LegacySoiGiaRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/so-gia');
  }, [router]);

  return (
    <div className="min-h-screen py-20 px-4 flex flex-col items-center justify-center space-y-4">
      <div className="w-10 h-10 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
      <p className="text-sm text-slate-500 font-mono">Đang chuyển hướng sang Phân Hệ So Giá...</p>
    </div>
  );
}
