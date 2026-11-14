import { storeService } from './store.service';
import { pdfDossierService } from './pdf-dossier.service';
import { securityService } from './security.service';
import { SePayWebhookPayload } from '../types';

export class SepayWebhookService {
  // Bộ nhớ đệm Idempotency chống tấn công phát lại (Anti-Replay Attack Cache)
  private readonly processedSignatures = new Set<string>();

  /**
   * Tiếp nhận và phân giải Webhook biến động số dư từ SePAY / Ngân hàng (VietQR)
   * Tích hợp giải thuật Idempotency & Tạo Token Ký Số Tải Hồ Sơ Bảo Mật
   */
  async handleIncomingPayment(payload: SePayWebhookPayload) {
    const { content, transferAmount, referenceCode } = payload;
    console.log(`[SePAY Webhook] Nhận biến động số dư: ${transferAmount} VND. Nội dung: "${content}"`);

    if (!content) {
      return { success: false, message: 'Thiếu nội dung biến động số dư giao dịch.' };
    }

    // 1. Chống Tấn Công Phát Lại (Anti-Replay Attack Check)
    const payloadSignature = securityService.generatePayloadSignature({
      content,
      transferAmount,
      referenceCode: referenceCode || 'NO_REF'
    });

    if (this.processedSignatures.has(payloadSignature)) {
      console.warn(`[Anti-Replay Alert] Giao dịch ${referenceCode} đã được xử lý trước đó. Chặn lặp lệnh.`);
      return {
        success: true,
        message: 'Idempotent request: Transaction already processed.',
        status: 'ALREADY_PROCESSED'
      };
    }

    // 2. Trích xuất mã giao dịch dạng SOGIAXXXXXX
    const match = content.match(/SOGIA\d{6}/i);
    if (!match) {
      return {
        success: false,
        message: 'Không tìm thấy mã đơn hàng SOGIA hợp lệ trong nội dung chuyển khoản.'
      };
    }

    const orderCode = match[0].toUpperCase();
    const order = await storeService.findOrderAsync(orderCode);

    if (!order) {
      console.warn(`[SePAY Webhook] Không tìm thấy đơn hàng mã ${orderCode}`);
      return { success: false, message: `Đơn hàng ${orderCode} không tồn tại trong hệ thống.` };
    }

    // Kiểm tra trạng thái nếu đã hoàn tất trước đó
    if (order.payment_status === 'COMPLETED') {
      console.log(`[SePAY Webhook] Đơn hàng ${orderCode} đã hoàn tất thanh toán trước đó.`);
      return { success: true, orderCode, status: 'ALREADY_COMPLETED' };
    }

    // 3. Kiểm tra số tiền thanh toán (Chống Underpayment)
    if (Number(transferAmount) < Number(order.amount)) {
      console.warn(`[SePAY Webhook] Đơn hàng ${orderCode} thiếu tiền: Đã chuyển ${transferAmount}/${order.amount} VND`);
      await storeService.updateOrderAsync(orderCode, {
        payment_status: 'UNDERPAID',
        bank_reference: referenceCode || 'UNDERPAID_DETECTED'
      });
      return { success: false, orderCode, message: 'Phát hiện chuyển thiếu tiền thanh toán (Underpaid amount detected).' };
    }

    // 4. Lấy SKU mục tiêu để render hồ sơ chứng lý
    const sku = storeService.findSku(order.target_canonical_sku_id);
    let pdfKey = `dossiers/${orderCode}-evidence.pdf`;
    let pdfHash = 'PENDING_HASH';

    if (sku) {
      const { pdfChecksumSha256 } = await pdfDossierService.generateDossierDocument(order, sku);
      pdfHash = pdfChecksumSha256;
    }

    // 5. Tạo Token Ký Số Tải Hồ Sơ (HMAC Signed Token có hạn 15 phút)
    const signedDownloadToken = securityService.generateSignedDownloadToken(orderCode, 900);

    // 6. Tạo mã hóa đơn điện tử tự động (Mã ngành 6311 - Thuế suất GTGT 0%)
    const eInvoiceCode = `EINV-SOGIA-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    // Cập nhật trạng thái đơn hàng thành COMPLETED
    const updatedOrder = await storeService.updateOrderAsync(orderCode, {
      payment_status: 'COMPLETED',
      sepay_transaction_id: referenceCode || `SEPAY-${Date.now()}`,
      bank_reference: referenceCode,
      paid_at: new Date().toISOString(),
      dossier_pdf_s3_key: pdfKey,
      dossier_pdf_sha256: pdfHash,
      e_invoice_code: eInvoiceCode
    });

    // Đánh dấu đã xử lý chữ ký để chống phát lại
    this.processedSignatures.add(payloadSignature);

    console.log(`[SePAY Webhook] KÍCH HOẠT THÀNH CÔNG: Mở khóa đơn hàng ${orderCode} cho ${updatedOrder.appraiser_email}. Hóa đơn VAT: ${eInvoiceCode}`);

    return {
      success: true,
      orderCode,
      status: 'FULFILLED',
      downloadUrl: `/api/v1/valuation/orders/${orderCode}/download?token=${signedDownloadToken}`,
      signedToken: signedDownloadToken,
      eInvoiceCode
    };
  }
}

export const sepayWebhookService = new SepayWebhookService();
