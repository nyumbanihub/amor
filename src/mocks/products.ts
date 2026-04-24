export interface Product {
  id: string;
  name: string;
  categoryId: string;
  shopId: string;
  stock: number;
  price: number;
  lowStockThreshold: number;
  isGas?: boolean;
  fullCylinders?: number;
  emptyCylinders?: number;
}

export const mockProducts: Product[] = [
  // ─── Amor Enterprise (shop-1) ───────────────────────────────────────

  // Gas — fullCylinders = full/ready to sell, emptyCylinders = empties returned by customers
  { id: 'prod-1', name: 'LPG 6kg Cylinder', categoryId: 'cat-1', shopId: 'shop-1', stock: 30, price: 600, lowStockThreshold: 5, isGas: true, fullCylinders: 18, emptyCylinders: 12 },
  { id: 'prod-2', name: 'LPG 13kg Cylinder', categoryId: 'cat-1', shopId: 'shop-1', stock: 22, price: 1050, lowStockThreshold: 5, isGas: true, fullCylinders: 14, emptyCylinders: 8 },
  { id: 'prod-3', name: 'LPG 22kg Cylinder', categoryId: 'cat-1', shopId: 'shop-1', stock: 8, price: 1750, lowStockThreshold: 3, isGas: true, fullCylinders: 5, emptyCylinders: 3 },
  { id: 'prod-4', name: 'Gas Refill 6kg', categoryId: 'cat-1', shopId: 'shop-1', stock: 40, price: 350, lowStockThreshold: 10, isGas: true, fullCylinders: 40, emptyCylinders: 0 },
  { id: 'prod-5', name: 'Gas Refill 13kg', categoryId: 'cat-1', shopId: 'shop-1', stock: 35, price: 750, lowStockThreshold: 8, isGas: true, fullCylinders: 35, emptyCylinders: 0 },

  // Phone Accessories
  { id: 'prod-6', name: 'Phone Case iPhone 15', categoryId: 'cat-2', shopId: 'shop-1', stock: 12, price: 250, lowStockThreshold: 5 },
  { id: 'prod-7', name: 'Phone Case Samsung A54', categoryId: 'cat-2', shopId: 'shop-1', stock: 10, price: 200, lowStockThreshold: 5 },
  { id: 'prod-8', name: 'USB-C Charger Cable', categoryId: 'cat-2', shopId: 'shop-1', stock: 25, price: 150, lowStockThreshold: 8 },
  { id: 'prod-9', name: 'Screen Protector (Universal)', categoryId: 'cat-2', shopId: 'shop-1', stock: 20, price: 80, lowStockThreshold: 10 },
  { id: 'prod-10', name: 'Earphones (Wired)', categoryId: 'cat-2', shopId: 'shop-1', stock: 15, price: 300, lowStockThreshold: 5 },

  // Drinks
  { id: 'prod-11', name: 'Coca-Cola 500ml', categoryId: 'cat-3', shopId: 'shop-1', stock: 60, price: 60, lowStockThreshold: 15 },
  { id: 'prod-12', name: 'Fanta Orange 500ml', categoryId: 'cat-3', shopId: 'shop-1', stock: 48, price: 60, lowStockThreshold: 15 },
  { id: 'prod-13', name: 'Sprite 500ml', categoryId: 'cat-3', shopId: 'shop-1', stock: 36, price: 60, lowStockThreshold: 15 },
  { id: 'prod-14', name: 'Water 500ml', categoryId: 'cat-3', shopId: 'shop-1', stock: 72, price: 30, lowStockThreshold: 20 },
  { id: 'prod-15', name: 'Minute Maid Juice 300ml', categoryId: 'cat-3', shopId: 'shop-1', stock: 24, price: 70, lowStockThreshold: 10 },
  { id: 'prod-16', name: 'Red Bull 250ml', categoryId: 'cat-3', shopId: 'shop-1', stock: 18, price: 180, lowStockThreshold: 8 },

  // Phone Charging Service
  { id: 'prod-17', name: 'Phone Charging (Standard)', categoryId: 'cat-4', shopId: 'shop-1', stock: 999, price: 20, lowStockThreshold: 0 },
  { id: 'prod-18', name: 'Phone Charging (Full Charge)', categoryId: 'cat-4', shopId: 'shop-1', stock: 999, price: 30, lowStockThreshold: 0 },
  { id: 'prod-19', name: 'Laptop Charging (Per Hour)', categoryId: 'cat-4', shopId: 'shop-1', stock: 999, price: 50, lowStockThreshold: 0 },

  // ─── All Stuff Thrift (shop-2) ──────────────────────────────────────

  // Clothing
  { id: 'prod-20', name: 'T-Shirt (S)', categoryId: 'cat-5', shopId: 'shop-2', stock: 18, price: 150, lowStockThreshold: 5 },
  { id: 'prod-21', name: 'T-Shirt (M)', categoryId: 'cat-5', shopId: 'shop-2', stock: 22, price: 150, lowStockThreshold: 5 },
  { id: 'prod-22', name: 'T-Shirt (L)', categoryId: 'cat-5', shopId: 'shop-2', stock: 15, price: 150, lowStockThreshold: 5 },
  { id: 'prod-23', name: 'Jeans (Regular Fit)', categoryId: 'cat-5', shopId: 'shop-2', stock: 12, price: 450, lowStockThreshold: 4 },
  { id: 'prod-24', name: 'Jeans (Slim Fit)', categoryId: 'cat-5', shopId: 'shop-2', stock: 9, price: 500, lowStockThreshold: 4 },
  { id: 'prod-25', name: 'Jacket (Light)', categoryId: 'cat-5', shopId: 'shop-2', stock: 7, price: 700, lowStockThreshold: 3 },
  { id: 'prod-26', name: 'Jacket (Heavy)', categoryId: 'cat-5', shopId: 'shop-2', stock: 5, price: 950, lowStockThreshold: 3 },
  { id: 'prod-27', name: 'Dress (Casual)', categoryId: 'cat-5', shopId: 'shop-2', stock: 10, price: 600, lowStockThreshold: 3 },
  { id: 'prod-28', name: 'Shorts', categoryId: 'cat-5', shopId: 'shop-2', stock: 14, price: 250, lowStockThreshold: 5 },
  { id: 'prod-29', name: 'Hoodie', categoryId: 'cat-5', shopId: 'shop-2', stock: 8, price: 800, lowStockThreshold: 3 },

  // Gas — fullCylinders = full/ready to sell, emptyCylinders = empties returned by customers
  { id: 'prod-30', name: 'LPG 6kg Cylinder', categoryId: 'cat-6', shopId: 'shop-2', stock: 20, price: 600, lowStockThreshold: 5, isGas: true, fullCylinders: 13, emptyCylinders: 7 },
  { id: 'prod-31', name: 'LPG 13kg Cylinder', categoryId: 'cat-6', shopId: 'shop-2', stock: 14, price: 1050, lowStockThreshold: 5, isGas: true, fullCylinders: 9, emptyCylinders: 5 },
  { id: 'prod-32', name: 'Gas Refill 6kg', categoryId: 'cat-6', shopId: 'shop-2', stock: 30, price: 350, lowStockThreshold: 8, isGas: true, fullCylinders: 30, emptyCylinders: 0 },
  { id: 'prod-33', name: 'Gas Refill 13kg', categoryId: 'cat-6', shopId: 'shop-2', stock: 25, price: 750, lowStockThreshold: 6, isGas: true, fullCylinders: 25, emptyCylinders: 0 },

  // ─── Phone Accessories Shop (shop-3) ────────────────────────────────

  // Phone Cases
  { id: 'prod-34', name: 'iPhone 15 Pro Case', categoryId: 'cat-7', shopId: 'shop-3', stock: 14, price: 350, lowStockThreshold: 5 },
  { id: 'prod-35', name: 'iPhone 14 Case', categoryId: 'cat-7', shopId: 'shop-3', stock: 10, price: 280, lowStockThreshold: 5 },
  { id: 'prod-36', name: 'Samsung S24 Case', categoryId: 'cat-7', shopId: 'shop-3', stock: 16, price: 300, lowStockThreshold: 5 },
  { id: 'prod-37', name: 'Samsung A54 Case', categoryId: 'cat-7', shopId: 'shop-3', stock: 20, price: 200, lowStockThreshold: 6 },
  { id: 'prod-38', name: 'Tecno Camon 20 Case', categoryId: 'cat-7', shopId: 'shop-3', stock: 18, price: 180, lowStockThreshold: 6 },
  { id: 'prod-39', name: 'Universal Wallet Case', categoryId: 'cat-7', shopId: 'shop-3', stock: 12, price: 250, lowStockThreshold: 4 },

  // Chargers & Cables
  { id: 'prod-40', name: 'USB-C Fast Charger 33W', categoryId: 'cat-8', shopId: 'shop-3', stock: 18, price: 550, lowStockThreshold: 6 },
  { id: 'prod-41', name: 'Lightning Charger 20W', categoryId: 'cat-8', shopId: 'shop-3', stock: 12, price: 650, lowStockThreshold: 5 },
  { id: 'prod-42', name: 'USB-C Cable 1m', categoryId: 'cat-8', shopId: 'shop-3', stock: 30, price: 150, lowStockThreshold: 10 },
  { id: 'prod-43', name: 'Lightning Cable 1m', categoryId: 'cat-8', shopId: 'shop-3', stock: 22, price: 200, lowStockThreshold: 8 },
  { id: 'prod-44', name: 'Wireless Charging Pad', categoryId: 'cat-8', shopId: 'shop-3', stock: 8, price: 850, lowStockThreshold: 3 },
  { id: 'prod-45', name: 'Power Bank 10000mAh', categoryId: 'cat-8', shopId: 'shop-3', stock: 10, price: 1200, lowStockThreshold: 3 },

  // Audio & Earphones
  { id: 'prod-46', name: 'Wireless Earbuds', categoryId: 'cat-9', shopId: 'shop-3', stock: 9, price: 1500, lowStockThreshold: 3 },
  { id: 'prod-47', name: 'Wired Earphones', categoryId: 'cat-9', shopId: 'shop-3', stock: 20, price: 350, lowStockThreshold: 6 },
  { id: 'prod-48', name: 'Bluetooth Speaker (Mini)', categoryId: 'cat-9', shopId: 'shop-3', stock: 6, price: 1800, lowStockThreshold: 2 },

  // Screen Protection
  { id: 'prod-49', name: 'iPhone 15 Tempered Glass', categoryId: 'cat-10', shopId: 'shop-3', stock: 25, price: 150, lowStockThreshold: 8 },
  { id: 'prod-50', name: 'Samsung S24 Tempered Glass', categoryId: 'cat-10', shopId: 'shop-3', stock: 20, price: 130, lowStockThreshold: 8 },
  { id: 'prod-51', name: 'Universal Screen Protector', categoryId: 'cat-10', shopId: 'shop-3', stock: 3, price: 80, lowStockThreshold: 10 },
  { id: 'prod-52', name: 'Privacy Screen Filter', categoryId: 'cat-10', shopId: 'shop-3', stock: 8, price: 200, lowStockThreshold: 4 },
];
