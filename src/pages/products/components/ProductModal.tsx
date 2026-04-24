import { useState, useEffect, type FormEvent } from 'react';
import { mockShops } from '@/mocks/shops';

interface Product {
  id: string;
  name: string;
  categoryId: string;
  shopId: string;
  stock: number;
  price: number;
  lowStockThreshold: number;
}

interface Category {
  id: string;
  name: string;
  shopId: string;
}

interface ProductModalProps {
  product?: Product | null;
  presetShopId?: string;
  categories: Category[];
  onClose: () => void;
  onSave: (product: Omit<Product, 'id'> & { id?: string }) => void;
}

export default function ProductModal({
  product,
  presetShopId = '',
  categories,
  onClose,
  onSave,
}: ProductModalProps) {
  const [name, setName] = useState('');
  const [shopId, setShopId] = useState(presetShopId);
  const [categoryId, setCategoryId] = useState('');
  const [stock, setStock] = useState<number | ''>('');
  const [price, setPrice] = useState('');
  const [threshold, setThreshold] = useState<number | ''>(5);
  const [isService, setIsService] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setShopId(product.shopId);
      setCategoryId(product.categoryId);
      setIsService(product.stock === 999);
      setStock(product.stock === 999 ? '' : product.stock);
      setPrice(String(product.price));
      setThreshold(product.lowStockThreshold);
    } else {
      setShopId(presetShopId);
    }
  }, [product, presetShopId]);

  const shopCategories = categories.filter((c) => c.shopId === shopId);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      id: product?.id,
      name,
      categoryId,
      shopId,
      stock: isService ? 999 : Number(stock),
      price: Number(price),
      lowStockThreshold: isService ? 0 : Number(threshold),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="text-base font-bold text-gray-900">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Product Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Product Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. LPG 13kg Cylinder"
              className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-gray-400 text-gray-800"
            />
          </div>

          {/* Shop */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Shop
            </label>
            <select
              value={shopId}
              onChange={(e) => {
                setShopId(e.target.value);
                setCategoryId('');
              }}
              required
              className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-gray-400 bg-white cursor-pointer text-gray-800"
            >
              <option value="">Select shop...</option>
              {mockShops.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              disabled={!shopId}
              className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-gray-400 bg-white cursor-pointer disabled:opacity-50 text-gray-800"
            >
              <option value="">Select category...</option>
              {shopCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {shopId && shopCategories.length === 0 && (
              <p className="text-xs text-orange-500 mt-1.5 flex items-center gap-1">
                <i className="ri-alert-line text-xs"></i>
                No categories for this shop. Add one from the Categories tab first.
              </p>
            )}
          </div>

          {/* Service toggle (for phone charging etc) */}
          <div>
            <button
              type="button"
              onClick={() => setIsService((v) => !v)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                isService
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <i
                  className={`ri-service-line ${isService ? 'text-indigo-500' : 'text-gray-400'}`}
                ></i>
                <span>This is a service (unlimited / no stock count)</span>
              </div>
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  isService ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300'
                }`}
              >
                {isService && <i className="ri-check-line text-white text-xs"></i>}
              </div>
            </button>
          </div>

          {/* Stock + Price + Alert */}
          <div className={`grid gap-3 ${isService ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {!isService && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                  Stock
                </label>
                <input
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(e.target.value === '' ? '' : Number(e.target.value))}
                  required={!isService}
                  placeholder="0"
                  className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-gray-400 text-gray-800 text-center"
                />
              </div>
            )}
            <div className={isService ? '' : ''}>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                Price (KSh)
              </label>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                placeholder="0"
                className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-gray-400 text-gray-800 text-center font-bold"
              />
            </div>
            {!isService && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                  Alert At
                </label>
                <input
                  type="number"
                  min={0}
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="5"
                  className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-gray-400 text-gray-800 text-center"
                />
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-600 font-semibold py-3 rounded-xl text-sm hover:bg-gray-50 transition-all cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 rounded-xl text-sm transition-all cursor-pointer whitespace-nowrap"
            >
              {product ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
