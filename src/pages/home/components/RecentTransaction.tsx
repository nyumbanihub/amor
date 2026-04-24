import { mockSales } from '@/mocks/sales';

const TODAY = '2026-04-22';

const shopDots: Record<string, string> = {
  'shop-1': 'bg-emerald-400',
  'shop-2': 'bg-amber-400',
  'shop-3': 'bg-violet-400',
};
const shopBadge: Record<string, string> = {
  'shop-1': 'bg-emerald-500',
  'shop-2': 'bg-amber-500',
  'shop-3': 'bg-violet-500',
};

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function RecentTransactions() {
  const todaySales = [...mockSales]
    .filter((s) => s.saleDate.startsWith(TODAY))
    .sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime());

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Today&apos;s Transactions</h2>
          <p className="text-xs text-gray-400 mt-0.5">All shops &middot; {todaySales.length} sales today</p>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse inline-block"></span>
          Live
        </span>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-50 bg-gray-50/50">
              <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Time</th>
              <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Shop</th>
              <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Product</th>
              <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Qty Sold</th>
              <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Payment</th>
              <th className="text-right text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {todaySales.map((sale) => (
              <tr key={sale.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3.5">
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md font-mono">{formatTime(sale.saleDate)}</span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${shopDots[sale.shopId]}`}></span>
                    <span className="text-xs text-gray-700 font-medium whitespace-nowrap">{sale.shopName}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm text-gray-800 font-medium">{sale.productName}</p>
                    {sale.isBargained && (
                      <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-1.5 py-0.5 rounded-md flex-shrink-0">B</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">{sale.category}</span>
                </td>
                <td className="px-5 py-3.5 text-center">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 text-sm font-bold text-gray-800">{sale.quantity}</span>
                </td>
                <td className="px-5 py-3.5 text-center">
                  {sale.paymentMethod === 'mpesa' ? (
                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                      <i className="ri-smartphone-line text-xs"></i> M-Pesa
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                      <i className="ri-money-dollar-circle-line text-xs"></i> Cash
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <span className="text-sm font-bold text-gray-900">KSh {sale.total.toLocaleString()}</span>
                  {sale.isBargained && sale.price !== sale.originalPrice && (
                    <p className="text-xs text-amber-500 line-through text-right">KSh {(sale.originalPrice * sale.quantity).toLocaleString()}</p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y divide-gray-100">
        {todaySales.map((sale) => (
          <div key={sale.id} className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 ${shopBadge[sale.shopId]} rounded-lg flex items-center justify-center flex-shrink-0`}>
                <i className="ri-shopping-cart-line text-white text-xs"></i>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium text-gray-800">{sale.productName}</p>
                  {sale.isBargained && <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-1 py-0.5 rounded">B</span>}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs text-gray-400">{sale.shopName} &middot; x{sale.quantity}</span>
                  {sale.paymentMethod === 'mpesa' ? (
                    <span className="text-xs text-green-600 font-semibold">M-Pesa</span>
                  ) : (
                    <span className="text-xs text-emerald-600 font-semibold">Cash</span>
                  )}
                </div>
              </div>
            </div>
            <span className="text-sm font-bold text-gray-900 whitespace-nowrap ml-2">KSh {sale.total.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
