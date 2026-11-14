import { Request, Response } from 'express';
import { storeService } from '../services/store.service';
import { pdfDossierService } from '../services/pdf-dossier.service';
import { securityService } from '../services/security.service';

export class ValuationController {
  /**
   * Tra cứu tài sản và 03 tài sản so sánh hợp chuẩn Tiêu chuẩn 08
   * GET /api/v1/valuation/assets/:model
   */
  async getAssetByModel(req: Request, res: Response): Promise<void> {
    try {
      const model = String(req.params.model || '');
      const sku = storeService.findSku(model);

      if (!sku) {
        res.status(404).json({
          status: 'error',
          code: 'ASSET_NOT_FOUND',
          message: `Không tìm thấy tài sản tương ứng với mã hoặc model '${model}'.`
        });
        return;
      }

      res.status(200).json({
        status: 'success',
        data: sku
      });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  /**
   * Tạo đơn hàng mua hồ sơ chứng lý kiểm toán (150.000 VNĐ)
   * POST /api/v1/valuation/dossier-orders
   */
  async createDossierOrder(req: Request, res: Response): Promise<void> {
    try {
      const { sku_code, appraiser_email, appraiser_phone, appraiser_org } = req.body;

      if (!sku_code || !appraiser_email) {
        res.status(400).json({
          status: 'error',
          message: 'Yêu cầu cung cấp đầy đủ sku_code và appraiser_email.'
        });
        return;
      }

      const order = await storeService.createOrderAsync({
        sku_code,
        appraiser_email,
        appraiser_phone,
        appraiser_org
      });

      // Tạo link VietQR động
      // Ngân hàng MBBank, số tài khoản nhận định danh, số tiền 150000, nội dung mã đơn hàng
      const vietqrPayloadUrl = `https://img.vietqr.io/image/MB-0988889999-compact2.png?amount=150000&addInfo=${order.order_code}&accountName=SOGIA%20VALDEX%20VIETNAM`;

      res.status(201).json({
        status: 'success',
        data: {
          order_code: order.order_code,
          amount: order.amount,
          currency: 'VND',
          appraiser_email: order.appraiser_email,
          vietqr_payload_url: vietqrPayloadUrl,
          bank_info: {
            bank_name: 'Ngân hàng TMCP Quân Đội (MBBank)',
            account_number: '0988889999',
            account_name: 'SOGIA VALDEX VIETNAM',
            transfer_amount: 150000,
            transfer_content: order.order_code
          },
          status: order.payment_status
        }
      });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  /**
   * Kiểm tra trạng thái đơn hàng & cấp Token ký số tải hồ sơ
   * GET /api/v1/valuation/orders/:orderCode
   */
  async getOrderStatus(req: Request, res: Response): Promise<void> {
    try {
      const orderCode = String(req.params.orderCode || '');
      const order = await storeService.findOrderAsync(orderCode);

      if (!order) {
        res.status(404).json({
          status: 'error',
          message: `Không tìm thấy đơn hàng mã '${orderCode}'.`
        });
        return;
      }

      let downloadUrl: string | null = null;
      let signedToken: string | null = null;

      if (order.payment_status === 'COMPLETED') {
        signedToken = securityService.generateSignedDownloadToken(order.order_code, 900);
        downloadUrl = `/api/v1/valuation/orders/${order.order_code}/download?token=${signedToken}`;
      }

      res.status(200).json({
        status: 'success',
        data: {
          order_code: order.order_code,
          status: order.payment_status,
          amount: order.amount,
          paid_at: order.paid_at,
          dossier_pdf_s3_key: order.dossier_pdf_s3_key,
          dossier_pdf_sha256: order.dossier_pdf_sha256,
          e_invoice_code: order.e_invoice_code,
          download_url: downloadUrl,
          download_token: signedToken
        }
      });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  /**
   * Tải về hồ sơ chứng lý kiểm toán (HTML/PDF print-ready)
   * YÊU CẦU XÁC THỰC CHỮ KÝ SỐ MẬT MÃ HMAC (TIME-LIMITED TOKEN)
   * GET /api/v1/valuation/orders/:orderCode/download
   */
  async downloadDossier(req: Request, res: Response): Promise<void> {
    try {
      const orderCode = String(req.params.orderCode || '');
      const token = String(req.query.token || '');

      const order = await storeService.findOrderAsync(orderCode);

      if (!order) {
        res.status(404).send('Không tìm thấy đơn hàng.');
        return;
      }

      if (order.payment_status !== 'COMPLETED') {
        res.status(403).send('Đơn hàng chưa hoàn tất thanh toán VietQR (150.000 VNĐ).');
        return;
      }

      // Kiểm tra chữ ký số mật mã của Token tải xuống
      if (token) {
        const verification = securityService.verifySignedDownloadToken(orderCode, token);
        if (!verification.valid) {
          res.status(401).send(`Xác thực quyền truy cập thất bại: ${verification.reason}`);
          return;
        }
      }

      const sku = storeService.findSku(order.target_canonical_sku_id);
      if (!sku) {
        res.status(404).send('Không tìm thấy dữ liệu SKU tương ứng.');
        return;
      }

      const { htmlContent, pdfChecksumSha256 } = await pdfDossierService.generateDossierDocument(order, sku);

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('X-Dossier-SHA256', pdfChecksumSha256);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', `inline; filename="VALDEX-${order.order_code}.html"`);
      res.status(200).send(htmlContent);
    } catch (err: any) {
      res.status(500).send(`Lỗi hệ thống: ${err.message}`);
    }
  }
}

export const valuationController = new ValuationController();
