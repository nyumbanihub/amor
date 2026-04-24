import { useState, type FormEvent } from 'react';
import { mockShops } from '@/mocks/shops';
import { useAuthState } from '@/hooks/useAuth';

const gasShopIds = ['shop-1', 'shop-2'];
const cylinderSizes = ['11kg', '22kg', '2.7kg', '50kg'];

interface GasFormProps {
  onSubmit: (entry: {
    shopId: string; shopName: string; cylinderSize: string; quantity: number;
    pricePerUnit: number; total: number; employeeName: string; deliveryDate: string; notes: string;
  }) => void;
}

export default function GasForm({ onSubmit }: GasFormProps) {
  const { user } = useAuthState();
  const [shopId, setShopId] = useState(user?.role === 'employee' ? (user.shopId ?? '') : '');
  const [cylinderSize, setCylinderSize] = useState('11kg');
  const [quantity, setQuantity] = useState(1);
  const [pricePerUnit, setPricePerUnit] = useState('850');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const gasShops = mockShops.filter((s) => gasShopIds.includes(s.id));
  const availableShops = user?.role === 'admin' ? gasShops : gasShops.filter((s) => s.id === user?.shopId);

  const total = quantity * Number(pricePerUnit || 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));
    const shop = mockShops.find((s) => s.id === shopId);
    onSubmit({
      shopId,
      shopName: shop?.name ?? '',
      cylinderSize,
      quantity,
      pricePerUnit: Number(pricePerUnit),
      total,
      employeeName: user?.name ?? '',
      deliveryDate: new Date().toISOString(),
      notes,
    });
    setQuantity(1);
    setNotes('');
    setSubmitting(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Log Gas Delivery</h2>
        <p className="text-xs text-gray-400 mt-0.5">Record a completed delivery</p>
      </div>

      {success && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <i className="ri-checkbox-circle-line text-emerald-500"></i>
          <span className="text-sm text-emerald-700 font-medium">Delivery logged successfully!</span>
        </div>
      )}

      <div className="space-y-4">
        {/* Shop */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Shop</label>
          <select
            value={shopId}
            onChange={(e) => setShopId(e.target.value)}
            disabled={user?.role === 'employee'}
            required
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-orange-400 bg-white disabled:bg-gray-50 disabled:text-gray-500 cursor-pointer"
          >
            <option value="">Select shop...</option>
            {availableShops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        {/* Cylinder size */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Cylinder Size</label>
          <div className="flex flex-wrap gap-2">
            {cylinderSizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setCylinderSize(size)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer whitespace-nowrap ${cylinderSize === size ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300'}`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Quantity & Price */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Quantity</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              required
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Price / Unit (KSh)</label>
            <input
              type="number"
              min={0}
              value={pricePerUnit}
              onChange={(e) => setPricePerUnit(e.target.value)}
              required
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-orange-400"
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes (optional)</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Restaurant client, Subdivision area..."
            maxLength={200}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-orange-400"
          />
        </div>
      </div>

      {/* Total preview */}
      <div className="bg-orange-50 border border-orange-100 rounded-xl px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-xs text-orange-600 font-medium">Total Amount</p>
          <p className="text-xs text-gray-500 mt-0.5">{quantity} &times; KSh {Number(pricePerUnit || 0).toLocaleString()}</p>
        </div>
        <span className="text-xl font-bold text-orange-700">KSh {total.toLocaleString()}</span>
      </div>

      <button
        type="submit"
        disabled={submitting || !shopId}
        className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
      >
        {submitting ? (
          <><i className="ri-loader-4-line animate-spin"></i> Logging...</>
        ) : (
          <><i className="ri-fire-line"></i> Log Delivery</>
        )}
      </button>
    </form>
  );
}
