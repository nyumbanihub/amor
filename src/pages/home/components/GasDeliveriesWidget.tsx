import { mockGasDeliveries } from '@/mocks/gasDeliveries';

const TODAY = '2026-04-22';

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function GasDeliveryWidget() {
  const today = mockGasDeliveries.filter((g) => g.deliveryDate.startsWith(TODAY));
  const totalToday = today.reduce((s, g) => s + g.total, 0);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Gas Deliveries</h2>
          <p className="text-xs text-gray-400 mt-0.5">Today · {today.length} deliveries</p>
        </div>
        <span className="text-sm font-bold text-orange-600">KSh {totalToday.toLocaleString()}</span>
      </div>
      <div className="divide-y divide-gray-50">
        {today.map((g) => (
          <div key={g.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50/40 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <i className="ri-fire-line text-orange-500 text-sm"></i>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800">{g.cylinderSize} &times; {g.quantity}</p>
                <p className="text-xs text-gray-400">{g.shopName} · {formatTime(g.deliveryDate)}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-gray-900">KSh {g.total.toLocaleString()}</p>
              <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Done</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
