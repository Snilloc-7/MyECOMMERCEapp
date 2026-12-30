import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  Boxes,
  FolderKanban,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
];

const UPCOMING_NAV = [
  { label: 'Orders', icon: ShoppingCart, phase: 'Phase 7' },
  { label: 'Customers', icon: Users, phase: 'Phase 8' },
];

function sideLinkClass({ isActive }) {
  return `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-brand-50 text-brand-800'
      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
  }`;
}

function mobileTabClass({ isActive }) {
  return `inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand-700 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'
  }`;
}

export function AdminLayout() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-stone-50">
      <Container className="py-6 lg:py-8">
        {/* Mobile / tablet horizontal nav */}
        <nav aria-label="Admin navigation" className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} className={mobileTabClass}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="grid gap-6 lg:grid-cols-[240px_1fr] lg:items-start">
          {/* Desktop sidebar */}
          <aside className="sticky top-24 hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:block">
            <div className="border-b border-slate-100 pb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                Admin Portal
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">Store Management</p>
            </div>

            <nav aria-label="Admin sidebar navigation" className="mt-3 space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} end={item.end} className={sideLinkClass}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Coming Soon
              </p>
              <ul className="mt-1.5 space-y-1">
                {UPCOMING_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.label}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-400"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {item.label}
                      </span>
                      <span className="text-[10px] font-semibold">{item.phase}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <Link
                to="/"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Store
              </Link>
            </div>
          </aside>

          {/* Main admin workspace */}
          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </Container>
    </div>
  );
}
