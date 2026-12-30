import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { STORE_CONFIG } from '@/lib/config';

export function StoreFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <Container className="py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <p className="font-display text-lg font-extrabold text-slate-900">
              {STORE_CONFIG.name}
            </p>
            <p className="mt-2 max-w-md text-sm text-slate-600">{STORE_CONFIG.tagline}</p>
            <p className="mt-3 inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              Currency: {STORE_CONFIG.currency} &middot; Payments secured by Paystack
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Shop</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/shop" className="hover:text-brand-700">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-brand-700">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-brand-700">
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Account</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/login" className="hover:text-brand-700">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand-700">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-brand-700">
                  My Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {STORE_CONFIG.name}. All rights reserved.
          </p>
          <p>Support: {STORE_CONFIG.supportEmail}</p>
        </div>
      </Container>
    </footer>
  );
}
