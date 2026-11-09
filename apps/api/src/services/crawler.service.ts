import crypto from 'crypto';
import { MarketEvidenceItem } from '../types';
import { securityService } from './security.service';

export interface CrawlTarget {
  sku_id: string;
  source_domain: string;
  seller_legal_name: string;
  seller_tax_id?: string;
  source_url: string;
  listed_price: number;
  net_estimated_price: number;
}

export class CrawlerService {
  private readonly proxyPool = [
    'res-vn-hcm-01.smartproxy.io:10001',
    'res-vn-hanoi-02.brightdata.com:22225',
    'res-vn-danang-03.oxylabs.io:8001'
  ];

  // Lưu trữ mã băm block trước đó phục vụ Merkle Chain of Custody
  private lastEvidenceHash = '0000000000000000000000000000000000000000000000000000000000000000';

  /**
   * Giả lập tiến trình cào dữ liệu phân tán có gắn residential proxy xoay vòng,
   * chụp ảnh màn hình full-page, băm SHA-256 bất biến, đóng dấu thời gian RFC 3161
   * và thiết lập Dây chuyền bảo chứng toàn vẹn (Chain of Custody).
   */
  async crawlAndCaptureEvidence(target: CrawlTarget): Promise<MarketEvidenceItem> {
    const selectedProxy = this.proxyPool[Math.floor(Math.random() * this.proxyPool.length)];
    const timestampIso = new Date().toISOString();

    // Giả lập DOM snapshot buffer và tính mã băm SHA-256
    const simulatedSnapshotBuffer = Buffer.from(
      `DOM_SNAPSHOT_FOR_${target.source_url}_CAPTURED_VIA_${selectedProxy}_AT_${timestampIso}`
    );
    const sha256Checksum = crypto.createHash('sha256').update(simulatedSnapshotBuffer).digest('hex');

    // Giả lập dấu thời gian RFC 3161 chuẩn TSA
    const rfc3161Token = `TOKEN_RFC3161_VNPT_TSA_${new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14)}_SHA256_${sha256Checksum.substring(0, 16)}`;

    // Tính mã băm Merkle Chained Hash
    const chainedHash = securityService.calculateChainedEvidenceHash({
      previousHash: this.lastEvidenceHash,
      sourceUrl: target.source_url,
      netPrice: target.net_estimated_price,
      scrapedAt: timestampIso,
      screenshotSha256: sha256Checksum
    });
    this.lastEvidenceHash = chainedHash;

    const s3Key = `evidence/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}/${crypto.randomUUID()}.png`;

    const variance = Number(
      (((target.net_estimated_price - target.listed_price) / target.listed_price) * 100).toFixed(2)
    );

    const evidence: MarketEvidenceItem = {
      id: crypto.randomUUID(),
      canonical_sku_id: target.sku_id,
      source_domain: target.source_domain,
      seller_legal_name: target.seller_legal_name,
      seller_tax_id: target.seller_tax_id,
      source_url: target.source_url,
      listed_price: target.listed_price,
      net_estimated_price: target.net_estimated_price,
      price_variance_percentage: variance,
      currency: 'VND',
      screenshot_s3_key: s3Key,
      screenshot_sha256: sha256Checksum,
      screenshot_thumbnail_url: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=600&auto=format&fit=crop&q=80',
      rfc3161_timestamp_token: rfc3161Token,
      scraped_at: timestampIso,
      is_active: true
    };

    return evidence;
  }
}

export const crawlerService = new CrawlerService();
