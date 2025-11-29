import { getDashboardStats, getRecentOrders, getRevenueChartData, getStockAlerts } from "./actions";
import DashboardView from "./DashboardView";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [kpiData, revenueData, recentOrders, stockAlerts] = await Promise.all([
    getDashboardStats(),
    getRevenueChartData(),
    getRecentOrders(),
    getStockAlerts(),
  ]);

  return (
    <DashboardView
      kpiData={kpiData}
      revenueData={revenueData}
      recentOrders={recentOrders}
      stockAlerts={stockAlerts}
    />
  );
}
