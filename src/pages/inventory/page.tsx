import { useState } from 'react';
import { mockProducts, type Product } from '@/mocks/products';
import { mockShops, mockCategories } from '@/mocks/shops';
import { useAuthState } from '@/hooks/useAuth';

const shopColors: Record<string, string> = {
  'shop-1': 'bg-emerald-100 text-emerald-700',
  'shop-2': 'bg-amber-100 text-amber-700',
  'shop-3': 'bg-indigo-100 text-indigo-700',
};
const shopDots: Record<string, string> = {
  'shop-1': 'bg-emerald-400',
  'shop-2': 'bg-amber-400',
  'shop-3': 'bg-indigo-400',
};

export default function InventoryPage() {
  const { user } = useAuthState();
  const [products, setProducts] = useState<Product[]>(mockProducts.map((p) => ({ ...p })));
  const [filterShop, setFilterShop] = useState(user?.role === 'employee' ? (user.shopId ?? '') : '');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editStock, setEditStock] = useState('');
  const [editFull, setEditFull] = useState('');
  const [editEmpty, setEditEmpty] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'gas'>('all');

  const visibleShops = user?.role === 'admin' ? mockShops : mockShops.filter((s) => s.id === user?.shopId);

  const getStatus = (p: Product) => {
    if (p.stock === 0) return 'out';
    if (p.stock <= p.lowStockThreshold) return 'low';
    return 'ok';
  };

  let filtered = products;
  if (activeTab === 'gas') filtered = filtered.filter((p) => p.isGas);
  if (filterShop) filtered = filtered.filter((p) => p.shopId === filterShop);
  if (filterCategory) filtered = filtered.filter((p) => p.categoryId === filterCategory);
  if (filterStatus) filtered = filtered.filter((p) => getStatus(p) === filterStatus);
  if (searchQuery) filtered = filtered.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const shopName = (id: string) => mockShops.find((s) => s.id === id)?.name ?? '';
  const catName = (id: string) => mockCategories.find((c) => c.id === id)?.name ?? '';

  const handleSaveStock = (id: string, isGas: boolean) => {
    setProducts((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      if (isGas) {
        const full = Number(editFull);
        const empty = Number(editEmpty);
        return { ...p, fullCylinders: full, emptyCylinders: empty, stock: full };
      }
      return { ...p, stock: Number(editStock) };
    }));
    setEditId(null);
  };

  const startEdit = (p: Product) => {
    setEditId(p.id);
    setEditStock(String(p.stock));
    setEditFull(String(p.fullCylinders ?? p.stock));
    setEditEmpty(String(p.emptyCylinders ?? 0));
  };

  const gasProducts = products.filter((p) => p.isGas);
  const lowCount = products.filter((p) => getStatus(p) === 'low').length;
  const outCount = products.filter((p) => getStatus(p) === 'out').length;
  const totalValue = products.reduce((s, p) => s + p.stock * p.price, 0);
  const totalFullCylinders = gasProducts.reduce((s, p) => s + (p.fullCylinders ?? 0), 0);
  const totalEmptyCylinders = gasProducts.reduce((s, p) => s + (p.emptyCylinders ?? 0), 0);

  // Group gas products by shop for the gas tab
  const gasShops = visibleShops.filter((s) => gasProducts.some((p) => p.shopId === s.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Inventory Management</h1>
          <p className="text-sm text-gray-400 mt-0.5">{user?.role === 'admin' ? 'All shops' : user?.shopName}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Products', value: String(products.length), icon: 'ri-stack-line', color: 'text-gray-600', bg: 'bg-gray-100' },
          { label: 'Low Stock', value: String(lowCount), icon: 'ri-alert-line', color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Out of Stock', value: String(outCount), icon: 'ri-close-circle-line', color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Inventory Value', value: `KSh ${totalValue.toLocaleString()}`, icon: 'ri-money-dollar-circle-line', color: 'text-emerald-600', bg: 'bg-emerald-50' },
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

      {/* Gas Cylinder Summary Cards */}
      {gasProducts.length > 0 && (
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl border border-orange-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg">
              <i className="ri-fire-line text-orange-500 text-base"></i>
            </div>
            <h2 className="text-sm font-bold text-gray-800">Gas Cylinder Overview</h2>
            <span className="text-xs text-gray-400 ml-1">— across all shops</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl p-3 border border-orange-100">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span className="text-xs text-gray-500 font-medium">Full Cylinders</span>
              </div>
              <p className="text-2xl font-bold text-emerald-600">{totalFullCylinders}</p>
              <p className="text-xs text-gray-400 mt-0.5">Ready to sell</p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-orange-100">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-gray-400"></span>
                <span className="text-xs text-gray-500 font-medium">Empty Cylinders</span>
              </div>
              <p className="text-2xl font-bold text-gray-600">{totalEmptyCylinders}</p>
              <p className="text-xs text-gray-400 mt-0.5">Returned by customers</p>
            </div>
            {gasShops.map((shop) => {
              const shopGas = gasProducts.filter((p) => p.shopId === shop.id);
              const full = shopGas.reduce((s, p) => s + (p.fullCylinders ?? 0), 0);
              const empty = shopGas.reduce((s, p) => s + (p.emptyCylinders ?? 0), 0);
              return (
                <div key={shop.id} className="bg-white rounded-xl p-3 border border-orange-100">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${shopDots[shop.id]}`}></span>
                    <span className="text-xs text-gray-500 font-medium truncate">{shop.name}</span>
                  </div>
                  <div className="flex items-end gap-2">
                    <div>
                      <p className="text-lg font-bold text-emerald-600">{full}</p>
                      <p className="text-xs text-gray-400">full</p>
                    </div>
                    <span className="text-gray-300 mb-1">/</span>
                    <div>
                      <p className="text-lg font-bold text-gray-500">{empty}</p>
                      <p className="text-xs text-gray-400">empty</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {[
          { key: 'all', label: 'All Products', icon: 'ri-stack-line' },
          { key: 'gas', label: 'Gas Cylinders', icon: 'ri-fire-line' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as 'all' | 'gas')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab.key ? 'bg-white text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <i className={tab.icon}></i>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Gas Tab — per-shop cylinder breakdown */}
      {activeTab === 'gas' && (
        <div className="space-y-5">
          {gasShops.map((shop) => {
            const shopGasProducts = filtered.filter((p) => p.isGas && p.shopId === shop.id);
            if (shopGasProducts.length === 0) return null;
            return (
              <div key={shop.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className={`px-5 py-3.5 border-b border-gray-100 flex items-center gap-2`}>
                  <span className={`w-3 h-3 rounded-full ${shopDots[shop.id]}`}></span>
                  <h3 className="text-sm font-bold text-gray-800">{shop.name}</h3>
                  <span className="text-xs text-gray-400 ml-1">— Gas Cylinders</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-50 bg-gray-50/50">
                        <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Cylinder Type</th>
                        <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">
                          <span className="flex items-center justify-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                            Full (Ready)
                          </span>
                        </th>
                        <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">
                          <span className="flex items-center justify-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-gray-400 inline-block"></span>
                            Empty (Returned)
                          </span>
                        </th>
                        <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Total</th>
                        <th className="text-right text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Price</th>
                        <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Status</th>
                        {user?.role === 'admin' && <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Update</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {shopGasProducts.map((p) => {
                        const full = p.fullCylinders ?? p.stock;
                        const empty = p.emptyCylinders ?? 0;
                        const total = full + empty;
                        const status = getStatus(p);
                        return (
                          <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/30 transition-colors">
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 flex items-center justify-center bg-orange-50 rounded-lg">
                                  <i className="ri-fire-line text-orange-400 text-sm"></i>
                                </div>
                                <p className="text-sm font-medium text-gray-800">{p.name}</p>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              {editId === p.id && user?.role === 'admin' ? (
                                <input
                                  type="number"
                                  min={0}
                                  value={editFull}
                                  onChange={(e) => setEditFull(e.target.value)}
                                  className="w-20 border border-emerald-300 rounded-lg px-2 py-1 text-sm text-center focus:outline-none"
                                  autoFocus
                                />
                              ) : (
                                <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 font-bold text-sm px-3 py-1 rounded-full">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                  {full}
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              {editId === p.id && user?.role === 'admin' ? (
                                <input
                                  type="number"
                                  min={0}
                                  value={editEmpty}
                                  onChange={(e) => setEditEmpty(e.target.value)}
                                  className="w-20 border border-gray-300 rounded-lg px-2 py-1 text-sm text-center focus:outline-none"
                                />
                              ) : (
                                <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-600 font-bold text-sm px-3 py-1 rounded-full">
                                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                  {empty}
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              <span className="text-sm font-semibold text-gray-700">{total}</span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <span className="text-sm text-gray-600">KSh {p.price.toLocaleString()}</span>
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                status === 'out' ? 'bg-red-100 text-red-600' :
                                status === 'low' ? 'bg-orange-100 text-orange-600' :
                                'bg-emerald-100 text-emerald-600'
                              }`}>
                                {status === 'out' ? 'Out of Stock' : status === 'low' ? 'Low Stock' : 'In Stock'}
                              </span>
                            </td>
                            {user?.role === 'admin' && (
                              <td className="px-5 py-3.5 text-center">
                                {editId === p.id ? (
                                  <div className="flex items-center justify-center gap-2">
                                    <button onClick={() => handleSaveStock(p.id, true)} className="text-emerald-600 hover:text-emerald-700 cursor-pointer">
                                      <i className="ri-check-line text-base"></i>
                                    </button>
                                    <button onClick={() => setEditId(null)} className="text-red-400 hover:text-red-500 cursor-pointer">
                                      <i className="ri-close-line text-base"></i>
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => startEdit(p)}
                                    className="text-orange-500 hover:text-orange-700 text-xs font-medium flex items-center gap-1 mx-auto cursor-pointer whitespace-nowrap"
                                  >
                                    <i className="ri-edit-line"></i> Update
                                  </button>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-gray-50/70 border-t border-gray-100">
                        <td className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Shop Total</td>
                        <td className="px-5 py-3 text-center">
                          <span className="text-sm font-bold text-emerald-600">
                            {shopGasProducts.reduce((s, p) => s + (p.fullCylinders ?? p.stock), 0)} full
                          </span>
                        </td>
                        <td className="px-5 py-3 text-center">
                          <span className="text-sm font-bold text-gray-500">
                            {shopGasProducts.reduce((s, p) => s + (p.emptyCylinders ?? 0), 0)} empty
                          </span>
                        </td>
                        <td className="px-5 py-3 text-center">
                          <span className="text-sm font-bold text-gray-700">
                            {shopGasProducts.reduce((s, p) => s + (p.fullCylinders ?? p.stock) + (p.emptyCylinders ?? 0), 0)}
                          </span>
                        </td>
                        <td colSpan={user?.role === 'admin' ? 3 : 2}></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* All Products Tab */}
      {activeTab === 'all' && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[180px]">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-gray-400 bg-white"
              />
            </div>
            {user?.role === 'admin' && (
              <select value={filterShop} onChange={(e) => setFilterShop(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none bg-white cursor-pointer">
                <option value="">All Shops</option>
                {visibleShops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            )}
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none bg-white cursor-pointer">
              <option value="">All Categories</option>
              {mockCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none bg-white cursor-pointer">
              <option value="">All Status</option>
              <option value="ok">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">Stock Levels</h2>
              <p className="text-xs text-gray-400 mt-0.5">{filtered.length} products</p>
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-50 bg-gray-50/50">
                    <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Product</th>
                    <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Shop</th>
                    <th className="text-left text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Category</th>
                    <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Stock</th>
                    <th className="text-right text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Price</th>
                    <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Status</th>
                    {user?.role === 'admin' && <th className="text-center text-xs text-gray-400 font-medium uppercase tracking-wider px-5 py-3">Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-12 text-gray-400 text-sm">No products found</td></tr>
                  ) : filtered.map((p) => {
                    const status = getStatus(p);
                    return (
                      <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            {p.isGas && <i className="ri-fire-line text-orange-400 text-sm"></i>}
                            <p className="text-sm font-medium text-gray-800">{p.name}</p>
                          </div>
                          {p.isGas && (
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xs text-emerald-600 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block mr-1"></span>
                                {p.fullCylinders ?? p.stock} full
                              </span>
                              <span className="text-xs text-gray-400 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block mr-1"></span>
                                {p.emptyCylinders ?? 0} empty
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${shopDots[p.shopId]}`}></span>
                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${shopColors[p.shopId]}`}>{shopName(p.shopId)}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="text-sm text-gray-600">{catName(p.categoryId)}</span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          {editId === p.id && user?.role === 'admin' ? (
                            <div className="flex items-center justify-center gap-2">
                              <input
                                type="number"
                                min={0}
                                value={editStock}
                                onChange={(e) => setEditStock(e.target.value)}
                                className="w-20 border border-gray-300 rounded-lg px-2 py-1 text-sm text-center focus:outline-none"
                                autoFocus
                              />
                              <button onClick={() => handleSaveStock(p.id, false)} className="text-emerald-600 hover:text-emerald-700 cursor-pointer"><i className="ri-check-line text-base"></i></button>
                              <button onClick={() => setEditId(null)} className="text-red-400 hover:text-red-500 cursor-pointer"><i className="ri-close-line text-base"></i></button>
                            </div>
                          ) : (
                            <span className={`text-sm font-bold ${status === 'out' ? 'text-red-500' : status === 'low' ? 'text-orange-500' : 'text-gray-700'}`}>{p.stock}</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span className="text-sm text-gray-600">KSh {p.price.toLocaleString()}</span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${status === 'out' ? 'bg-red-100 text-red-600' : status === 'low' ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {status === 'out' ? 'Out of Stock' : status === 'low' ? 'Low Stock' : 'In Stock'}
                          </span>
                        </td>
                        {user?.role === 'admin' && (
                          <td className="px-5 py-3.5 text-center">
                            <button
                              onClick={() => startEdit(p)}
                              className="text-gray-500 hover:text-gray-700 text-xs font-medium flex items-center gap-1 mx-auto cursor-pointer whitespace-nowrap"
                            >
                              <i className="ri-edit-line"></i> Edit
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="md:hidden divide-y divide-gray-100">
              {filtered.map((p) => {
                const status = getStatus(p);
                return (
                  <div key={p.id} className="px-4 py-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          {p.isGas && <i className="ri-fire-line text-orange-400 text-sm"></i>}
                          <p className="text-sm font-semibold text-gray-800">{p.name}</p>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`w-2 h-2 rounded-full ${shopDots[p.shopId]}`}></span>
                          <span className="text-xs text-gray-400">{shopName(p.shopId)} · {catName(p.categoryId)}</span>
                        </div>
                        {p.isGas && (
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-emerald-600 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block mr-1"></span>
                              {p.fullCylinders ?? p.stock} full
                            </span>
                            <span className="text-xs text-gray-400 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block mr-1"></span>
                              {p.emptyCylinders ?? 0} empty
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-right">
                        <div>
                          <p className={`text-sm font-bold ${status === 'out' ? 'text-red-500' : status === 'low' ? 'text-orange-500' : 'text-gray-700'}`}>{p.stock}</p>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${status === 'out' ? 'bg-red-100 text-red-600' : status === 'low' ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {status === 'out' ? 'Out' : status === 'low' ? 'Low' : 'OK'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
