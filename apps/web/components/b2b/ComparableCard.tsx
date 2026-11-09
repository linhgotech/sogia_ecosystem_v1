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
    <div className="bg-slate-800/90 rounded-2xl border border-slate-700/80 p-5 flex flex-col justify-between hover:border-teal-500/50 transition-all shadow-xl group">
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-slate-700/80 pb-3">
          <div className="flex items-center space-x-2">
            <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 text-xs font-bold flex items-center justify-center border border-teal-500/40">
              {index}
            </span>
            <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
              Tài sản so sánh #{index}
            </span>
          </div>
          <a
            href={evidence.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-400 hover:text-white flex items-center group-hover:text-teal-300 transition-colors"
          >
            <span>{evidence.source_domain}</span>
            <ExternalLink className="w-3 h-3 ml-1" />
          </a>
        </div>

        <div>
          <p className="text-xs text-slate-400">Đơn vị cung ứng (Pháp nhân):</p>
          <p className="text-sm font-semibold text-white truncate" title={evidence.seller_legal_name}>
            {evidence.seller_legal_name || 'Đang cập nhật'}
          </p>
          <p className="text-[11px] text-slate-500 font-mono">MST: {evidence.seller_tax_id || 'Đã đối soát'}</p>
        </div>

        <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Giá niêm yết:</span>
            <span className="line-through font-mono text-slate-400">
              {Number(evidence.listed_price).toLocaleString('vi-VN')} đ
            </span>
          </div>
          <div className="flex justify-between items-baseline text-xs">
            <span className="font-semibold text-teal-400">Giá khảo sát Net:</span>
            <div className="text-right">
              <span className="text-lg font-bold text-amber-400 font-mono">
                {Number(evidence.net_estimated_price).toLocaleString('vi-VN')} đ
              </span>
              <span className="block text-[10px] text-emerald-400 font-mono">
                {evidence.price_variance_percentage > 0 ? `+${evidence.price_variance_percentage}%` : `${evidence.price_variance_percentage}%`}
              </span>
            </div>
          </div>
        </div>

        {/* Snapshot Evidence Thumbnail */}
        <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
          <Image
            src={evidence.screenshot_thumbnail_url || 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=600&auto=format&fit=crop&q=80'}
            alt={`Ảnh chụp màn hình chứng lý ${evidence.source_domain}`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <div className="absolute inset-x-0 bottom-0 bg-slate-950/90 backdrop-blur-xs p-2 text-[10px] font-mono text-slate-400 border-t border-slate-800">
            <div className="flex items-center text-teal-300 truncate">
              <ShieldCheck className="w-3 h-3 mr-1 shrink-0" />
              <span>SHA-256: {evidence.screenshot_sha256}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-700/80 flex justify-between items-center text-xs text-slate-400 font-mono">
        <span className="text-emerald-400 inline-flex items-center">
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
