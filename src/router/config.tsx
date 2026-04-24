import { type RouteObject } from 'react-router-dom';
import AppLayout from '@/components/feature/AppLayout';
import LoginPage from '@/pages/login/page';
import DashboardPage from '@/pages/home/page';
import SalesPage from '@/pages/sales/page';
import GasDeliveryPage from '@/pages/gas-delivery/page';
import InventoryPage from '@/pages/inventory/page';
import ProductsPage from '@/pages/products/page';
import SellPage from '@/pages/sell/page';
import NotFound from '@/pages/NotFound';

const routes: RouteObject[] = [
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'sell', element: <SellPage /> },
      { path: 'sales', element: <SalesPage /> },
      { path: 'gas-delivery', element: <GasDeliveryPage /> },
      { path: 'inventory', element: <InventoryPage /> },
      { path: 'products', element: <ProductsPage /> },
    ],
  },
  {
    path: '*',
    element: <NotFound />,
  },
];

export default routes;
