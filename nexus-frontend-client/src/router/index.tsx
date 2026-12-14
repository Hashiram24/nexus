import { createBrowserRouter, Navigate } from 'react-router-dom';
import HomePage from '@/pages/HomePage';
import CataloguePage from '@/pages/CataloguePage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import CartPage from '@/pages/CartPage';
import CheckoutPage from '@/pages/CheckoutPage';
import ProfilePage from '@/pages/ProfilePage';
import OrdersPage from '@/pages/OrdersPage'; import OrderTracking from '@/pages/OrderTracking';
import NotificationsPage from '@/pages/NotificationsPage';
import AuthPage from '@/pages/AuthPage';

const router = createBrowserRouter([
  { path: '/', element: <Navigate to='/home' replace /> },
  { path: '/login', element: <AuthPage mode='login' /> },
  { path: '/register', element: <AuthPage mode='register' /> },
  { path: '/home', element: <HomePage /> },
  { path: '/catalogue', element: <CataloguePage /> },
  { path: '/catalogue/:id', element: <ProductDetailPage /> },
  { path: '/cart', element: <CartPage /> },
  { path: '/checkout', element: <CheckoutPage /> },
  { path: '/profile', element: <ProfilePage /> },
  { path: '/orders', element: <OrdersPage /> },
  { path: '/order-tracking', element: <OrderTracking /> },
  { path: '/notifications', element: <NotificationsPage /> },
  { path: '/unauthorized', element: <Navigate to='/home' replace /> },
  { path: '*', element: <Navigate to='/home' replace /> },
]);

export default router;
