import { storeService } from './store.service';
import { pdfDossierService } from './pdf-dossier.service';
import { SePayWebhookPayload } from '../types';

export class SepayWebhookService {
  /**
   * Tiếp nhận và phân giải Webhook biến động số dư từ SePAY / Ngân hàng (VietQR)
   */
  async handleIncomingPayment(payload: SePayWebhookPayload) {
    const { content, transferAmount, referenceCode } = payload;
    console.log(`[SePAY Webhook] Nhận biến động số dư: ${transferAmount} VND. Nội dung: "${content}"`);

    if (!content) {
      return { success: false, message: 'Missing transaction content.' };
    }

    // Trích xuất mã giao dịch dạng SOGIAXXXXXX
    const match = content.match(/SOGIA\d{6}/i);
    if (!match) {
      return {
        success: false,
        message: 'No matching SOGIA transaction code found in transaction narration.'
      };
    }

    const orderCode = match[0].toUpperCase();
    const order = storeService.findOrder(orderCode);

    if (!order) {
      console.warn(`[SePAY Webhook] Không tìm thấy đơn hàng mã ${orderCode}`);
      return { success: false, message: `Order ${orderCode} does not exist.` };
    }

    // Kiểm tra trạng thái nếu đã hoàn tất trước đó (idempotency)
    if (order.payment_status === 'COMPLETED') {
      console.log(`[SePAY Webhook] Đơn hàng ${orderCode} đã được xử lý trước đó.`);
      return { success: true, orderCode, status: 'ALREADY_COMPLETED' };
    }

    // Kiểm tra số tiền thanh toán
    if (Number(transferAmount) < Number(order.amount)) {
      console.warn(`[SePAY Webhook] Đơn hàng ${orderCode} thiếu tiền: Đã chuyển ${transferAmount}/${order.amount} VND`);
      storeService.updateOrder(orderCode, {
        payment_status: 'UNDERPAID',
        bank_reference: referenceCode || 'UNDERPAID_DETECTED'
      });
      return { success: false, orderCode, message: 'Underpaid amount detected.' };
    }

    // Lấy SKU mục tiêu để render hồ sơ chứng lý
    const sku = storeService.findSku(order.target_canonical_sku_id);
    let pdfKey = `dossiers/${orderCode}-evidence.pdf`;
    let pdfHash = 'PENDING_HASH';

    if (sku) {
      const { pdfChecksumSha256 } = await pdfDossierService.generateDossierDocument(order, sku);
      pdfHash = pdfChecksumSha256;
    }

    // Tạo mã hóa đơn điện tử tự động (Mã ngành 6311 - Thuế suất GTGT 0%)
    const eInvoiceCode = `EINV-SOGIA-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    // Cập nhật trạng thái đơn hàng thành COMPLETED
    const updatedOrder = storeService.updateOrder(orderCode, {
      payment_status: 'COMPLETED',
      sepay_transaction_id: referenceCode || `SEPAY-${Date.now()}`,
      bank_reference: referenceCode,
      paid_at: new Date().toISOString(),
      dossier_pdf_s3_key: pdfKey,
      dossier_pdf_sha256: pdfHash,
      e_invoice_code: eInvoiceCode
    });

    console.log(`[SePAY Webhook] KÍCH HOẠT THÀNH CÔNG: Mở khóa đơn hàng ${orderCode} cho ${updatedOrder.appraiser_email}. Hóa đơn VAT: ${eInvoiceCode}`);

    return {
      success: true,
      orderCode,
      status: 'FULFILLED',
      downloadUrl: `/api/v1/valuation/orders/${orderCode}/download`,
      eInvoiceCode
    };
  }
}

export const sepayWebhookService = new SepayWebhookService();
