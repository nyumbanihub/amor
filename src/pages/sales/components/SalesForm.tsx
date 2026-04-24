import { useState, type FormEvent } from 'react';
import { mockShops } from '@/mocks/shops';
import { mockProducts } from '@/mocks/products';
import { mockCategories } from '@/mocks/shops';
import { useAuthState } from '@/hooks/useAuth';

type PaymentMethod = 'cash' | 'mpesa';

interface SaleFormProps {
  onSubmit: (sale: {
    shopId: string; shopName: string; productId: string; productName: string;
    category: string; quantity: number; originalPrice: number; price: number;
    total: number; employeeName: string; saleDate: string;
    paymentMethod: PaymentMethod; isBargained: boolean;
  }) => void;
}

export default function SaleForm({ onSubmit }: SaleFormProps) {
  const { user } = useAuthState();
  const [shopId, setShopId] = useState(user?.role === 'employee' ? (user.shopId ?? '') : '');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [originalPrice, setOriginalPrice] = useState('');
  const [bargainPrice, setBargainPrice] = useState('');
  const [isBargained, setIsBargained] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const availableShops = user?.role === 'admin' ? mockShops : mockShops.filter((s) => s.id === user?.shopId);
  const shopProducts = mockProducts.filter((p) => p.shopId === shopId);
  const selectedProduct = mockProducts.find((p) => p.id === productId);
  const selectedCategory = selectedProduct ? mockCategories.find((c) => c.id === selectedProduct.categoryId) : null;

  const finalPrice = isBargained && bargainPrice ? Number(bargainPrice) : Number(originalPrice);
  const totalAmount = quantity * finalPrice;
  const discount = isBargained && bargainPrice ? (Number(originalPrice) - Number(bargainPrice)) * quantity : 0;

  const handleProductChange = (pid: string) => {
    setProductId(pid);
    const prod = mockProducts.find((p) => p.id === pid);
    if (prod) {
      setOriginalPrice(String(prod.price));
      setBargainPrice('');
      setIsBargained(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!shopId || !productId || !originalPrice) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));
    const shop = mockShops.find((s) => s.id === shopId);
    onSubmit({
      shopId,
      shopName: shop?.name ?? '',
      productId,
      productName: selectedProduct?.name ?? '',
      category: selectedCategory?.name ?? '',
      quantity,
      originalPrice: Number(originalPrice),
      price: finalPrice,
      total: totalAmount,
      employeeName: user?.name ?? '',
      saleDate: new Date().toISOString(),
      paymentMethod,
      isBargained,
    });
    setProductId('');
    setQuantity(1);
    setOriginalPrice('');
    setBargainPrice('');
    setIsBargained(false);
    setPaymentMethod('cash');
    setSubmitting(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Record New Sale</h2>
        <p className="text-xs text-gray-400 mt-0.5">Fill in all details below</p>
      </div>

      {success && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 animate-pulse">
          <i className="ri-checkbox-circle-fill text-emerald-500 text-lg"></i>
          <span className="text-sm text-emerald-700 font-medium">Sale recorded successfully!</span>
        </div>
      )}

      <div className="space-y-4">
        {/* Shop */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Shop</label>
          <select
            value={shopId}
            onChange={(e) => { setShopId(e.target.value); setProductId(''); setOriginalPrice(''); setBargainPrice(''); }}
            disabled={user?.role === 'employee'}
            required
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-emerald-400 bg-white disabled:bg-gray-50 disabled:text-gray-500 cursor-pointer"
          >
            <option value="">Select shop...</option>
            {availableShops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        {/* Product */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Product</label>
          <select
            value={productId}
            onChange={(e) => handleProductChange(e.target.value)}
            required
            disabled={!shopId}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-emerald-400 bg-white disabled:bg-gray-50 disabled:text-gray-400 cursor-pointer"
          >
            <option value="">Select product...</option>
            {shopProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — KSh {p.price.toLocaleString()} (Stock: {p.stock})
              </option>
            ))}
          </select>
        </div>

        {/* Quantity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Quantity Sold
          </label>
          <input
            type="number"
            min={1}
            max={selectedProduct?.stock ?? 999}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            required
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-emerald-400"
          />
          {selectedProduct && (
            <p className="text-xs text-gray-400 mt-1">Available stock: <strong>{selectedProduct.stock}</strong> units</p>
          )}
        </div>

        {/* Price section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Listed Price (KSh)</label>
          <input
            type="number"
            min={0}
            step="1"
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
            placeholder="0"
            required
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-emerald-400"
          />
        </div>

        {/* Bargain toggle */}
        <div>
          <button
            type="button"
            onClick={() => { setIsBargained((v) => !v); if (isBargained) setBargainPrice(''); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-all cursor-pointer ${isBargained ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'}`}
          >
            <div className="flex items-center gap-2">
              <i className={`ri-price-tag-3-line ${isBargained ? 'text-amber-500' : 'text-gray-400'}`}></i>
              <span>Customer bargained / negotiated price</span>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isBargained ? 'bg-amber-500 border-amber-500' : 'border-gray-300'}`}>
              {isBargained && <i className="ri-check-line text-white text-xs"></i>}
            </div>
          </button>
        </div>

        {/* Bargain price input */}
        {isBargained && (
          <div className="border border-amber-200 bg-amber-50/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <i className="ri-price-tag-3-fill text-amber-500 text-sm"></i>
              <span className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Bargained Price</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Agreed Selling Price (KSh)</label>
              <input
                type="number"
                min={0}
                max={Number(originalPrice) || undefined}
                step="1"
                value={bargainPrice}
                onChange={(e) => setBargainPrice(e.target.value)}
                placeholder={`Max: KSh ${Number(originalPrice || 0).toLocaleString()}`}
                required={isBargained}
                className="w-full border border-amber-300 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-amber-400 bg-white"
              />
              {bargainPrice && Number(bargainPrice) < Number(originalPrice) && (
                <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
                  <i className="ri-arrow-down-line"></i>
                  Discount: KSh {((Number(originalPrice) - Number(bargainPrice)) * quantity).toLocaleString()} off
                  ({Math.round(((Number(originalPrice) - Number(bargainPrice)) / Number(originalPrice)) * 100)}% reduced)
                </p>
              )}
            </div>
          </div>
        )}

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={`flex items-center justify-center gap-2.5 py-3 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer ${paymentMethod === 'cash' ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-gray-200 text-gray-500 hover:border-emerald-300 hover:text-emerald-600'}`}
            >
              <i className="ri-money-dollar-circle-line text-base"></i>
              Cash
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('mpesa')}
              className={`flex items-center justify-center gap-2.5 py-3 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer ${paymentMethod === 'mpesa' ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-gray-200 text-gray-500 hover:border-green-400 hover:text-green-600'}`}
            >
              <i className="ri-smartphone-line text-base"></i>
              M-Pesa
            </button>
          </div>
        </div>
      </div>

      {/* Total preview */}
      {productId && originalPrice && (
        <div className={`rounded-xl px-4 py-3 border ${isBargained && bargainPrice ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-100'}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs font-medium ${isBargained && bargainPrice ? 'text-amber-600' : 'text-emerald-600'}`}>
                Total Amount {isBargained && bargainPrice ? '(Bargained)' : ''}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {quantity} &times; KSh {finalPrice.toLocaleString()}
                {isBargained && bargainPrice && (
                  <span className="line-through text-gray-400 ml-1">(KSh {Number(originalPrice).toLocaleString()})</span>
                )}
              </p>
            </div>
            <div className="text-right">
              <span className={`text-xl font-bold ${isBargained && bargainPrice ? 'text-amber-700' : 'text-emerald-700'}`}>
                KSh {totalAmount.toLocaleString()}
              </span>
              {discount > 0 && (
                <p className="text-xs text-amber-500 mt-0.5">- KSh {discount.toLocaleString()} discount</p>
              )}
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-opacity-30 flex items-center gap-1.5">
            <i className={`text-xs ${paymentMethod === 'mpesa' ? 'ri-smartphone-line text-green-600' : 'ri-money-dollar-circle-line text-emerald-600'}`}></i>
            <span className={`text-xs font-medium ${paymentMethod === 'mpesa' ? 'text-green-600' : 'text-emerald-600'}`}>
              Paying via {paymentMethod === 'mpesa' ? 'M-Pesa' : 'Cash'}
            </span>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || !shopId || !productId || !originalPrice || (isBargained && !bargainPrice)}
        className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
      >
        {submitting ? (
          <><i className="ri-loader-4-line animate-spin"></i> Recording sale...</>
        ) : (
          <><i className="ri-check-double-line"></i> Confirm &amp; Record Sale</>
        )}
      </button>
    </form>
  );
}
