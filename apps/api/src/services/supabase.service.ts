import { createClient, SupabaseClient } from '@supabase/supabase-js';

export class SupabaseService {
  private client: SupabaseClient | null = null;
  public readonly isConfigured: boolean;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      this.client = createClient(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      });
      this.isConfigured = true;
      console.log('[Supabase Service] Kết nối Supabase Cloud thành công.');
    } else {
      this.isConfigured = false;
      console.log('[Supabase Service] Chạy chế độ Local Store/Fallback (Chưa thiết lập SUPABASE_URL).');
    }
  }

  getClient(): SupabaseClient | null {
    return this.client;
  }

  /**
   * Tải ảnh snapshot bằng chứng lên Supabase Storage (WORM Policy)
   */
  async uploadSnapshotEvidence(fileName: string, fileBuffer: Buffer, mimeType = 'image/png'): Promise<string | null> {
    if (!this.client) return null;

    const { data, error } = await this.client.storage
      .from('evidence-snapshots')
      .upload(fileName, fileBuffer, {
        contentType: mimeType,
        upsert: false // Đảm bảo WORM (Write Once, Read Many) - Không cho phép ghi đè
      });

    if (error) {
      console.error('[Supabase Storage Error]', error);
      return null;
    }

    const { data: publicUrlData } = this.client.storage
      .from('evidence-snapshots')
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  }

  /**
   * Tạo Signed URL có thời hạn cho Báo cáo Hồ sơ Thẩm định PDF
   */
  async createSignedDossierUrl(filePath: string, expiresInSeconds = 900): Promise<string | null> {
    if (!this.client) return null;

    const { data, error } = await this.client.storage
      .from('dossier-reports')
      .createSignedUrl(filePath, expiresInSeconds);

    if (error) {
      console.error('[Supabase Signed URL Error]', error);
      return null;
    }

    return data.signedUrl;
  }
}

export const supabaseService = new SupabaseService();
