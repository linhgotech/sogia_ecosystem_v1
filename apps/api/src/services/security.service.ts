import crypto from 'crypto';

export class SecurityService {
  private readonly secretKey: string;

  constructor() {
    this.secretKey = process.env.SEPAY_WEBHOOK_SECRET || process.env.JWT_SECRET || 'NexusVal_Master_Security_Key_2026';
  }

  /**
   * GIẢI THUẬT 1: TIMING-SAFE HMAC VERIFICATION (CHỐNG TẤN CÔNG BẰNG KÊNH THỜI GIAN)
   * Sử dụng crypto.timingSafeEqual ngăn chặn triệt để hacker dò tìm secret key qua độ trễ CPU.
   */
  verifyTimingSafeHmac(incomingHeader: string | undefined, expectedToken: string): boolean {
    if (!incomingHeader) return false;

    const cleanIncoming = incomingHeader.replace(/Bearer\s+|Apikey\s+/i, '').trim();

    const expectedBuffer = Buffer.from(expectedToken);
    const incomingBuffer = Buffer.from(cleanIncoming);

    if (expectedBuffer.length !== incomingBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, incomingBuffer);
  }

  /**
   * GIẢI THUẬT 2: KHÓA CHỐNG PHÁT LẠI (IDEMPOTENCY & ANTI-REPLAY ATTACK FILTER)
   * Tạo chữ ký số băm SHA-256 định danh độc bản cho từng giao dịch ngân hàng
   */
  generatePayloadSignature(payload: any): string {
    const serialized = JSON.stringify(payload, Object.keys(payload).sort());
    return crypto.createHash('sha256').update(serialized).digest('hex');
  }

  /**
   * GIẢI THUẬT 3: TẠO TOKEN KÝ SỐ TẢI HỒ SƠ CÓ THỜI HẠN (EPHEMERAL SIGNED URL)
   * Chỉ cho phép tải hồ sơ PDF trong vòng 15 phút (900 giây), ngăn chặn việc chia sẻ link trái phép.
   */
  generateSignedDownloadToken(orderCode: string, ttlSeconds = 900): string {
    const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
    const payload = `${orderCode}:${expiresAt}`;
    const signature = crypto
      .createHmac('sha256', this.secretKey)
      .update(payload)
      .digest('hex');

    const token = Buffer.from(JSON.stringify({ orderCode, expiresAt, signature })).toString('base64url');
    return token;
  }

  /**
   * Xác thực Token tải hồ sơ có chữ ký HMAC-SHA256
   */
  verifySignedDownloadToken(orderCode: string, token: string): { valid: boolean; reason?: string } {
    try {
      const decodedJson = JSON.parse(Buffer.from(token, 'base64url').toString('utf-8'));
      const { orderCode: tokenOrderCode, expiresAt, signature } = decodedJson;

      if (tokenOrderCode !== orderCode) {
        return { valid: false, reason: 'Mã đơn hàng trong chữ ký không khớp.' };
      }

      const now = Math.floor(Date.now() / 1000);
      if (now > expiresAt) {
        return { valid: false, reason: 'Liên kết tải hồ sơ đã hết hạn bảo mật (quá 15 phút).' };
      }

      const expectedPayload = `${orderCode}:${expiresAt}`;
      const expectedSignature = crypto
        .createHmac('sha256', this.secretKey)
        .update(expectedPayload)
        .digest('hex');

      const sigBuffer = Buffer.from(signature);
      const expectedSigBuffer = Buffer.from(expectedSignature);

      if (sigBuffer.length !== expectedSigBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedSigBuffer)) {
        return { valid: false, reason: 'Chữ ký mật mã HMAC không hợp lệ.' };
      }

      return { valid: true };
    } catch {
      return { valid: false, reason: 'Cấu trúc token chữ ký bị sai lệch.' };
    }
  }

  /**
   * GIẢI THUẬT 4: MERKLE CHAIN OF CUSTODY (DÂY CHUYỀN BẢO CHỨNG TOÀN VẸN CHỨNG CỨ)
   * Kết nối bằng chứng hiện tại với mã băm của bằng chứng trước đó nhằm chống sửa đổi hồi tố.
   */
  calculateChainedEvidenceHash(params: {
    previousHash: string;
    sourceUrl: string;
    netPrice: number;
    scrapedAt: string;
    screenshotSha256: string;
  }): string {
    const content = `${params.previousHash}|${params.sourceUrl}|${params.netPrice}|${params.scrapedAt}|${params.screenshotSha256}`;
    return crypto.createHash('sha256').update(content).digest('hex');
  }
}

export const securityService = new SecurityService();
