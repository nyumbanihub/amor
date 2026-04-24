import { mockSales } from '@/mocks/sales';
import { mockShops } from '@/mocks/shops';

const TODAY = '2026-04-22';

const shopColors: Record<string, string> = {
  'shop-1': 'bg-emerald-500',
  'shop-2': 'bg-amber-500',
  'shop-3': 'bg-violet-500',
};
const shopBgs: Record<string, string> = {
  'shop-1': 'bg-emerald-50',
  'shop-2': 'bg-amber-50',
  'shop-3': 'bg-violet-50',
};
const shopText: Record<string, string> = {
  'shop-1': 'text-emerald-700',
  'shop-2': 'text-amber-700',
  'shop-3': 'text-violet-700',
};
const shopIcons: Record<string, string> = {
  'shop-1': 'ri-store-2-line',
  'shop-2': 'ri-t-shirt-line',
  'shop-3': 'ri-smartphone-line',
};

export default function ShopSalesBreakdown() {
  const todaySales = mockSales.filter((s) => s.saleDate.startsWith(TODAY));
  const totalAll = todaySales.reduce((s, sale) => s + sale.total, 0);

  const shopTotals = mockShops.map((shop) => {
    const shopSales = todaySales.filter((s) => s.shopId === shop.id);
    const total = shopSales.reduce((sum, s) => sum + s.total, 0);
    const count = shopSales.length;
    const qtyTotal = shopSales.reduce((sum, s) => sum + s.quantity, 0);
    const pct = totalAll > 0 ? Math.round((total / totalAll) * 100) : 0;
    return { ...shop, total, count, qtyTotal, pct };
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Today&apos;s Sales by Shop</h2>
          <p className="text-xs text-gray-400 mt-0.5">April 22, 2026 · All shops combined</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Grand Total</p>
          <p className="text-lg font-bold text-gray-900">KSh {totalAll.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        {shopTotals.map((shop) => (
          <div key={shop.id} className={`rounded-xl p-4 ${shopBgs[shop.id]} border border-transparent`}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-8 h-8 ${shopColors[shop.id]} rounded-lg flex items-center justify-center`}>
                <i className={`${shopIcons[shop.id]} text-white text-sm`}></i>
              </div>
              <span className="text-xs font-semibold text-gray-700 leading-tight">{shop.name}</span>
            </div>
            <p className={`text-xl font-bold ${shopText[shop.id]}`}>KSh {shop.total.toLocaleString()}</p>
            <div className="flex items-center gap-3 mt-1.5">
              <span className="text-xs text-gray-500">{shop.count} transactions</span>
              <span className="text-xs text-gray-400">·</span>
              <span className="text-xs text-gray-500">{shop.qtyTotal} items sold</span>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {shopTotals.map((shop) => (
          <div key={shop.id}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${shopColors[shop.id]}`}></span>
                <span className="text-xs text-gray-600">{shop.name}</span>
              </div>
              <span className="text-xs font-medium text-gray-500">{shop.pct}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${shopColors[shop.id]}`}
                style={{ width: `${shop.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
