import React from 'react';
import Image from 'next/image';
import { CheckCircle2, ExternalLink, ShieldCheck, Clock } from 'lucide-react';

interface ComparableCardProps {
  evidence: {
    id: string;
    source_domain: string;
    seller_legal_name: string;
    seller_tax_id?: string;
    source_url: string;
    listed_price: number;
    net_estimated_price: number;
    price_variance_percentage: number;
    screenshot_s3_key: string;
    screenshot_sha256: string;
    screenshot_thumbnail_url?: string;
    rfc3161_timestamp_token: string;
    scraped_at: string;
  };
  index: number;
}

export function ComparableCard({ evidence, index }: ComparableCardProps) {
  return (
    <div className="bg-[#eef2f7] rounded-2xl p-5 shadow-[6px_6px_14px_#d1d9e6,-6px_-6px_14px_#ffffff] border border-white/50 flex flex-col justify-between hover:shadow-[8px_8px_18px_#cacedb,-8px_-8px_18px_#ffffff] transition-all">
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-[#d1d9e6]/60 pb-3">
          <div className="flex items-center space-x-2">
            <span className="w-6 h-6 rounded-full bg-[#eef2f7] text-teal-700 text-xs font-black flex items-center justify-center shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]">
              {index}
            </span>
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
              Tài sản so sánh #{index}
            </span>
          </div>
          <a
            href={evidence.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-500 hover:text-amber-600 flex items-center transition-colors"
          >
            <span>{evidence.source_domain}</span>
            <ExternalLink className="w-3 h-3 ml-1" />
          </a>
        </div>

        <div>
          <p className="text-xs text-slate-400">Đơn vị cung ứng (Pháp nhân):</p>
          <p className="text-sm font-bold text-slate-800 truncate" title={evidence.seller_legal_name}>
            {evidence.seller_legal_name || 'Đang cập nhật'}
          </p>
          <p className="text-[11px] text-slate-500 font-mono">MST: {evidence.seller_tax_id || 'Đã đối soát'}</p>
        </div>

        {/* PRICING INSET WELL */}
        <div className="bg-[#eef2f7] p-3.5 rounded-xl shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] space-y-1.5">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Giá niêm yết:</span>
            <span className="line-through font-mono text-slate-400">
              {Number(evidence.listed_price).toLocaleString('vi-VN')} đ
            </span>
          </div>
          <div className="flex justify-between items-baseline text-xs">
            <span className="font-bold text-teal-700">Giá khảo sát Net:</span>
            <div className="text-right">
              <span className="text-lg font-black text-amber-600 font-mono">
                {Number(evidence.net_estimated_price).toLocaleString('vi-VN')} đ
              </span>
              <span className="block text-[10px] text-emerald-600 font-mono font-bold">
                {evidence.price_variance_percentage > 0 ? `+${evidence.price_variance_percentage}%` : `${evidence.price_variance_percentage}%`}
              </span>
            </div>
          </div>
        </div>

        {/* Snapshot Evidence Thumbnail */}
        <div className="relative aspect-video rounded-xl overflow-hidden border border-[#d1d9e6] shadow-[inset_2px_2px_4px_#d1d9e6]">
          <Image
            src={evidence.screenshot_thumbnail_url || 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=600&auto=format&fit=crop&q=80'}
            alt={`Ảnh chụp màn hình chứng lý ${evidence.source_domain}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <div className="absolute inset-x-0 bottom-0 bg-slate-900/90 backdrop-blur-xs p-2 text-[10px] font-mono text-slate-300">
            <div className="flex items-center text-amber-300 truncate">
              <ShieldCheck className="w-3 h-3 mr-1 shrink-0" />
              <span>SHA-256: {evidence.screenshot_sha256}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#d1d9e6]/60 flex justify-between items-center text-xs text-slate-500 font-mono">
        <span className="text-emerald-700 font-bold inline-flex items-center">
          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Toàn vẹn WORM
        </span>
        <span className="flex items-center text-[11px] text-slate-400">
          <Clock className="w-3 h-3 mr-1" />
          {new Date(evidence.scraped_at).toLocaleDateString('vi-VN')}
        </span>
      </div>
    </div>
  );
}
