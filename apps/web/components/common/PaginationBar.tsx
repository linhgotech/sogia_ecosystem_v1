'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  labelPrefix?: string;
  labelSuffix?: string;
}

export default function PaginationBar({
  currentPage,
  pageSize,
  totalItems,
  pageSizeOptions = [5, 10, 20, 50],
  onPageChange,
  onPageSizeChange,
  labelPrefix = 'Hiển thị',
  labelSuffix = 'dòng / trang',
}: PaginationBarProps) {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * safePageSize + 1;
  const endItem = Math.min(totalItems, safePage * safePageSize);

  const buildPageNumbers = (): (number | 'ellipsis-left' | 'ellipsis-right')[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | 'ellipsis-left' | 'ellipsis-right')[] = [1];
    if (safePage > 3) pages.push('ellipsis-left');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let p = start; p <= end; p++) {
      pages.push(p);
    }
    if (safePage < totalPages - 2) pages.push('ellipsis-right');
    pages.push(totalPages);
    return pages;
  };

  if (totalItems === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[#d1d9e6]/50">
      {/* Row-count selector: labels strictly OUTSIDE <select>, ONLY numbers inside <option> */}
      <div className="flex items-center gap-2 text-xs text-slate-600 font-semibold flex-wrap">
        <span>{labelPrefix}</span>
        <select
          aria-label="Số dòng mỗi trang"
          value={safePageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="px-3 py-1.5 rounded-xl bg-[#eef2f7] text-slate-800 font-mono font-bold text-xs shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] focus:outline-none cursor-pointer"
        >
          {pageSizeOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <span>{labelSuffix}</span>
        <span className="text-slate-400 font-mono ml-1">
          ({startItem}–{endItem} / {totalItems})
        </span>
      </div>

      {/* Page Controls */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Trang trước"
          className="w-8 h-8 rounded-xl bg-[#eef2f7] shadow-[3px_3px_6px_#d1d9e6,-3px_-3px_6px_#ffffff] flex items-center justify-center text-slate-600 hover:text-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {buildPageNumbers().map((item) => {
          if (item === 'ellipsis-left' || item === 'ellipsis-right') {
            return (
              <span key={item} className="px-1.5 text-xs font-mono text-slate-400">
                ...
              </span>
            );
          }
          const isActive = item === safePage;
          return (
            <button
              key={item}
              type="button"
              onClick={() => {
                if (item !== safePage) onPageChange(item);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`min-w-[32px] h-8 px-2 rounded-xl text-xs font-mono font-bold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-white shadow-[3px_3px_7px_rgba(245,158,11,0.4),-2px_-2px_5px_#ffffff]'
                  : 'bg-[#eef2f7] text-slate-600 shadow-[3px_3px_6px_#d1d9e6,-3px_-3px_6px_#ffffff] hover:text-slate-900'
              }`}
            >
              {item}
            </button>
          );
        })}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Trang sau"
          className="w-8 h-8 rounded-xl bg-[#eef2f7] shadow-[3px_3px_6px_#d1d9e6,-3px_-3px_6px_#ffffff] flex items-center justify-center text-slate-600 hover:text-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
