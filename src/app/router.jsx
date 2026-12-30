import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/components/layout/RootLayout';
import { PagePlaceholder } from '@/components/ui/PagePlaceholder';
import { AdminLayout } from '@/features/admin/components/AdminLayout';
import { AdminRoute } from '@/features/auth/AdminRoute';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { AccountPage } from '@/pages/AccountPage';
import { AdminCategoriesPage } from '@/pages/admin/AdminCategoriesPage';
import { AdminInventoryPage } from '@/pages/admin/AdminInventoryPage';
import { AdminOverviewPage } from '@/pages/admin/AdminOverviewPage';
import { AdminProductsPage } from '@/pages/admin/AdminProductsPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';

export const routeConfig = [
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'shop',
        element: (
          <PagePlaceholder
            phase="Phase 4"
            title="Product Catalog"
            description="Browse categories, search products, filter by price or availability, and view detailed product pages powered by Supabase."
          />
        ),
      },
      {
        path: 'cart',
        element: (
          <PagePlaceholder
            phase="Phase 5"
            title="Shopping Cart"
            description="Review selected items, adjust quantities against live stock levels, and proceed to secure Paystack checkout."
          />
        ),
      },
      {
        path: 'checkout',
        element: (
          <ProtectedRoute>
            <PagePlaceholder
              phase="Phase 5 & 6"
              title="Secure Checkout"
              description="Authenticated checkout with shipping details and server-verified Paystack payment processing."
            />
          </ProtectedRoute>
        ),
      },
      {
        path: 'orders',
        element: (
          <ProtectedRoute>
            <PagePlaceholder
              phase="Phase 7"
              title="Order Tracking"
              description="Track order status from payment confirmation through fulfillment and delivery with complete order receipts."
            />
          </ProtectedRoute>
        ),
      },
      {
        path: 'account',
        element: (
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        ),
      },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      {
        path: 'admin',
        element: (
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        ),
        children: [
          { index: true, element: <AdminOverviewPage /> },
          { path: 'products', element: <AdminProductsPage /> },
          { path: 'categories', element: <AdminCategoriesPage /> },
          { path: 'inventory', element: <AdminInventoryPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routeConfig);
