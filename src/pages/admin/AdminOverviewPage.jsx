import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Boxes, FolderKanban, Package, Plus } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { listCategories, listProducts } from '@/features/admin/catalogService';
import { getStockStatus } from '@/features/admin/catalogUtils';
import { formatMoney } from '@/lib/formatters';

export function AdminOverviewPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([listProducts(), listCategories()])
      .then(([productsData, categoriesData]) => {
        if (cancelled) return;
        setProducts(productsData);
        setCategories(categoriesData);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load catalog overview.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner label="Loading admin dashboard..." />
      </div>
    );
  }

  const activeProducts = products.filter((p) => p.is_active).length;
  const lowStockProducts = products.filter(
    (p) => getStockStatus(p.stock_qty, p.low_stock_threshold).key === 'low_stock',
  );
  const outOfStockProducts = products.filter((p) => p.stock_qty <= 0);
  const attentionProducts = [...outOfStockProducts, ...lowStockProducts];

  const stats = [
    {
      label: 'Total Products',
      value: products.length,
      note: `${activeProducts} active`,
      icon: Package,
      to: '/admin/products',
    },
    {
      label: 'Categories',
      value: categories.length,
      note: `${categories.filter((c) => c.is_active).length} active`,
      icon: FolderKanban,
      to: '/admin/categories',
    },
    {
      label: 'Low Stock',
      value: lowStockProducts.length,
      note: 'At or below threshold',
      icon: AlertTriangle,
      to: '/admin/inventory',
    },
    {
      label: 'Out of Stock',
      value: outOfStockProducts.length,
      note: 'Needs restock',
      icon: Boxes,
      to: '/admin/inventory',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Catalog Overview</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage products, categories, pricing in GHS, and stock levels.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/categories"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Category
          </Link>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Product
          </Link>
        </div>
      </div>

      {error ? (
        <Alert variant="error" title="Could not load catalog data">
          {error}{' '}
          <span className="block pt-1 text-xs">
            Make sure you have run the Phase 3 SQL migration in Supabase Dashboard → SQL Editor.
          </span>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-brand-300"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">{stat.label}</span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Inventory Alerts</h2>
            <p className="text-xs text-slate-500">Products currently low or out of stock.</p>
          </div>
          <Link to="/admin/inventory" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            Manage stock &rarr;
          </Link>
        </div>

        {attentionProducts.length === 0 ? (
          <p className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            All products are stocked above their low-stock thresholds.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {attentionProducts.slice(0, 6).map((product) => {
              const status = getStockStatus(product.stock_qty, product.low_stock_threshold);
              return (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">
                      SKU: {product.sku} &middot; {formatMoney(product.price_minor)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-700">
                      {product.stock_qty} units
                    </span>
                    <Badge variant={status.badgeVariant}>{status.label}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6">
        <p className="text-sm font-semibold text-slate-900">Sales &amp; Orders Analytics</p>
        <p className="mt-1 text-sm text-slate-600">
          Revenue charts, top-selling items, order fulfillment queues, and customer directory arrive
          in <strong>Phases 7 &amp; 8</strong> once Paystack checkout is connected.
        </p>
      </div>
    </div>
  );
}
