import { useCallback, useEffect, useState } from 'react';
import { FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormField } from '@/components/ui/FormField';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { TextareaField } from '@/components/ui/TextareaField';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '@/features/admin/catalogService';
import { slugify, validateCategoryForm } from '@/features/admin/catalogUtils';
import { ConfirmDeleteModal } from '@/features/admin/components/ConfirmDeleteModal';

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  sortOrder: '0',
  isActive: true,
};

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listCategories();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    listCategories()
      .then((data) => {
        if (cancelled) return;
        setCategories(data);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load categories.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setFormErrors({});
    setFormServerError('');
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      sortOrder: String(category.sort_order ?? 0),
      isActive: Boolean(category.is_active),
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

    const validationErrors = validateCategoryForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing.id, form);
      } else {
        await createCategory(form);
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      setFormServerError(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteCategory(deletingTarget.id);
      setDeletingTarget(null);
      await loadCategories();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete category.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Categories</h1>
          <p className="mt-1 text-sm text-slate-600">
            Organize Snilloc Store products into browsable categories.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      {error ? (
        <Alert variant="error" title="Error loading categories">
          {error}
        </Alert>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-14">
          <Spinner label="Loading categories..." />
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No categories yet"
          description="Create your first category to start organizing products."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Category
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Slug</th>
                  <th className="px-5 py-3">Sort</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{category.name}</p>
                      {category.description ? (
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                          {category.description}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {category.slug}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{category.sort_order}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={category.is_active ? 'success' : 'neutral'}>
                        {category.is_active ? 'Active' : 'Hidden'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          aria-label={`Edit ${category.name}`}
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError('');
                            setDeletingTarget(category);
                          }}
                          aria-label={`Delete ${category.name}`}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={saving ? () => {} : () => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
        description="Categories help customers filter and browse the storefront."
      >
        {formServerError ? (
          <Alert variant="error" className="mb-4">
            {formServerError}
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="name"
            label="Category name"
            placeholder="Audio & Tech"
            value={form.name}
            onChange={handleFieldChange}
            error={formErrors.name}
            required
            disabled={saving}
          />

          <FormField
            id="slug"
            label="URL slug"
            placeholder="audio-tech"
            hint="Used in storefront filter URLs."
            value={form.slug}
            onChange={handleFieldChange}
            error={formErrors.slug}
            required
            disabled={saving}
          />

          <TextareaField
            id="description"
            label="Description"
            placeholder="Short summary for this category..."
            value={form.description}
            onChange={handleFieldChange}
            disabled={saving}
          />

          <FormField
            id="sortOrder"
            label="Sort order"
            type="number"
            min="0"
            step="1"
            value={form.sortOrder}
            onChange={handleFieldChange}
            error={formErrors.sortOrder}
            disabled={saving}
          />

          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleFieldChange}
              disabled={saving}
              className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-600"
            />
            Visible on storefront
          </label>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Category"
        message={`Delete "${deletingTarget?.name ?? ''}"? Products assigned to it will remain in the catalog without a category.`}
        loading={deleting}
        error={deleteError}
      />
    </div>
  );
}
