import { useState } from 'react';
import GasForm from './components/GasForm';
import { mockGasDeliveries } from '@/mocks/gasDeliveries';
import { useAuthState } from '@/hooks/useAuth';

type GasEntry = typeof mockGasDeliveries[0];

const shopDots: Record<string, string> = {
  'shop-1': 'bg-emerald-400',
  'shop-2': 'bg-amber-400',
};

function formatDateTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleString('en-KE', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function GasDeliveryPage() {
  const { user } = useAuthState();
  const [deliveries, setDeliveries] = useState<GasEntry[]>(mockGasDeliveries.map((g) => ({ ...g })));
  const [filterShop, setFilterShop] = useState(user?.role === 'employee' ? (user.shopId ?? '') : '');

  const handleNewDelivery = (entry: Omit<GasEntry, 'id'>) => {
    const newEntry: GasEntry = { id: `gas-${Date.now()}`, ...entry };
    setDeliveries((prev) => [...prev, newEntry]);
  };

  const filtered = [...deliveries].reverse().filter((g) => !filterShop || g.shopId === filterShop);
  const totalToday = filtered.filter((g) => g.deliveryDate.startsWith('2026-04-22')).reduce((s, g) => s + g.total, 0);
  const totalAll = filtered.reduce((s, g) => s + g.total, 0);
  const totalCylinders = filtered.filter((g) => g.deliveryDate.startsWith('2026-04-22')).reduce((s, g) => s + g.quantity, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Gas Delivery Log</h1>
          <p className="text-sm text-gray-400 mt-0.5">Amor Enterprise &amp; All Stuff Thrift</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Gas Revenue", value: `KSh ${totalToday.toLocaleString()}`, icon: 'ri-money-dollar-circle-line', color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: "Cylinders Today", value: String(totalCylinders), icon: 'ri-fire-line', color: 'text-red-600', bg: 'bg-red-50' },
          { label: "Deliveries Today", value: String(filtered.filter((g) => g.deliveryDate.startsWith('2026-04-22')).length), icon: 'ri-truck-line', color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: "All-time Total", value: `KSh ${totalAll.toLocaleString()}`, icon: 'ri-bar-chart-2-line', color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-4 border border-gray-100">
            <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
              <i className={`${card.icon} ${card.color} text-lg`}></i>
            </div>
            <p className="text-xl font-bold text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div>
          <GasForm onSubmit={handleNewDelivery} />
        </div>

        {/* Log */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter */}
          {user?.role === 'admin' && (
            <div className="flex gap-3">
              <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1">
                {[
                  { id: '', label: 'All Shops' },
                  { id: 'shop-1', label: 'Amor Enterprise' },
                  { id: 'shop-2', label: 'All Stuff Thrift' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setFilterShop(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${filterShop === opt.id ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Table */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">Delivery History</h2>
              <p className="text-xs text-gray-400 mt-0.5">{filtered.length} records</p>
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-50 bg-gray-50/50">
                    <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Date & Time</th>
                    <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Shop</th>
                    <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Size</th>
                    <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Qty</th>
                    <th className="text-right text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Price/Unit</th>
                    <th className="text-right text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Total</th>
                    <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-12 text-gray-400 text-sm">No deliveries found</td></tr>
                  ) : filtered.map((g) => (
                    <tr key={g.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="text-xs text-gray-500 font-mono">{formatDateTime(g.deliveryDate)}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${shopDots[g.shopId]}`}></span>
                          <span className="text-xs text-gray-700 whitespace-nowrap">{g.shopName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="bg-orange-100 text-orange-700 text-xs font-semibold px-2.5 py-1 rounded-full">{g.cylinderSize}</span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="text-sm font-medium text-gray-700">{g.quantity}</span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="text-sm text-gray-600">KSh {g.pricePerUnit.toLocaleString()}</span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="text-sm font-bold text-gray-900">KSh {g.total.toLocaleString()}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs text-gray-400">{g.notes || '—'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="md:hidden divide-y divide-gray-100">
              {filtered.map((g) => (
                <div key={g.id} className="px-4 py-3">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${shopDots[g.shopId]}`}></span>
                      <span className="text-sm font-semibold text-gray-800">{g.shopName}</span>
                    </div>
                    <span className="text-sm font-bold text-gray-900">KSh {g.total.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">{g.cylinderSize}</span>
                    <span>× {g.quantity}</span>
                    <span>·</span>
                    <span>{formatDateTime(g.deliveryDate)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
