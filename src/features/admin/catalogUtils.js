export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB (matches Supabase Storage bucket limit)

export const STOCK_REASONS = [
  { value: 'restock', label: 'Restock / Purchase Order' },
  { value: 'manual_adjustment', label: 'Manual Adjustment' },
  { value: 'damaged', label: 'Damaged / Lost' },
  { value: 'correction', label: 'Stock Count Correction' },
  { value: 'return', label: 'Customer Return' },
];

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(value) {
  return String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeSku(value) {
  return String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '-');
}

export function getStockStatus(stockQty, lowStockThreshold = 5) {
  const qty = Number(stockQty ?? 0);
  const threshold = Number(lowStockThreshold ?? 5);

  if (qty <= 0) {
    return { key: 'out_of_stock', label: 'Out of Stock', badgeVariant: 'danger' };
  }
  if (qty <= threshold) {
    return { key: 'low_stock', label: 'Low Stock', badgeVariant: 'warning' };
  }
  return { key: 'in_stock', label: 'In Stock', badgeVariant: 'success' };
}

export function validateCategoryForm({ name, slug, sortOrder }) {
  const errors = {};
  const trimmedName = String(name ?? '').trim();
  const trimmedSlug = String(slug ?? '').trim();

  if (trimmedName.length < 2) {
    errors.name = 'Category name must be at least 2 characters.';
  }

  if (!trimmedSlug) {
    errors.slug = 'Slug is required.';
  } else if (!SLUG_REGEX.test(trimmedSlug)) {
    errors.slug = 'Use lowercase letters, numbers, and hyphens only (e.g., audio-tech).';
  }

  if (sortOrder !== '' && sortOrder !== undefined && sortOrder !== null) {
    const parsed = Number(sortOrder);
    if (!Number.isInteger(parsed) || parsed < 0) {
      errors.sortOrder = 'Sort order must be a whole number (0 or higher).';
    }
  }

  return errors;
}

export function validateProductForm({
  name,
  slug,
  sku,
  priceMajor,
  compareAtPriceMajor,
  stockQty,
  lowStockThreshold,
}) {
  const errors = {};

  if (String(name ?? '').trim().length < 2) {
    errors.name = 'Product name must be at least 2 characters.';
  }

  const trimmedSlug = String(slug ?? '').trim();
  if (!trimmedSlug) {
    errors.slug = 'Slug is required.';
  } else if (!SLUG_REGEX.test(trimmedSlug)) {
    errors.slug = 'Use lowercase letters, numbers, and hyphens only.';
  }

  if (String(sku ?? '').trim().length < 2) {
    errors.sku = 'SKU must be at least 2 characters.';
  }

  const parsedPrice = Number(priceMajor);
  if (priceMajor === '' || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
    errors.priceMajor = 'Enter a valid price (0 or higher).';
  }

  if (compareAtPriceMajor !== '' && compareAtPriceMajor !== null && compareAtPriceMajor !== undefined) {
    const parsedCompare = Number(compareAtPriceMajor);
    if (!Number.isFinite(parsedCompare) || parsedCompare < 0) {
      errors.compareAtPriceMajor = 'Enter a valid compare-at price.';
    } else if (Number.isFinite(parsedPrice) && parsedCompare > 0 && parsedCompare < parsedPrice) {
      errors.compareAtPriceMajor = 'Compare-at price should be greater than or equal to the selling price.';
    }
  }

  const parsedStock = Number(stockQty);
  if (stockQty === '' || !Number.isInteger(parsedStock) || parsedStock < 0) {
    errors.stockQty = 'Stock quantity must be a whole number (0 or higher).';
  }

  const parsedThreshold = Number(lowStockThreshold);
  if (
    lowStockThreshold === '' ||
    !Number.isInteger(parsedThreshold) ||
    parsedThreshold < 0
  ) {
    errors.lowStockThreshold = 'Low-stock threshold must be a whole number (0 or higher).';
  }

  return errors;
}

export function validateStockAdjustment({ currentQty, delta }) {
  const errors = {};
  const parsedDelta = Number(delta);

  if (delta === '' || delta === null || delta === undefined || !Number.isInteger(parsedDelta)) {
    errors.delta = 'Enter a whole number (e.g., 10 to add or -2 to subtract).';
  } else if (parsedDelta === 0) {
    errors.delta = 'Adjustment cannot be zero.';
  } else if (Number(currentQty ?? 0) + parsedDelta < 0) {
    errors.delta = `Stock cannot drop below 0 (current stock: ${currentQty}).`;
  }

  return errors;
}

export function validateImageFile(file) {
  if (!file) return 'Please choose an image file.';
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPEG, PNG, and WebP images are supported.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image must be 5 MB or smaller.';
  }
  return '';
}

export function buildStoragePath(productId, fileName, uniqueId = Date.now()) {
  const cleanName = String(fileName ?? 'image.jpg')
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '-')
    .replace(/-+/g, '-');
  return `products/${productId}/${uniqueId}-${cleanName}`;
}
