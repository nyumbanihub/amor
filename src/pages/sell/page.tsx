import { useState } from 'react';
import { mockShops } from '@/mocks/shops';
import { mockProducts } from '@/mocks/products';
import { mockCategories } from '@/mocks/shops';
import { mockSales } from '@/mocks/sales';
import { useAuthState } from '@/hooks/useAuth';

type PaymentMethod = 'cash' | 'mpesa';
type GasSaleType = 'outright' | 'swap';

interface SaleEntry {
  id: string;
  shopId: string;
  shopName: string;
  productId: string;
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
  gasSaleType?: GasSaleType;
}

const TODAY = '2026-04-22';

export default function SellPage() {
  const { user } = useAuthState();

  // Form state
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [originalPrice, setOriginalPrice] = useState('');
  const [bargainPrice, setBargainPrice] = useState('');
  const [isBargained, setIsBargained] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [gasSaleType, setGasSaleType] = useState<GasSaleType>('swap');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Sales log
  const shopId = user?.shopId ?? '';
  const shopName = user?.shopName ?? '';
  const [sessionSales, setSessionSales] = useState<SaleEntry[]>([]);

  const todayShopSales = mockSales.filter(
    (s) => s.saleDate.startsWith(TODAY) && s.shopId === shopId
  ) as SaleEntry[];
  const allTodaySales = [...todayShopSales, ...sessionSales];

  const shopProducts = mockProducts.filter((p) => p.shopId === shopId);
  const selectedProduct = mockProducts.find((p) => p.id === productId);
  const selectedCategory = selectedProduct
    ? mockCategories.find((c) => c.id === selectedProduct.categoryId)
    : null;

  const finalPrice = isBargained && bargainPrice ? Number(bargainPrice) : Number(originalPrice);
  const totalAmount = quantity * finalPrice;
  const discount =
    isBargained && bargainPrice
      ? (Number(originalPrice) - Number(bargainPrice)) * quantity
      : 0;

  const todayTotal = allTodaySales.reduce((s, sale) => s + sale.total, 0);
  const todayCount = allTodaySales.length;
  const todayQty = allTodaySales.reduce((s, sale) => s + sale.quantity, 0);
  const todayCash = allTodaySales
    .filter((s) => s.paymentMethod === 'cash')
    .reduce((s, sale) => s + sale.total, 0);
  const todayMpesa = allTodaySales
    .filter((s) => s.paymentMethod === 'mpesa')
    .reduce((s, sale) => s + sale.total, 0);

  const handleProductChange = (pid: string) => {
    setProductId(pid);
    const prod = mockProducts.find((p) => p.id === pid);
    if (prod) {
      setOriginalPrice(String(prod.price));
      setBargainPrice('');
      setIsBargained(false);
      setGasSaleType('swap');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !originalPrice) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));

    const shop = mockShops.find((s) => s.id === shopId);
    const newSale: SaleEntry = {
      id: `sale-session-${Date.now()}`,
      shopId,
      shopName: shop?.name ?? shopName,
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
      gasSaleType: selectedProduct?.isGas ? gasSaleType : undefined,
    };

    setSessionSales((prev) => [newSale, ...prev]);
    setProductId('');
    setQuantity(1);
    setOriginalPrice('');
    setBargainPrice('');
    setIsBargained(false);
    setPaymentMethod('cash');
    setGasSaleType('swap');
    setSubmitting(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Record a Sale</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {shopName} &bull;{' '}
            {new Date().toLocaleDateString('en-KE', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-1.5 text-center">
            <p className="text-xs text-emerald-500 font-medium">Today</p>
            <p className="text-sm font-bold text-emerald-700">KSh {todayTotal.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Mini stats row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
          <p className="text-xs text-gray-400">Sales</p>
          <p className="text-base font-bold text-gray-800 mt-0.5">{todayCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
          <p className="text-xs text-gray-400">Items</p>
          <p className="text-base font-bold text-emerald-600 mt-0.5">{todayQty}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
          <p className="text-xs text-gray-400">M-Pesa</p>
          <p className="text-base font-bold text-green-600 mt-0.5">
            {todayMpesa > 0 ? `${Math.round((todayMpesa / (todayTotal || 1)) * 100)}%` : '0%'}
          </p>
        </div>
      </div>

      {/* THE FORM */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-gray-100 p-4 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-gray-900">New Sale</h2>
            <p className="text-xs text-gray-400">Select product &amp; fill details</p>
          </div>
          {success && (
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
              <i className="ri-checkbox-circle-fill text-emerald-500 text-sm"></i>
              <span className="text-xs text-emerald-700 font-medium">Recorded!</span>
            </div>
          )}
        </div>

        {/* Product selector */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
            Product
          </label>
          <select
            value={productId}
            onChange={(e) => handleProductChange(e.target.value)}
            required
            className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm text-gray-800 focus:outline-none focus:border-emerald-400 bg-white cursor-pointer"
          >
            <option value="">Choose a product...</option>
            {shopProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.isGas ? '🔥 ' : ''}{p.name} — KSh {p.price.toLocaleString()}
                {p.isGas
                  ? ` (Full: ${p.fullCylinders ?? p.stock}, Empty: ${p.emptyCylinders ?? 0})`
                  : ` (Stock: ${p.stock})`}
              </option>
            ))}
          </select>
          {selectedProduct && (
            <div className="mt-2 flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2">
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  {selectedProduct.isGas && <i className="ri-fire-line text-orange-400 text-sm"></i>}
                  <p className="text-xs font-semibold text-gray-700">{selectedProduct.name}</p>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  Category: {selectedCategory?.name ?? '—'}
                </p>
                {selectedProduct.isGas && (
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-emerald-600 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block mr-1"></span>
                      {selectedProduct.fullCylinders ?? selectedProduct.stock} full
                    </span>
                    <span className="text-xs text-gray-400 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block mr-1"></span>
                      {selectedProduct.emptyCylinders ?? 0} empty
                    </span>
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-gray-800">
                  KSh {selectedProduct.price.toLocaleString()}
                </p>
                <p
                  className={`text-xs font-medium mt-0.5 ${
                    selectedProduct.stock <= selectedProduct.lowStockThreshold
                      ? 'text-orange-500'
                      : 'text-emerald-500'
                  }`}
                >
                  {selectedProduct.isGas
                    ? `${selectedProduct.fullCylinders ?? selectedProduct.stock} full cylinders`
                    : `${selectedProduct.stock} in stock`}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Gas Sale Type — only shown for gas products */}
        {selectedProduct?.isGas && (
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
              How is the cylinder being sold?
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGasSaleType('swap')}
                className={`flex flex-col items-center justify-center gap-1 py-4 px-3 rounded-xl border-2 text-sm font-bold transition-all cursor-pointer ${
                  gasSaleType === 'swap'
                    ? 'bg-orange-500 border-orange-500 text-white'
                    : 'bg-white border-gray-200 text-gray-500 hover:border-orange-300'
                }`}
              >
                <i className="ri-refresh-line text-2xl"></i>
                <span>Swap</span>
                <span className={`text-xs font-normal text-center leading-tight ${gasSaleType === 'swap' ? 'text-orange-100' : 'text-gray-400'}`}>
                  Customer returns empty
                </span>
              </button>
              <button
                type="button"
                onClick={() => setGasSaleType('outright')}
                className={`flex flex-col items-center justify-center gap-1 py-4 px-3 rounded-xl border-2 text-sm font-bold transition-all cursor-pointer ${
                  gasSaleType === 'outright'
                    ? 'bg-gray-800 border-gray-800 text-white'
                    : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >
                <i className="ri-shopping-bag-line text-2xl"></i>
                <span>Outright</span>
                <span className={`text-xs font-normal text-center leading-tight ${gasSaleType === 'outright' ? 'text-gray-300' : 'text-gray-400'}`}>
                  Customer keeps cylinder
                </span>
              </button>
            </div>
            <p className={`text-xs mt-2 px-1 font-medium ${gasSaleType === 'swap' ? 'text-orange-500' : 'text-gray-500'}`}>
              {gasSaleType === 'swap'
                ? 'Customer brings back their empty — empty count goes up by quantity'
                : 'Full cylinder leaves the shop — no empty returned'}
            </p>
          </div>
        )}

        {/* Quantity + Price row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Qty Sold
            </label>
            <input
              type="number"
              min={1}
              max={selectedProduct?.stock ?? 999}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              required
              className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm text-gray-800 focus:outline-none focus:border-emerald-400 text-center font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Price (KSh)
            </label>
            <input
              type="number"
              min={0}
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              placeholder="0"
              required
              className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm text-gray-800 focus:outline-none focus:border-emerald-400 text-center font-bold"
            />
          </div>
        </div>

        {/* Bargain toggle */}
        <button
          type="button"
          onClick={() => {
            setIsBargained((v) => !v);
            if (isBargained) setBargainPrice('');
          }}
          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
            isBargained
              ? 'bg-amber-50 border-amber-300 text-amber-700'
              : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <i className={`ri-price-tag-3-line ${isBargained ? 'text-amber-500' : 'text-gray-400'}`}></i>
            <span>Customer bargained the price</span>
          </div>
          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
              isBargained ? 'bg-amber-500 border-amber-500' : 'border-gray-300'
            }`}
          >
            {isBargained && <i className="ri-check-line text-white text-xs"></i>}
          </div>
        </button>

        {/* Bargain price */}
        {isBargained && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <i className="ri-price-tag-3-fill text-amber-500 text-sm"></i>
              <span className="text-xs font-bold text-amber-700 uppercase tracking-wide">
                Bargained / Negotiated Price
              </span>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Agreed Price (KSh)
              </label>
              <input
                type="number"
                min={0}
                max={Number(originalPrice) || undefined}
                value={bargainPrice}
                onChange={(e) => setBargainPrice(e.target.value)}
                placeholder={`Listed: KSh ${Number(originalPrice || 0).toLocaleString()}`}
                required={isBargained}
                className="w-full border border-amber-300 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-amber-400 bg-white font-bold"
              />
              {bargainPrice && Number(bargainPrice) < Number(originalPrice) && (
                <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1 font-medium">
                  <i className="ri-arrow-down-line"></i>
                  Customer saved KSh{' '}
                  {((Number(originalPrice) - Number(bargainPrice)) * quantity).toLocaleString()} (
                  {Math.round(
                    ((Number(originalPrice) - Number(bargainPrice)) / Number(originalPrice)) * 100
                  )}
                  % off)
                </p>
              )}
            </div>
          </div>
        )}

        {/* Payment Method */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
            Payment Method
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={`flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 text-sm font-bold transition-all cursor-pointer ${
                paymentMethod === 'cash'
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-white border-gray-200 text-gray-500 hover:border-emerald-300'
              }`}
            >
              <i className="ri-money-dollar-circle-line text-lg"></i>
              Cash
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('mpesa')}
              className={`flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 text-sm font-bold transition-all cursor-pointer ${
                paymentMethod === 'mpesa'
                  ? 'bg-green-600 border-green-600 text-white'
                  : 'bg-white border-gray-200 text-gray-500 hover:border-green-400'
              }`}
            >
              <i className="ri-smartphone-line text-lg"></i>
              M-Pesa
            </button>
          </div>
        </div>

        {/* Total preview */}
        {productId && originalPrice && (
          <div
            className={`rounded-xl px-4 py-3 border ${
              isBargained && bargainPrice
                ? 'bg-amber-50 border-amber-200'
                : 'bg-emerald-50 border-emerald-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <p
                    className={`text-xs font-semibold ${
                      isBargained && bargainPrice ? 'text-amber-600' : 'text-emerald-600'
                    }`}
                  >
                    Total {isBargained && bargainPrice ? '· Bargained' : ''}
                  </p>
                  {selectedProduct?.isGas && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      gasSaleType === 'swap'
                        ? 'bg-orange-100 text-orange-600'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {gasSaleType === 'swap' ? '↩ Swap' : '🛍 Outright'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  {quantity} &times; KSh {finalPrice.toLocaleString()}
                  {isBargained && bargainPrice && (
                    <span className="line-through text-gray-300 ml-1">
                      (KSh {Number(originalPrice).toLocaleString()})
                    </span>
                  )}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`text-2xl font-bold ${
                    isBargained && bargainPrice ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  KSh {totalAmount.toLocaleString()}
                </span>
                {discount > 0 && (
                  <p className="text-xs text-amber-500 mt-0.5">
                    &minus; KSh {discount.toLocaleString()} discount
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !productId || !originalPrice || (isBargained && !bargainPrice)}
          className="w-full bg-gray-900 hover:bg-gray-800 disabled:opacity-40 text-white font-bold py-4 rounded-xl text-base transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          {submitting ? (
            <>
              <i className="ri-loader-4-line animate-spin text-lg"></i> Recording...
            </>
          ) : (
            <>
              <i className="ri-check-double-line text-lg"></i> Confirm Sale
            </>
          )}
        </button>
      </form>

      {/* Today's sales log */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Today&apos;s Sales Log</h3>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">{allTodaySales.length} entries</span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-emerald-600 font-medium">
                Cash: KSh {todayCash.toLocaleString()}
              </span>
              <span className="text-gray-200">|</span>
              <span className="text-xs text-green-600 font-medium">
                M-Pesa: KSh {todayMpesa.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
        <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
          {[...allTodaySales]
            .sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime())
            .map((s) => (
              <div key={s.id} className="px-4 py-3 flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-gray-800 truncate">
                      {s.productName}
                    </span>
                    {s.isBargained && (
                      <span className="bg-amber-100 text-amber-700 text-xs font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap">
                        Bargained
                      </span>
                    )}
                    {s.gasSaleType === 'swap' && (
                      <span className="bg-orange-100 text-orange-600 text-xs font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap flex items-center gap-0.5">
                        <i className="ri-refresh-line text-xs"></i> Swap
                      </span>
                    )}
                    {s.gasSaleType === 'outright' && (
                      <span className="bg-gray-100 text-gray-600 text-xs font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap flex items-center gap-0.5">
                        <i className="ri-shopping-bag-line text-xs"></i> Outright
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="text-xs font-bold text-emerald-600">x{s.quantity}</span>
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
                      {new Date(s.saleDate).toLocaleTimeString('en-KE', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </span>
                  </div>
                </div>
                <div className="text-right ml-2 shrink-0">
                  <p className="text-sm font-bold text-gray-900">
                    KSh {s.total.toLocaleString()}
                  </p>
                  {s.isBargained && (
                    <p className="text-xs text-gray-400 line-through">
                      KSh {(s.originalPrice * s.quantity).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          {allTodaySales.length === 0 && (
            <div className="px-4 py-10 text-center">
              <div className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full mx-auto mb-2">
                <i className="ri-receipt-line text-gray-400 text-lg"></i>
              </div>
              <p className="text-sm text-gray-400">No sales recorded yet today</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
