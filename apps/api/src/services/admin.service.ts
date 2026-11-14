import { storeService } from './store.service';
import { affiliateService } from './affiliate.service';
import { savedSourceService } from './saved-source.service';
import { AdminDashboardStats, UserItem, ValuationOrderItem, SoGiaScanLog } from '../types';

export class AdminService {
  /**
   * Tổng hợp các chỉ số KPI thực tế trên Dashboard Quản trị
   */
  async getDashboardStats(): Promise<AdminDashboardStats> {
    const [users, orders, scans, affiliateConfigs, totalSavedSources] = await Promise.all([
      storeService.getAllUsersAsync(),
      storeService.getAllOrdersAsync(),
      storeService.getAllScanLogsAsync(),
      affiliateService.getAllConfigs(),
      savedSourceService.getAllSavedSourcesCount()
    ]);

    const activeUsers = users.filter((u) => u.is_active).length;
    const completedOrders = orders.filter((o) => o.payment_status === 'COMPLETED');
    const revenue = completedOrders.reduce((sum, o) => sum + (o.amount || 0), 0);
    const fakeDeals = scans.filter((s) => s.fake_sale_detected).length;
    const skus = storeService.getAllSkus();

    return {
      totalUsers: users.length,
      activeUsers,
      totalScans: scans.length,
      fakeDealsDetected: fakeDeals,
      totalOrders: orders.length,
      completedOrdersRevenue: revenue,
      totalSkus: skus.length,
      totalAffiliateConfigs: affiliateConfigs.length,
      totalSavedSources,
      crawlerStatus: 'ACTIVE',
      lastCrawlerRun: new Date().toISOString()
    };
  }

  /**
   * Lấy danh sách toàn bộ người dùng từ Database thực tế
   */
  async getUsers(): Promise<Array<Omit<UserItem, 'password_hash' | 'salt'>>> {
    const users = await storeService.getAllUsersAsync();
    return users.map(({ password_hash, salt, ...safeUser }) => safeUser);
  }

  /**
   * Bật/Tắt trạng thái hoạt động của tài khoản người dùng
   */
  async toggleUserStatus(userId: string): Promise<Omit<UserItem, 'password_hash' | 'salt'>> {
    const updated = await storeService.toggleUserStatusAsync(userId);
    const { password_hash, salt, ...safeUser } = updated;
    return safeUser;
  }

  /**
   * Lấy lịch sử quét so giá thực tế
   */
  async getScanLogs(): Promise<SoGiaScanLog[]> {
    return storeService.getAllScanLogsAsync();
  }

  /**
   * Lấy danh sách giao dịch SePAY & Hồ sơ thẩm định thực tế
   */
  async getOrders(): Promise<ValuationOrderItem[]> {
    return storeService.getAllOrdersAsync();
  }
}

export const adminService = new AdminService();
