type PaymentMethod = 'cash' | 'mpesa';

interface Sale {
  id: string;
  shopId: string;
  shopName: string;
  productName: string;
  category: string;
  quantity: number;
  originalPrice: number;
  price: number;
  total: number;
  employeeName: string;
  saleDate: string;
  paymentMethod: PaymentMethod;
  isBargained: boolean;
}

interface SalesTableProps {
  sales: Sale[];
  filterShop: string;
  filterCategory: string;
  searchQuery: string;
  filterDate: string;
  filterPayment?: string;
}

const shopDots: Record<string, string> = {
  'shop-1': 'bg-emerald-400',
  'shop-2': 'bg-amber-400',
  'shop-3': 'bg-violet-400',
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function SalesTable({ sales, filterShop, filterCategory, searchQuery, filterDate, filterPayment }: SalesTableProps) {
  let filtered = [...sales].sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime());

  if (filterShop) filtered = filtered.filter((s) => s.shopId === filterShop);
  if (filterCategory) filtered = filtered.filter((s) => s.category === filterCategory);
  if (filterDate) filtered = filtered.filter((s) => s.saleDate.startsWith(filterDate));
  if (filterPayment) filtered = filtered.filter((s) => s.paymentMethod === filterPayment);
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter((s) =>
      s.productName.toLowerCase().includes(q) ||
      s.employeeName.toLowerCase().includes(q) ||
      s.shopName.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
    );
  }

  const grandTotal = filtered.reduce((sum, s) => sum + s.total, 0);
  const totalQty = filtered.reduce((sum, s) => sum + s.quantity, 0);
  const cashTotal = filtered.filter((s) => s.paymentMethod === 'cash').reduce((sum, s) => sum + s.total, 0);
  const mpesaTotal = filtered.filter((s) => s.paymentMethod === 'mpesa').reduce((sum, s) => sum + s.total, 0);
  const bargainCount = filtered.filter((s) => s.isBargained).length;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 px-5 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Sales History</h2>
          <p className="text-xs text-gray-400 mt-0.5">{filtered.length} records &middot; {totalQty} items sold</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-lg">
            <i className="ri-money-dollar-circle-line text-emerald-600 text-sm"></i>
            <span className="text-xs font-semibold text-emerald-700">Cash: KSh {cashTotal.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-green-50 px-3 py-1.5 rounded-lg">
            <i className="ri-smartphone-line text-green-600 text-sm"></i>
            <span className="text-xs font-semibold text-green-700">M-Pesa: KSh {mpesaTotal.toLocaleString()}</span>
          </div>
          {bargainCount > 0 && (
            <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-lg">
              <i className="ri-price-tag-3-line text-amber-600 text-sm"></i>
              <span className="text-xs font-semibold text-amber-700">{bargainCount} bargained</span>
            </div>
          )}
          <div className="text-right">
            <p className="text-xs text-gray-400">Total</p>
            <p className="text-base font-bold text-gray-900">KSh {grandTotal.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-50 bg-gray-50/50">
              <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-4 py-3">Date</th>
              <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-4 py-3">Time</th>
              <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-4 py-3">Shop</th>
              <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-4 py-3">Product</th>
              <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-4 py-3">Employee</th>
              <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-4 py-3">Qty</th>
              <th className="text-right text-xs text-gray-400 font-medium uppercase tracking-wider px-4 py-3">Price</th>
              <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-4 py-3">Payment</th>
              <th className="text-right text-xs text-gray-400 font-medium uppercase tracking-wider px-4 py-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-14 text-gray-400 text-sm">
                  <i className="ri-search-line block text-2xl mb-2"></i>
                  No sales records found
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="text-xs text-gray-600 font-medium">{formatDate(s.saleDate)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md font-mono">{formatTime(s.saleDate)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${shopDots[s.shopId]}`}></span>
                      <span className="text-xs text-gray-700 font-medium whitespace-nowrap">{s.shopName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm text-gray-800 font-medium">{s.productName}</p>
                      {s.isBargained && (
                        <span className="flex-shrink-0 bg-amber-100 text-amber-700 text-xs font-semibold px-1.5 py-0.5 rounded-md">
                          Bargained
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">{s.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-gray-600">{s.employeeName}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 text-sm font-bold text-gray-800">{s.quantity}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {s.isBargained && s.price !== s.originalPrice ? (
                      <div>
                        <span className="text-sm font-semibold text-amber-600">KSh {s.price.toLocaleString()}</span>
                        <p className="text-xs text-gray-400 line-through">KSh {s.originalPrice.toLocaleString()}</p>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-600">KSh {s.price.toLocaleString()}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {s.paymentMethod === 'mpesa' ? (
                      <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                        <i className="ri-smartphone-line text-xs"></i>
                        M-Pesa
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                        <i className="ri-money-dollar-circle-line text-xs"></i>
                        Cash
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm font-bold text-gray-900">KSh {s.total.toLocaleString()}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {filtered.length > 0 && (
            <tfoot>
              <tr className="bg-gray-50 border-t border-gray-200">
                <td colSpan={5} className="px-4 py-3 text-xs text-gray-500 font-semibold uppercase">Totals ({filtered.length} sales)</td>
                <td className="px-4 py-3 text-center">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-100 text-sm font-bold text-emerald-800">{totalQty}</span>
                </td>
                <td className="px-4 py-3"></td>
                <td className="px-4 py-3 text-center text-xs text-gray-500">
                  <div className="space-y-0.5">
                    <p className="text-green-600 font-medium">M: KSh {mpesaTotal.toLocaleString()}</p>
                    <p className="text-emerald-600 font-medium">C: KSh {cashTotal.toLocaleString()}</p>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="text-sm font-bold text-emerald-700">KSh {grandTotal.toLocaleString()}</span>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y divide-gray-100">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">No sales records found</div>
        ) : (
          filtered.map((s) => (
            <div key={s.id} className="px-4 py-3">
              <div className="flex items-start justify-between mb-1.5">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-gray-800">{s.productName}</span>
                    {s.isBargained && (
                      <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-1.5 py-0.5 rounded-md whitespace-nowrap">Bargained</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{s.category}</p>
                </div>
                <span className="text-sm font-bold text-gray-900 whitespace-nowrap ml-2">KSh {s.total.toLocaleString()}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className={`w-2 h-2 rounded-full ${shopDots[s.shopId]}`}></span>
                <span className="text-gray-500">{s.shopName}</span>
                <span className="text-gray-300">·</span>
                <span className="font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md">x{s.quantity}</span>
                {s.isBargained && s.price !== s.originalPrice && (
                  <>
                    <span className="text-gray-300">·</span>
                    <span className="text-amber-600">KSh {s.price.toLocaleString()} <span className="line-through text-gray-400">({s.originalPrice.toLocaleString()})</span></span>
                  </>
                )}
                <span className="text-gray-300">·</span>
                {s.paymentMethod === 'mpesa' ? (
                  <span className="bg-green-100 text-green-700 font-semibold px-1.5 py-0.5 rounded-md flex items-center gap-1">
                    <i className="ri-smartphone-line"></i> M-Pesa
                  </span>
                ) : (
                  <span className="bg-emerald-100 text-emerald-700 font-semibold px-1.5 py-0.5 rounded-md flex items-center gap-1">
                    <i className="ri-money-dollar-circle-line"></i> Cash
                  </span>
                )}
                <span className="text-gray-300">·</span>
                <span className="text-gray-400">{formatDate(s.saleDate)} {formatTime(s.saleDate)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
