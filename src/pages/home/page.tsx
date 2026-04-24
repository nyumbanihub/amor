import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatsCards from './components/StatsCards';
import RecentTransactions from './components/RecentTransaction';
import GasDeliveryWidget from './components/GasDeliveriesWidget';
import InventoryAlerts from './components/InventoryAlerts';
import ShopSalesBreakdown from './components/ShopSalesBreakdown';
import { mockSales } from '@/mocks/sales';
import { mockGasDeliveries } from '@/mocks/gasDeliveries';
import { mockProducts } from '@/mocks/products';
import { useAuthState } from '@/hooks/useAuth';

const TODAY = '2026-04-22';

export default function DashboardPage() {
  const { user } = useAuthState();
  const navigate = useNavigate();
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month'>('today');

  const todaySales = mockSales.filter((s) => s.saleDate.startsWith(TODAY));
  const todayGas = mockGasDeliveries.filter((g) => g.deliveryDate.startsWith(TODAY));
  const lowStockCount = mockProducts.filter((p) => p.stock <= p.lowStockThreshold).length;
  const totalSales = todaySales.reduce((s, sale) => s + sale.total, 0);
  const totalGas = todayGas.reduce((s, g) => s + g.total, 0);
  const totalRevenue = totalSales + totalGas;
  const totalQtySold = todaySales.reduce((s, sale) => s + sale.quantity, 0);

  const statCards = [
    {
      label: "Today's Total Revenue",
      value: `KSh ${totalRevenue.toLocaleString()}`,
      icon: 'ri-money-dollar-circle-line',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      trend: '+12%',
      trendUp: true,
    },
    {
      label: 'Sales Transactions',
      value: String(todaySales.length),
      icon: 'ri-shopping-cart-line',
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      trend: `+${todaySales.length}`,
      trendUp: true,
    },
    {
      label: 'Total Items Sold Today',
      value: String(totalQtySold),
      icon: 'ri-archive-line',
      color: 'text-violet-600',
      bg: 'bg-violet-50',
      trend: `${totalQtySold} units`,
      trendUp: true,
    },
    {
      label: 'Low Stock Alerts',
      value: String(lowStockCount),
      icon: 'ri-alert-line',
      color: 'text-red-500',
      bg: 'bg-red-50',
      trend: `${lowStockCount} items`,
      trendUp: false,
    },
  ];

  const isEmployee = user?.role === 'employee';
  const shopSales = isEmployee
    ? mockSales.filter((s) => s.saleDate.startsWith(TODAY) && s.shopId === user?.shopId)
    : [];
  const shopToday = shopSales.reduce((s, sale) => s + sale.total, 0);
  const shopTodayCount = shopSales.length;

  return (
    <div className="space-y-6">
      {/* Employee: big Record Sale CTA */}
      {isEmployee && (
        <div className="bg-gray-900 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-white/60 text-xs font-semibold uppercase tracking-wide mb-1">
              {user?.shopName}
            </p>
            <h2 className="text-white text-lg font-bold">Ready to record a sale?</h2>
            <p className="text-white/50 text-xs mt-1">
              Today: KSh {shopToday.toLocaleString()} &bull; {shopTodayCount} transactions
            </p>
          </div>
          <button
            onClick={() => navigate('/sell')}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-5 py-3 rounded-xl text-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <i className="ri-add-circle-line text-lg"></i>
            Record a Sale
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {user?.role === 'admin' ? 'All Shops Overview' : user?.shopName} &bull; {new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1">
            {(['today', 'week', 'month'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setDateFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap capitalize ${dateFilter === f ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {f === 'today' ? 'Today' : f === 'week' ? 'This Week' : 'This Month'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <StatsCards cards={statCards} />

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ShopSalesBreakdown />
          <RecentTransactions />
        </div>
        <div className="space-y-6">
          <InventoryAlerts />
          <GasDeliveryWidget />
        </div>
      </div>
    </div>
  );
}
