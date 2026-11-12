'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  className?: string;
}

export function BrandLogo({ size = 'md', href = '/', className = '' }: BrandLogoProps) {
  const imageSizes = {
    sm: { w: 36, h: 36 },
    md: { w: 46, h: 46 },
    lg: { w: 60, h: 60 }
  };

  const textSizes = {
    sm: 'text-base sm:text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl'
  };

  const sloganSizes = {
    sm: 'text-[8px] tracking-[0.24em]',
    md: 'text-[9.5px] tracking-[0.28em]',
    lg: 'text-[11px] tracking-[0.32em]'
  };

  const content = (
    <div className={`flex items-center space-x-3 group ${className}`}>
      {/* 3D GOLD SHIELD EMBLEM - TRANSPARENT BACKGROUND */}
      <div className="relative shrink-0 flex items-center justify-center p-1 rounded-2xl bg-[#eef2f7] shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] group-hover:shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] transition-all">
        <Image
          src="/logo.png"
          alt="SO GIÁ"
          width={imageSizes[size].w}
          height={imageSizes[size].h}
          className="object-contain drop-shadow-[0_4px_8px_rgba(180,83,9,0.32)] transition-transform duration-300 group-hover:scale-105"
          priority
        />
      </div>

      {/* 3D BRAND TEXT & SLOGAN */}
      <div className="flex flex-col justify-center select-none">
        <div
          className={`font-black tracking-tight leading-none ${textSizes[size]} transition-all`}
          style={{
            color: '#1e293b',
            textShadow:
              '0 1px 0 #cbd5e1, 0 2px 0 #94a3b8, 0 3px 2px rgba(15, 23, 42, 0.18), 0 0 8px rgba(245, 158, 11, 0.25)'
          }}
        >
          SO <span className="text-amber-500" style={{ textShadow: '0 1px 0 #d97706, 0 2px 0 #b45309, 0 3px 2px rgba(180, 83, 9, 0.3)' }}>GIÁ</span>
        </div>

        <span
          className={`block font-mono font-black uppercase text-amber-600/90 mt-1 ${sloganSizes[size]}`}
          style={{
            textShadow: '0 0.5px 0 rgba(245, 158, 11, 0.3)'
          }}
        >
          SO GIÁ CHUẨN
        </span>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
