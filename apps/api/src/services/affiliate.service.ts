export interface B2CAnalysisResult {
  productUrl: string;
  platform: string;
  productTitle: string;
  currentPrice: number;
  originalPrice: number;
  lowestPrice90Days: number;
  highestPrice90Days: number;
  averagePrice90Days: number;
  fakeSaleDetected: boolean;
  fakeSaleRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  fakeSaleReason?: string;
  priceHistory: Array<{ date: string; price: number }>;
  betterDeals: Array<{
    sellerName: string;
    sellerType: string;
    price: number;
    savings: number;
    affiliateDeeplink: string;
  }>;
}

export class AffiliateService {
  /**
   * Phân tích đường link sản phẩm B2C từ Shopee, TikTok Shop, Lazada
   * Nhận diện giá ảo, bóc tách lịch sử giá và tạo link điều hướng Affiliate
   */
  async analyzeProductLink(productUrl: string): Promise<B2CAnalysisResult> {
    const url = productUrl.toLowerCase();
    let platform = 'Shopee';
    let title = 'Sản phẩm tiêu dùng được khảo sát';
    let basePrice = 450000;

    if (url.includes('tiktok.com')) {
      platform = 'TikTok Shop';
      title = 'Tai nghe không dây chống ồn TWS ANC Pro';
      basePrice = 520000;
    } else if (url.includes('lazada.vn')) {
      platform = 'Lazada';
      title = 'Nồi chiên không dầu điện tử 6.5L Inox 304';
      basePrice = 1250000;
    } else if (url.includes('shopee.vn')) {
      platform = 'Shopee';
      title = 'Máy hút bụi mini cầm tay công suất cao 120W';
      basePrice = 389000;
    }

    // Giả lập lịch sử giá 90 ngày
    const today = new Date();
    const priceHistory: Array<{ date: string; price: number }> = [];
    for (let i = 90; i >= 0; i -= 10) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      // Giả lập hiện tượng tăng giá trước đợt sale (giá ảo)
      let p = basePrice;
      if (i <= 20 && i > 5) {
        p = Math.round(basePrice * 1.35); // Giá ảo tăng vọt 35%
      } else if (i <= 5) {
        p = Math.round(basePrice * 1.15); // Hạ xuống nhưng vẫn đắt hơn bình thường
      }
      priceHistory.push({
        date: d.toISOString().split('T')[0],
        price: p
      });
    }

    const currentPrice = priceHistory[priceHistory.length - 1].price;
    const lowest = Math.min(...priceHistory.map((x) => x.price));
    const highest = Math.max(...priceHistory.map((x) => x.price));
    const avg = Math.round(priceHistory.reduce((a, b) => a + b.price, 0) / priceHistory.length);

    const isFakeSale = currentPrice > lowest * 1.1;

    // Gợi ý nguồn hàng đại lý / xưởng chính ngạch rẻ hơn kèm link Affiliate
    const betterDeals = [
      {
        sellerName: 'Tổng Kho Sỉ Gia Dụng & Công Nghệ Miền Nam (Kho Tổng)',
        sellerType: 'Tổng Kho Phân Phối',
        price: lowest,
        savings: currentPrice - lowest,
        affiliateDeeplink: `/api/v1/soideal/redirect?platform=${platform}&target=kho_tong&sku=${encodeURIComponent(title)}&subid=soideal_b2c`
      },
      {
        sellerName: 'Gian Hàng Chính Hãng Shopee Mall / Flagship',
        sellerType: 'Mall Chính Thức',
        price: Math.round(lowest * 1.05),
        savings: currentPrice - Math.round(lowest * 1.05),
        affiliateDeeplink: `/api/v1/soideal/redirect?platform=${platform}&target=mall_chinh_hang&sku=${encodeURIComponent(title)}&subid=soideal_b2c`
      }
    ];

    return {
      productUrl,
      platform,
      productTitle: title,
      currentPrice,
      originalPrice: highest,
      lowestPrice90Days: lowest,
      highestPrice90Days: highest,
      averagePrice90Days: avg,
      fakeSaleDetected: isFakeSale,
      fakeSaleRiskLevel: isFakeSale ? 'HIGH' : 'LOW',
      fakeSaleReason: isFakeSale
        ? `Giá hiện tại (${currentPrice.toLocaleString('vi-VN')} đ) cao hơn 25% so với mức đáy 90 ngày. Gian hàng có dấu hiệu nâng giá trước khi chạy chương trình khuyến mãi ảo.`
        : 'Giá sản phẩm tương đối bình ổn so với chu kỳ 90 ngày.',
      priceHistory,
      betterDeals
    };
  }

  /**
   * Tạo đường link Affiliate chính ngạch có gắn UTM, Cookie tracking 30 ngày
   */
  generateAffiliateDeeplink(params: {
    platform: string;
    target: string;
    sku: string;
    subid: string;
  }): string {
    const timestamp = Date.now();
    // Giả lập redirect sang trang affiliate mạng Shopee/Lazada/TikTok
    return `https://shope.ee/affiliate_redirect?origin=${params.platform}&sku=${encodeURIComponent(params.sku)}&sub_id=${params.subid}&aff_track_id=SOGIA_${timestamp}`;
  }
}

export const affiliateService = new AffiliateService();
