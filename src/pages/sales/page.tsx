import { useState } from 'react';
import SalesForm from './components/SalesForm';
import SalesTable from './components/SalesTable';
import { mockSales } from '@/mocks/sales';
import { mockShops, mockCategories } from '@/mocks/shops';
import { useAuthState } from '@/hooks/useAuth';

type SaleEntry = typeof mockSales[0];

const TODAY = '2026-04-22';

export default function SalesPage() {
  const { user } = useAuthState();
  const [sales, setSales] = useState<SaleEntry[]>(mockSales.map((s) => ({ ...s })));
  const [filterShop, setFilterShop] = useState(user?.role === 'employee' ? (user.shopId ?? '') : '');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDate, setFilterDate] = useState(TODAY);
  const [filterPayment, setFilterPayment] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const handleNewSale = (sale: Omit<SaleEntry, 'id'>) => {
    const newSale: SaleEntry = { id: `sale-${Date.now()}`, ...sale };
    setSales((prev) => [newSale, ...prev]);
  };

  const visibleShops = user?.role === 'admin' ? mockShops : mockShops.filter((s) => s.id === user?.shopId);

  const todaySales = sales.filter((s) => s.saleDate.startsWith(TODAY));
  const todayTotal = todaySales.reduce((sum, s) => sum + s.total, 0);
  const todayQty = todaySales.reduce((sum, s) => sum + s.quantity, 0);
  const todayCount = todaySales.length;
  const todayCash = todaySales.filter((s) => s.paymentMethod === 'cash').reduce((sum, s) => sum + s.total, 0);
  const todayMpesa = todaySales.filter((s) => s.paymentMethod === 'mpesa').reduce((sum, s) => sum + s.total, 0);

  const shop1Total = todaySales.filter((s) => s.shopId === 'shop-1').reduce((sum, s) => sum + s.total, 0);
  const shop2Total = todaySales.filter((s) => s.shopId === 'shop-2').reduce((sum, s) => sum + s.total, 0);
  const shop3Total = todaySales.filter((s) => s.shopId === 'shop-3').reduce((sum, s) => sum + s.total, 0);

  const displayedSales = sales.filter((s) => {
    if (filterShop && s.shopId !== filterShop) return false;
    if (filterCategory && s.category !== filterCategory) return false;
    if (filterDate && !s.saleDate.startsWith(filterDate)) return false;
    if (filterPayment && s.paymentMethod !== filterPayment) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return s.productName.toLowerCase().includes(q) || s.employeeName.toLowerCase().includes(q) || s.shopName.toLowerCase().includes(q);
    }
    return true;
  });

  const isEmployee = user?.role === 'employee';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Sales</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {isEmployee ? user?.shopName : 'All shops'} &bull; {new Date().toLocaleDateString('en-KE', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        {!isEmployee && (
          <button
            onClick={() => setShowHistory((v) => !v)}
            className={`flex items-center gap-2 font-semibold px-4 py-2.5 rounded-xl text-sm transition-all cursor-pointer whitespace-nowrap border ${showHistory ? 'bg-white border-gray-200 text-gray-600' : 'bg-gray-900 border-gray-900 text-white hover:bg-gray-800'}`}
          >
            <i className={showHistory ? 'ri-store-line' : 'ri-history-line'}></i>
            {showHistory ? 'Record Sale' : 'View History'}
          </button>
        )}
      </div>

      {/* EMPLOYEE VIEW: Form always visible + today's mini summary */}
      {isEmployee && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Form — takes up 2/5 */}
          <div className="lg:col-span-2">
            <SalesForm onSubmit={handleNewSale} />
          </div>

          {/* Right: today's activity for this employee */}
          <div className="lg:col-span-3 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl border border-gray-100 p-4">
                <p className="text-xs text-gray-400">Your Sales Today</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">KSh {todayTotal.toLocaleString()}</p>
                <p className="text-xs text-gray-400 mt-1">{todayCount} transactions</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-4">
                <p className="text-xs text-gray-400">Items Sold Today</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">{todayQty}</p>
                <p className="text-xs text-gray-400 mt-1">units sold</p>
              </div>
              <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <i className="ri-money-dollar-circle-line text-emerald-600 text-sm"></i>
                  <p className="text-xs text-emerald-700 font-medium">Cash</p>
                </div>
                <p className="text-lg font-bold text-emerald-700">KSh {todayCash.toLocaleString()}</p>
              </div>
              <div className="bg-green-50 rounded-2xl border border-green-100 p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <i className="ri-smartphone-line text-green-600 text-sm"></i>
                  <p className="text-xs text-green-700 font-medium">M-Pesa</p>
                </div>
                <p className="text-lg font-bold text-green-700">KSh {todayMpesa.toLocaleString()}</p>
              </div>
            </div>

            {/* Today's sales mini table */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900">Today&apos;s Sales Log</h3>
                <span className="text-xs text-gray-400">{todaySales.length} entries</span>
              </div>
              <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
                {[...todaySales].reverse().map((s) => (
                  <div key={s.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-800">{s.productName}</span>
                        {s.isBargained && (
                          <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-1.5 py-0.5 rounded-md">B</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs font-semibold text-emerald-700">x{s.quantity}</span>
                        <span className="text-gray-300 text-xs">·</span>
                        {s.paymentMethod === 'mpesa' ? (
                          <span className="text-xs text-green-600 font-medium flex items-center gap-0.5">
                            <i className="ri-smartphone-line text-xs"></i> M-Pesa
                          </span>
                        ) : (
                          <span className="text-xs text-emerald-600 font-medium flex items-center gap-0.5">
                            <i className="ri-money-dollar-circle-line text-xs"></i> Cash
                          </span>
                        )}
                        <span className="text-gray-300 text-xs">·</span>
                        <span className="text-xs text-gray-400 font-mono">
                          {new Date(s.saleDate).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', hour12: true })}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-gray-900 whitespace-nowrap">KSh {s.total.toLocaleString()}</span>
                  </div>
                ))}
                {todaySales.length === 0 && (
                  <div className="px-5 py-8 text-center text-sm text-gray-400">No sales recorded yet today</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN VIEW */}
      {!isEmployee && (
        <>
          {/* Today's quick stats */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400">Today&apos;s Total</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">KSh {todayTotal.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-1">{todayCount} sales &middot; {todayQty} items</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-4 border-l-4 border-l-emerald-400">
              <p className="text-xs text-gray-500 font-medium mb-1">Amor Enterprise</p>
              <p className="text-lg font-bold text-gray-900">KSh {shop1Total.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-4 border-l-4 border-l-amber-400">
              <p className="text-xs text-gray-500 font-medium mb-1">All Stuff Thrift</p>
              <p className="text-lg font-bold text-gray-900">KSh {shop2Total.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-4 border-l-4 border-l-violet-400">
              <p className="text-xs text-gray-500 font-medium mb-1">Phone Accessories</p>
              <p className="text-lg font-bold text-gray-900">KSh {shop3Total.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-600 flex items-center gap-1 font-medium"><i className="ri-money-dollar-circle-line"></i> Cash</span>
                  <span className="text-sm font-bold text-gray-800">KSh {todayCash.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-green-600 flex items-center gap-1 font-medium"><i className="ri-smartphone-line"></i> M-Pesa</span>
                  <span className="text-sm font-bold text-gray-800">KSh {todayMpesa.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Form (admin can also record) */}
          {!showHistory && (
            <div className="lg:max-w-lg">
              <SalesForm onSubmit={handleNewSale} />
            </div>
          )}

          {/* History / filters */}
          {showHistory && (
            <>
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                  <input
                    type="text"
                    placeholder="Search product, shop, employee..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-emerald-400 bg-white"
                  />
                </div>
                <div className="relative">
                  <i className="ri-calendar-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none"></i>
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className="border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-emerald-400 bg-white cursor-pointer"
                  />
                </div>
                <select
                  value={filterShop}
                  onChange={(e) => setFilterShop(e.target.value)}
                  className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-emerald-400 bg-white cursor-pointer"
                >
                  <option value="">All Shops</option>
                  {visibleShops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-emerald-400 bg-white cursor-pointer"
                >
                  <option value="">All Categories</option>
                  {mockCategories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
                <select
                  value={filterPayment}
                  onChange={(e) => setFilterPayment(e.target.value)}
                  className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-emerald-400 bg-white cursor-pointer"
                >
                  <option value="">All Payments</option>
                  <option value="cash">Cash only</option>
                  <option value="mpesa">M-Pesa only</option>
                </select>
                {(filterDate || filterShop || filterCategory || searchQuery || filterPayment) && (
                  <button
                    onClick={() => { setFilterDate(''); setFilterShop(''); setFilterCategory(''); setSearchQuery(''); setFilterPayment(''); }}
                    className="flex items-center gap-1.5 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 bg-white cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <i className="ri-close-circle-line"></i>
                    Clear
                  </button>
                )}
              </div>

              <SalesTable
                sales={displayedSales}
                filterShop=""
                filterCategory=""
                searchQuery=""
                filterDate=""
                filterPayment=""
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
