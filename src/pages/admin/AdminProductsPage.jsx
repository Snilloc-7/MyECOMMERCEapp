import { useCallback, useEffect, useMemo, useState } from 'react';
import { ImageOff, Package, Pencil, Plus, Search, Trash2 } from 'lucide-react';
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
  createProduct,
  deleteProduct,
  listCategories,
  listProducts,
  toggleProductActive,
  updateProduct,
} from '@/features/admin/catalogService';
import { getStockStatus, slugify, validateProductForm } from '@/features/admin/catalogUtils';
import { ConfirmDeleteModal } from '@/features/admin/components/ConfirmDeleteModal';
import { ProductImageManager } from '@/features/admin/components/ProductImageManager';
import { formatMoney } from '@/lib/formatters';

const EMPTY_FORM = {
  categoryId: '',
  name: '',
  slug: '',
  sku: '',
  description: '',
  priceMajor: '',
  compareAtPriceMajor: '',
  stockQty: '0',
  lowStockThreshold: '5',
  isActive: true,
  isFeatured: false,
};

function minorToInput(minor) {
  if (minor === null || minor === undefined) return '';
  return (minor / 100).toFixed(2);
}

export function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formServerError, setFormServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deletingTarget, setDeletingTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [productsData, categoriesData] = await Promise.all([listProducts(), listCategories()]);
      setProducts(productsData);
      setCategories(categoriesData);
      return productsData;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load products.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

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
        setError(err instanceof Error ? err.message : 'Unable to load products.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);
      const matchesCategory =
        categoryFilter === 'all' || product.category_id === categoryFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && product.is_active) ||
        (statusFilter === 'hidden' && !product.is_active);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, searchTerm, categoryFilter, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setFormErrors({});
    setFormServerError('');
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      categoryId: product.category_id ?? '',
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      description: product.description ?? '',
      priceMajor: minorToInput(product.price_minor),
      compareAtPriceMajor: minorToInput(product.compare_at_price_minor),
      stockQty: String(product.stock_qty ?? 0),
      lowStockThreshold: String(product.low_stock_threshold ?? 5),
      isActive: Boolean(product.is_active),
      isFeatured: Boolean(product.is_featured),
    });
    setSlugTouched(true);
    setFormErrors({});
    setFormServerError('');
    setModalOpen(true);
  };

  const handleFieldChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => {
      const nextValue = type === 'checkbox' ? checked : value;
      const updated = { ...prev, [name]: nextValue };
      if (name === 'name' && !slugTouched) {
        updated.slug = slugify(value);
      }
      return updated;
    });
    if (name === 'slug') setSlugTouched(true);
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormServerError('');

    const validationErrors = validateProductForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await updateProduct(editing.id, form);
        setModalOpen(false);
        await loadData();
      } else {
        const created = await createProduct(form);
        await loadData();
        // Keep modal open on the newly created product so the owner can upload images right away
        setEditing(created);
        setSlugTouched(true);
      }
    } catch (err) {
      setFormServerError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleRefreshEditingImages = async () => {
    const latest = await loadData();
    if (editing) {
      const updatedProduct = latest.find((item) => item.id === editing.id);
      if (updatedProduct) setEditing(updatedProduct);
    }
  };

  const handleToggleActive = async (product) => {
    setError('');
    try {
      await toggleProductActive(product.id, !product.is_active);
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, is_active: !product.is_active } : item,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update product status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteProduct(deletingTarget);
      setDeletingTarget(null);
      await loadData();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage standalone products, GHS pricing, visibility, and photos.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Product
        </Button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by name or SKU..."
            aria-label="Search products"
            className="block w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          aria-label="Filter by category"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter by status"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
        >
          <option value="all">All statuses</option>
          <option value="active">Active only</option>
          <option value="hidden">Hidden only</option>
        </select>
      </div>

      {error ? (
        <Alert variant="error" title="Error">
          {error}
        </Alert>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-14">
          <Spinner label="Loading products..." />
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title={products.length === 0 ? 'No products yet' : 'No matching products'}
          description={
            products.length === 0
              ? 'Add your first product to populate the Snilloc Store catalog.'
              : 'Try adjusting your search or filter selections.'
          }
          action={
            products.length === 0 ? (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Product
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => {
                  const thumb = product.images?.[0];
                  const stockStatus = getStockStatus(product.stock_qty, product.low_stock_threshold);

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {thumb ? (
                            <img
                              src={thumb.public_url}
                              alt={thumb.alt_text || product.name}
                              className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                          ) : (
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                              <ImageOff className="h-4 w-4" aria-hidden="true" />
                            </span>
                          )}
                          <div>
                            <p className="font-semibold text-slate-900">{product.name}</p>
                            <p className="font-mono text-xs text-slate-500">{product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {product.category?.name ?? 'Uncategorized'}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {formatMoney(product.price_minor)}
                        </p>
                        {product.compare_at_price_minor ? (
                          <p className="text-xs text-slate-400 line-through">
                            {formatMoney(product.compare_at_price_minor)}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-800">{product.stock_qty}</span>
                          <Badge variant={stockStatus.badgeVariant}>{stockStatus.label}</Badge>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(product)}
                          className="cursor-pointer"
                          title="Click to toggle visibility"
                        >
                          <Badge variant={product.is_active ? 'brand' : 'neutral'}>
                            {product.is_active ? 'Active' : 'Hidden'}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(product)}
                            aria-label={`Edit ${product.name}`}
                            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setDeletingTarget(product);
                            }}
                            aria-label={`Delete ${product.name}`}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={saving ? () => {} : () => setModalOpen(false)}
        title={editing ? `Edit Product — ${editing.name}` : 'Add Product'}
        description="Prices are entered in Ghana Cedis (GHS) and stored securely as integer pesewas."
        size="lg"
      >
        {formServerError ? (
          <Alert variant="error" className="mb-4">
            {formServerError}
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="name"
              label="Product name"
              placeholder="Wireless Headphones"
              value={form.name}
              onChange={handleFieldChange}
              error={formErrors.name}
              required
              disabled={saving}
            />

            <FormField
              id="sku"
              label="SKU"
              placeholder="SNL-AUD-001"
              hint="Unique inventory code."
              value={form.sku}
              onChange={handleFieldChange}
              error={formErrors.sku}
              required
              disabled={saving}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="slug"
              label="URL slug"
              placeholder="wireless-headphones"
              value={form.slug}
              onChange={handleFieldChange}
              error={formErrors.slug}
              required
              disabled={saving}
            />

            <SelectField
              id="categoryId"
              label="Category"
              value={form.categoryId}
              onChange={handleFieldChange}
              disabled={saving}
            >
              <option value="">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </SelectField>
          </div>

          <TextareaField
            id="description"
            label="Description"
            placeholder="Describe key features, materials, and what is included..."
            value={form.description}
            onChange={handleFieldChange}
            disabled={saving}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormField
              id="priceMajor"
              label="Price (GHS)"
              type="number"
              min="0"
              step="0.01"
              placeholder="150.00"
              value={form.priceMajor}
              onChange={handleFieldChange}
              error={formErrors.priceMajor}
              required
              disabled={saving}
            />

            <FormField
              id="compareAtPriceMajor"
              label="Compare-at (GHS)"
              type="number"
              min="0"
              step="0.01"
              placeholder="199.00"
              value={form.compareAtPriceMajor}
              onChange={handleFieldChange}
              error={formErrors.compareAtPriceMajor}
              disabled={saving}
            />

            <FormField
              id="stockQty"
              label="Stock qty"
              type="number"
              min="0"
              step="1"
              value={form.stockQty}
              onChange={handleFieldChange}
              error={formErrors.stockQty}
              required
              disabled={saving}
            />

            <FormField
              id="lowStockThreshold"
              label="Low-stock alert"
              type="number"
              min="0"
              step="1"
              value={form.lowStockThreshold}
              onChange={handleFieldChange}
              error={formErrors.lowStockThreshold}
              required
              disabled={saving}
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleFieldChange}
                disabled={saving}
                className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-600"
              />
              Active on storefront
            </label>

            <label className="flex items-center gap-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                name="isFeatured"
                checked={form.isFeatured}
                onChange={handleFieldChange}
                disabled={saving}
                className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-600"
              />
              Featured product
            </label>
          </div>

          {editing ? (
            <ProductImageManager product={editing} onImagesChange={handleRefreshEditingImages} />
          ) : (
            <Alert variant="info">
              Save the product first to unlock image uploads directly inside this dialog.
            </Alert>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              {editing ? 'Close' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create & Add Images'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Product"
        message={`Delete "${deletingTarget?.name ?? ''}" and all uploaded images? This cannot be undone.`}
        loading={deleting}
        error={deleteError}
      />
    </div>
  );
}
