import { mockProducts } from '@/mocks/products';
import { mockShops } from '@/mocks/shops';

const shopNames: Record<string, string> = Object.fromEntries(mockShops.map((s) => [s.id, s.name]));

export default function InventoryAlerts() {
  const lowStock = mockProducts.filter((p) => p.stock <= p.lowStockThreshold);

  return (
    <div className="bg-white rounded-2xl border border-orange-100 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-orange-100 bg-orange-50/40">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Low Stock Alerts</h2>
          <p className="text-xs text-gray-400 mt-0.5">{lowStock.length} items need attention</p>
        </div>
        <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
          <i className="ri-alert-line text-orange-500 text-base"></i>
        </div>
      </div>
      <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
        {lowStock.map((p) => (
          <div key={p.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-orange-50/20 transition-colors">
            <div>
              <p className="text-sm font-medium text-gray-800">{p.name}</p>
              <p className="text-xs text-gray-400">{shopNames[p.shopId]}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${p.stock <= 3 ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'}`}>
                {p.stock}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="px-5 py-3 border-t border-orange-100">
        <a href="/inventory" className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap">
          <i className="ri-stack-line text-sm"></i>
          Manage Inventory
          <i className="ri-arrow-right-line text-sm"></i>
        </a>
      </div>
    </div>
  );
}
