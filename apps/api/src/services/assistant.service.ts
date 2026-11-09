import { storeService } from './store.service';

export class AssistantService {
  async processChat(message: string, contextSku?: string): Promise<string> {
    const text = message.toLowerCase();

    // 1. Nếu hỏi về Tiêu chuẩn Thẩm định giá số 08
    if (text.includes('tiêu chuẩn') || text.includes('số 08') || text.includes('pháp lý') || text.includes('kiểm toán')) {
      return `Hệ thống ValDex vận hành nghiêm ngặt theo Tiêu chuẩn Thẩm định giá Việt Nam số 08 (Cách tiếp cận từ thị trường):
- Mỗi mã SKU cung cấp tối thiểu 03 tài sản so sánh giao dịch thực tế trên thị trường mở.
- Mọi bằng chứng gồm: Tên pháp nhân người bán, MST, URL nguồn, giá niêm yết, giá khảo sát net sau chiết khấu.
- Lưu trữ toàn vẹn: Ảnh chụp toàn trang nguyên trạng được lưu trên WORM Object Storage, khóa bằng mã băm SHA-256 và tem thời gian RFC 3161 TSA.
- Hồ sơ PDF có mã QR đối soát trực tiếp, sẵn sàng phục vụ kiểm toán và thanh tra.`;
    }

    // 2. Nếu hỏi về thanh toán VietQR / 150.000đ / Hóa đơn
    if (text.includes('thanh toán') || text.includes('vietqr') || text.includes('150') || text.includes('hóa đơn')) {
      return `Quy trình thanh toán và tải hồ sơ diễn ra tự động 100%:
1. Quý Thẩm định viên quét mã VietQR động 150.000 VNĐ qua bất kỳ ứng dụng ngân hàng nào (MBBank, Vietcombank, Techcombank...).
2. Nội dung chuyển khoản chứa mã định danh (ví dụ SOGIA123456).
3. Hệ thống kết nối Webhook SePAY, tự động kích hoạt mở khóa file PDF trong < 2 giây.
4. Tự động xuất hóa đơn điện tử VAT (thuế suất GTGT 0% theo Mã ngành 6311) gửi về email của bạn.`;
    }

    // 3. Nếu hỏi về SKU cụ thể (ví dụ Yanmar EF494T, Kubota)
    if (contextSku || text.includes('yanmar') || text.includes('ef494t') || text.includes('kubota') || text.includes('l5018')) {
      const query = contextSku || (text.includes('yanmar') ? 'EF494T' : 'L5018');
      const sku = storeService.findSku(query);
      if (sku) {
        return `Dữ liệu tài sản ${sku.canonical_name} (Mã: ${sku.sku_code}):
- Hiện có sẵn ${sku.evidences.length} tài sản so sánh thị trường độc lập đã được xác minh pháp nhân.
- Giá khảo sát Net dao động: ${Number(sku.evidences[sku.evidences.length - 1].net_estimated_price).toLocaleString('vi-VN')} đ - ${Number(sku.evidences[0].net_estimated_price).toLocaleString('vi-VN')} đ.
- Bằng chứng lưu trữ nguyên trạng với mã băm SHA-256: ${sku.evidences[0].screenshot_sha256.substring(0, 16)}...
Bạn có thể bấm nút "Tải Trọn Bộ Hồ Sơ Kiểm Toán" ngay trên màn hình để quét VietQR và tải file PDF!`;
      }
    }

    // 4. Nếu hỏi về bóc phốt giá ảo / SoiDeal
    if (text.includes('giá ảo') || text.includes('soi deal') || text.includes('sale') || text.includes('shopee') || text.includes('tiktok')) {
      return `Công cụ B2C SoiDeal của chúng tôi tự động:
1. Thu thập dữ liệu biến động giá trong 90 ngày liên tục.
2. Phát hiện các chiêu trò 'tăng giá trước khi sale' để bóc trần mức giảm giá ảo.
3. Tự động tìm kiếm các tổng kho sỉ và gian hàng chính hãng uy tín có mức giá xuất xưởng rẻ hơn từ 15% - 35%.`;
    }

    // Phản hồi mặc định
    return `Chào Quý Thẩm định viên! Tôi là Trợ lý AI của Hệ sinh thái So Giá. Tôi có thể hỗ trợ bạn:
- Tra cứu dữ liệu 3 tài sản so sánh cho máy móc thiết bị theo Tiêu chuẩn TĐG số 08.
- Kiểm tra tính hợp lệ của mã băm SHA-256 và tem thời gian RFC 3161 trên hồ sơ chứng lý.
- Hướng dẫn thanh toán VietQR tự động 150.000 VNĐ và nhận hóa đơn điện tử VAT.
Bạn cần kiểm tra tài sản hay quy chuẩn nào?`;
  }
}

export const assistantService = new AssistantService();
