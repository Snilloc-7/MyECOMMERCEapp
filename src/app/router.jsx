import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/components/layout/RootLayout';
import { PagePlaceholder } from '@/components/ui/PagePlaceholder';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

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
        path: 'orders',
        element: (
          <PagePlaceholder
            phase="Phase 7"
            title="Order Tracking"
            description="Track order status from payment confirmation through fulfillment and delivery with complete order receipts."
          />
        ),
      },
      {
        path: 'login',
        element: (
          <PagePlaceholder
            phase="Phase 2"
            title="Sign In"
            description="Customer and administrator authentication powered by Supabase Auth."
          />
        ),
      },
      {
        path: 'register',
        element: (
          <PagePlaceholder
            phase="Phase 2"
            title="Create Account"
            description="Register a Snilloc Store account to manage addresses, checkout faster, and track your orders."
          />
        ),
      },
      {
        path: 'admin',
        element: (
          <PagePlaceholder
            phase="Phase 3 & 8"
            title="Admin Dashboard"
            description="Role-protected dashboard for managing products, categories, inventory, orders, customers, and sales analytics."
          />
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routeConfig);
