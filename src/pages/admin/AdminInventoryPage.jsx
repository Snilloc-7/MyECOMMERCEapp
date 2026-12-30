import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, Boxes } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormField } from '@/components/ui/FormField';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { Spinner } from '@/components/ui/Spinner';
import { TextareaField } from '@/components/ui/TextareaField';
import {
  adjustProductStock,
  listInventoryLogs,
  listProducts,
} from '@/features/admin/catalogService';
import {
  STOCK_REASONS,
  getStockStatus,
  validateStockAdjustment,
} from '@/features/admin/catalogUtils';

const FILTER_TABS = [
  { key: 'all', label: 'All Stock' },
  { key: 'low_stock', label: 'Low Stock' },
  { key: 'out_of_stock', label: 'Out of Stock' },
];

export function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const [targetProduct, setTargetProduct] = useState(null);
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('restock');
  const [note, setNote] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [formServerError, setFormServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [productsData, logsData] = await Promise.all([listProducts(), listInventoryLogs(25)]);
      setProducts(productsData);
      setLogs(logsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load inventory data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([listProducts(), listInventoryLogs(25)])
      .then(([productsData, logsData]) => {
        if (cancelled) return;
        setProducts(productsData);
        setLogs(logsData);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load inventory data.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (filter === 'all') return products;
    return products.filter(
      (product) => getStockStatus(product.stock_qty, product.low_stock_threshold).key === filter,
    );
  }, [products, filter]);

  const openAdjustModal = (product) => {
    setTargetProduct(product);
    setDelta('');
    setReason('restock');
    setNote('');
    setFormErrors({});
    setFormServerError('');
  };

  const handleAdjustSubmit = async (event) => {
    event.preventDefault();
    if (!targetProduct) return;

    setFormServerError('');
    const validationErrors = validateStockAdjustment({
      currentQty: targetProduct.stock_qty,
      delta,
    });
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await adjustProductStock({
        productId: targetProduct.id,
        delta: Number(delta),
        reason,
        note,
      });
      setTargetProduct(null);
      await loadData();
    } catch (err) {
      setFormServerError(err instanceof Error ? err.message : 'Unable to adjust stock.');
    } finally {
      setSubmitting(false);
    }
  };

  const parsedDelta = Number(delta);
  const previewQty =
    targetProduct && delta !== '' && Number.isInteger(parsedDelta)
      ? targetProduct.stock_qty + parsedDelta
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Inventory</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track stock levels and record audited restocks, corrections, or damaged items.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              filter === tab.key
                ? 'bg-brand-700 text-white'
                : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? (
        <Alert variant="error" title="Error loading inventory">
          {error}
        </Alert>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-14">
          <Spinner label="Loading inventory..." />
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title={filter === 'all' ? 'No products to track yet' : 'No products in this stock state'}
          description={
            filter === 'all'
              ? 'Add products first to manage stock levels and audit logs.'
              : 'Great news — switch back to All Stock to view your catalog.'
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">SKU</th>
                  <th className="px-5 py-3">On Hand</th>
                  <th className="px-5 py-3">Alert At</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => {
                  const status = getStockStatus(product.stock_qty, product.low_stock_threshold);
                  return (
                    <tr key={product.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-semibold text-slate-900">{product.name}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                        {product.sku}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {product.stock_qty}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {product.low_stock_threshold}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={status.badgeVariant}>{status.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openAdjustModal(product)}
                        >
                          <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                          Adjust Stock
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Audit Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Recent Inventory Logs</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Every adjustment is logged atomically for audit traceability.
        </p>

        {logs.length === 0 ? (
          <p className="mt-4 rounded-xl bg-slate-50 px-4 py-4 text-sm text-slate-500">
            No stock adjustments recorded yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 pr-4">Change</th>
                  <th className="py-2.5 pr-4">Stock</th>
                  <th className="py-2.5 pr-4">Reason</th>
                  <th className="py-2.5 pr-4">Note</th>
                  <th className="py-2.5">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {log.product?.name ?? 'Deleted product'}
                    </td>
                    <td className="py-2.5 pr-4">
                      <Badge variant={log.delta > 0 ? 'success' : 'danger'}>
                        {log.delta > 0 ? `+${log.delta}` : log.delta}
                      </Badge>
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-slate-600">
                      {log.previous_qty} &rarr; {log.new_qty}
                    </td>
                    <td className="py-2.5 pr-4 capitalize text-slate-700">
                      {String(log.reason).replaceAll('_', ' ')}
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-slate-500">{log.note || '—'}</td>
                    <td className="py-2.5 text-xs text-slate-500">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(targetProduct)}
        onClose={submitting ? () => {} : () => setTargetProduct(null)}
        title={`Adjust Stock — ${targetProduct?.name ?? ''}`}
        description={`Current quantity on hand: ${targetProduct?.stock_qty ?? 0} units`}
        size="sm"
      >
        {formServerError ? (
          <Alert variant="error" className="mb-4">
            {formServerError}
          </Alert>
        ) : null}

        <form onSubmit={handleAdjustSubmit} noValidate className="space-y-4">
          <FormField
            id="delta"
            label="Adjustment delta"
            type="number"
            step="1"
            placeholder="e.g., 10 or -2"
            hint="Use a positive number to add stock or negative to subtract."
            value={delta}
            onChange={(event) => {
              setDelta(event.target.value);
              if (formErrors.delta) setFormErrors({});
            }}
            error={formErrors.delta}
            required
            disabled={submitting}
          />

          {previewQty !== null ? (
            <p
              className={`rounded-lg px-3 py-2 text-xs font-medium ${
                previewQty < 0
                  ? 'bg-red-50 text-red-700'
                  : 'bg-brand-50 text-brand-800'
              }`}
            >
              Resulting stock: {targetProduct?.stock_qty} → {previewQty} units
            </p>
          ) : null}

          <SelectField
            id="reason"
            label="Reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            disabled={submitting}
          >
            {STOCK_REASONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </SelectField>

          <TextareaField
            id="note"
            label="Note (optional)"
            rows={2}
            placeholder="Supplier invoice #, recount note, etc."
            value={note}
            onChange={(event) => setNote(event.target.value)}
            disabled={submitting}
          />

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => setTargetProduct(null)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Apply Adjustment'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
