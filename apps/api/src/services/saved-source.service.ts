import crypto from 'crypto';
import { UserSavedSourceItem } from '../types';
import { dbSyncService } from './db-sync.service';

export class SavedSourceService {
  private savedMap: Map<string, UserSavedSourceItem> = new Map(); // id -> item

  constructor() {
    const isTestEnv = process.env.NODE_ENV === 'test' || Boolean(process.env.JEST_WORKER_ID);
    if (isTestEnv) {
      this.initDefaultSavedSources();
    }
  }

  private initDefaultSavedSources() {
    const demoItems: UserSavedSourceItem[] = [
      {
        id: 'save-01',
        user_id: 'u1000000-0000-0000-0000-000000000001', // Regular demo user
        evidence_id: 'ev-bds-vh-01',
        canonical_asset_id: 'asset-bds-01',
        product_name: 'Căn Hộ Vinhomes Grand Park 2PN 68m2 Sổ Hồng Riêng',
        category_id: 'bat-dong-san',
        seller_name: 'Chủ Đầu Tư Vinhomes & Đại Lý F1',
        source_url: 'https://batdongsan.com.vn/can-ho-vinhomes-grand-park',
        saved_price: 2450000000,
        current_price: 2450000000,
        user_notes: 'Đã gọi ban quản lý check pháp lý: Sổ hồng sở hữu lâu dài, view công viên 36ha.',
        tags: ['Bất Động Sản', 'Chung Cư', 'Đã Kiểm Chứng'],
        alert_on_price_change: true,
        provenance_score: 98,
        sha256_proof: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        saved_at: '2026-11-09T14:20:00Z'
      },
      {
        id: 'save-02',
        user_id: 'u1000000-0000-0000-0000-000000000001',
        evidence_id: 'ev-car-cross-01',
        canonical_asset_id: 'asset-car-01',
        product_name: 'Toyota Corolla Cross 1.8V 2023 Siêu Lướt 15.000km',
        category_id: 'xe-o-to',
        seller_name: 'Toyota Sure Xe Cũ Chính Hãng',
        source_url: 'https://xe.chotot.com/toyota-corolla-cross-2023',
        saved_price: 785000000,
        current_price: 770000000,
        user_notes: 'Lịch sử bảo dưỡng hãng đầy đủ 100%, sơn zin 98%, bao test hãng.',
        tags: ['Xe Ô Tô', 'Toyota Cross', 'Bao Test Hãng'],
        alert_on_price_change: true,
        provenance_score: 95,
        sha256_proof: 'c2e4f8d9b1a03456789abcdef0123456789abcdef0123456789abcdef0123456',
        saved_at: '2026-11-10T09:15:00Z'
      }
    ];

    for (const item of demoItems) {
      this.savedMap.set(item.id, item);
    }
  }

  async saveSource(userId: string, data: {
    evidenceId: string;
    canonicalAssetId?: string;
    productName: string;
    categoryId: string;
    sellerName: string;
    sourceUrl: string;
    savedPrice: number;
    currentPrice?: number;
    userNotes?: string;
    tags?: string[];
    alertOnPriceChange?: boolean;
    provenanceScore?: number;
    sha256Proof?: string;
  }): Promise<UserSavedSourceItem> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.upsertSavedSource({
        userId,
        evidenceId: data.evidenceId,
        canonicalAssetId: data.canonicalAssetId || 'GENERAL',
        productName: data.productName,
        categoryId: data.categoryId,
        sellerName: data.sellerName,
        sourceUrl: data.sourceUrl,
        savedPrice: data.savedPrice,
        currentPrice: data.currentPrice,
        userNotes: data.userNotes,
        tags: data.tags,
        alertOnPriceChange: data.alertOnPriceChange,
        provenanceScore: data.provenanceScore,
        sha256Proof: data.sha256Proof
      });
    }

    // Kiểm tra xem đã lưu chưa
    for (const item of this.savedMap.values()) {
      if (item.user_id === userId && item.evidence_id === data.evidenceId) {
        // Cập nhật lại ghi chú
        item.user_notes = data.userNotes || item.user_notes;
        item.alert_on_price_change = data.alertOnPriceChange ?? item.alert_on_price_change;
        return item;
      }
    }

    const id = crypto.randomUUID();
    const newItem: UserSavedSourceItem = {
      id,
      user_id: userId,
      evidence_id: data.evidenceId,
      canonical_asset_id: data.canonicalAssetId || crypto.randomUUID(),
      product_name: data.productName,
      category_id: data.categoryId,
      seller_name: data.sellerName,
      source_url: data.sourceUrl,
      saved_price: data.savedPrice,
      current_price: data.currentPrice || data.savedPrice,
      user_notes: data.userNotes || 'Đã lưu nguồn khảo sát giá trị để theo dõi.',
      tags: data.tags || ['Nguồn Tin Cậy'],
      alert_on_price_change: data.alertOnPriceChange ?? true,
      provenance_score: data.provenanceScore || 95,
      sha256_proof: data.sha256Proof || crypto.randomBytes(32).toString('hex'),
      saved_at: new Date().toISOString()
    };

    this.savedMap.set(id, newItem);
    return newItem;
  }

  async getSavedSourcesByUser(userId: string): Promise<UserSavedSourceItem[]> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.listSavedSourcesByUser(userId);
    }

    const list: UserSavedSourceItem[] = [];
    for (const item of this.savedMap.values()) {
      if (item.user_id === userId) {
        list.push(item);
      }
    }
    return list.sort((a, b) => new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime());
  }

  async deleteSavedSource(userId: string, savedId: string): Promise<boolean> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.deleteSavedSource(userId, savedId);
    }

    const item = this.savedMap.get(savedId);
    if (item && item.user_id === userId) {
      return this.savedMap.delete(savedId);
    }

    for (const [key, entry] of this.savedMap.entries()) {
      if (entry.user_id === userId && entry.evidence_id === savedId) {
        return this.savedMap.delete(key);
      }
    }
    return false;
  }

  async bulkDeleteSavedSources(userId: string, savedIds: string[]): Promise<string[]> {
    if (dbSyncService.isEnabled) {
      const deletedCount = await dbSyncService.bulkDeleteSavedSources(userId, savedIds);
      return savedIds.slice(0, deletedCount);
    }

    const deletedIds: string[] = [];
    for (const savedId of savedIds) {
      const item = this.savedMap.get(savedId);
      if (item && item.user_id === userId) {
        if (this.savedMap.delete(savedId)) {
          deletedIds.push(savedId);
        }
      }
    }
    return deletedIds;
  }

  async getAllSavedSourcesCount(): Promise<number> {
    if (dbSyncService.isEnabled) {
      return dbSyncService.countAllSavedSources();
    }
    return this.savedMap.size;
  }
}

export const savedSourceService = new SavedSourceService();
