import { toMinorUnits } from '@/lib/formatters';
import { requireSupabase } from '@/lib/supabaseClient';
import { buildStoragePath, normalizeSku, validateImageFile } from './catalogUtils';

const PRODUCT_IMAGES_BUCKET = 'product-images';

function normalizeDbError(error) {
  const message = error instanceof Error ? error.message : String(error ?? '');

  if (/duplicate key value.*slug/i.test(message)) {
    return 'A record with this slug already exists. Choose a unique slug.';
  }
  if (/duplicate key value.*sku/i.test(message)) {
    return 'A product with this SKU already exists. Choose a unique SKU.';
  }
  if (/row-level security/i.test(message)) {
    return 'Permission denied. Make sure you are signed in as an administrator.';
  }

  return message || 'Unexpected database error.';
}

/* ---------- Categories ---------- */

export async function listCategories() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('categories')
    .select('id, name, slug, description, sort_order, is_active, created_at, updated_at')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw new Error(normalizeDbError(error));
  return data ?? [];
}

export async function createCategory(payload) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('categories')
    .insert({
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      description: (payload.description ?? '').trim(),
      sort_order: Number(payload.sortOrder || 0),
      is_active: Boolean(payload.isActive),
    })
    .select()
    .single();

  if (error) throw new Error(normalizeDbError(error));
  return data;
}

export async function updateCategory(id, payload) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('categories')
    .update({
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      description: (payload.description ?? '').trim(),
      sort_order: Number(payload.sortOrder || 0),
      is_active: Boolean(payload.isActive),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(normalizeDbError(error));
  return data;
}

export async function deleteCategory(id) {
  const client = requireSupabase();
  const { error } = await client.from('categories').delete().eq('id', id);
  if (error) throw new Error(normalizeDbError(error));
}

/* ---------- Products ---------- */

const PRODUCT_SELECT = `
  id,
  category_id,
  name,
  slug,
  sku,
  description,
  price_minor,
  compare_at_price_minor,
  stock_qty,
  low_stock_threshold,
  is_active,
  is_featured,
  created_at,
  updated_at,
  category:categories (id, name, slug),
  images:product_images (id, storage_path, public_url, alt_text, sort_order, is_primary)
`;

function sortProductImages(product) {
  if (!product) return product;
  const sorted = [...(product.images ?? [])].sort((a, b) => {
    if (Boolean(a.is_primary) !== Boolean(b.is_primary)) {
      return a.is_primary ? -1 : 1;
    }
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });
  return { ...product, images: sorted };
}

export async function listProducts() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select(PRODUCT_SELECT)
    .order('created_at', { ascending: false });

  if (error) throw new Error(normalizeDbError(error));
  return (data ?? []).map(sortProductImages);
}

export async function createProduct(payload) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .insert({
      category_id: payload.categoryId || null,
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      sku: normalizeSku(payload.sku),
      description: (payload.description ?? '').trim(),
      price_minor: toMinorUnits(payload.priceMajor),
      compare_at_price_minor:
        payload.compareAtPriceMajor !== '' &&
        payload.compareAtPriceMajor !== null &&
        payload.compareAtPriceMajor !== undefined
          ? toMinorUnits(payload.compareAtPriceMajor)
          : null,
      stock_qty: Number(payload.stockQty),
      low_stock_threshold: Number(payload.lowStockThreshold),
      is_active: Boolean(payload.isActive),
      is_featured: Boolean(payload.isFeatured),
    })
    .select(PRODUCT_SELECT)
    .single();

  if (error) throw new Error(normalizeDbError(error));
  return sortProductImages(data);
}

export async function updateProduct(id, payload) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .update({
      category_id: payload.categoryId || null,
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      sku: normalizeSku(payload.sku),
      description: (payload.description ?? '').trim(),
      price_minor: toMinorUnits(payload.priceMajor),
      compare_at_price_minor:
        payload.compareAtPriceMajor !== '' &&
        payload.compareAtPriceMajor !== null &&
        payload.compareAtPriceMajor !== undefined
          ? toMinorUnits(payload.compareAtPriceMajor)
          : null,
      stock_qty: Number(payload.stockQty),
      low_stock_threshold: Number(payload.lowStockThreshold),
      is_active: Boolean(payload.isActive),
      is_featured: Boolean(payload.isFeatured),
    })
    .eq('id', id)
    .select(PRODUCT_SELECT)
    .single();

  if (error) throw new Error(normalizeDbError(error));
  return sortProductImages(data);
}

export async function toggleProductActive(id, isActive) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .update({ is_active: Boolean(isActive) })
    .eq('id', id)
    .select('id, is_active')
    .single();

  if (error) throw new Error(normalizeDbError(error));
  return data;
}

export async function deleteProduct(product) {
  const client = requireSupabase();

  // Remove associated image files from Storage first (best-effort)
  const paths = (product.images ?? []).map((img) => img.storage_path).filter(Boolean);
  if (paths.length > 0) {
    await client.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);
  }

  const { error } = await client.from('products').delete().eq('id', product.id);
  if (error) throw new Error(normalizeDbError(error));
}

/* ---------- Product Images (Supabase Storage) ---------- */

export async function uploadProductImage(productId, file, { altText = '', isPrimary = false } = {}) {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  const client = requireSupabase();
  const storagePath = buildStoragePath(productId, file.name);

  const { error: uploadError } = await client.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw new Error(normalizeDbError(uploadError));

  const {
    data: { publicUrl },
  } = client.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(storagePath);

  if (isPrimary) {
    await client
      .from('product_images')
      .update({ is_primary: false })
      .eq('product_id', productId);
  }

  const { data, error } = await client
    .from('product_images')
    .insert({
      product_id: productId,
      storage_path: storagePath,
      public_url: publicUrl,
      alt_text: altText.trim(),
      is_primary: isPrimary,
    })
    .select()
    .single();

  if (error) {
    // Roll back uploaded file so Storage stays clean
    await client.storage.from(PRODUCT_IMAGES_BUCKET).remove([storagePath]);
    throw new Error(normalizeDbError(error));
  }

  return data;
}

export async function setPrimaryProductImage(productId, imageId) {
  const client = requireSupabase();

  const { error: resetError } = await client
    .from('product_images')
    .update({ is_primary: false })
    .eq('product_id', productId);
  if (resetError) throw new Error(normalizeDbError(resetError));

  const { data, error } = await client
    .from('product_images')
    .update({ is_primary: true })
    .eq('id', imageId)
    .select()
    .single();

  if (error) throw new Error(normalizeDbError(error));
  return data;
}

export async function deleteProductImage(image) {
  const client = requireSupabase();

  if (image.storage_path) {
    await client.storage.from(PRODUCT_IMAGES_BUCKET).remove([image.storage_path]);
  }

  const { error } = await client.from('product_images').delete().eq('id', image.id);
  if (error) throw new Error(normalizeDbError(error));
}

/* ---------- Inventory & Audit Logs ---------- */

export async function adjustProductStock({ productId, delta, reason, note = '' }) {
  const client = requireSupabase();
  const { data, error } = await client.rpc('adjust_product_stock', {
    p_product_id: productId,
    p_delta: Number(delta),
    p_reason: reason,
    p_note: note.trim(),
  });

  if (error) throw new Error(normalizeDbError(error));
  return data;
}

export async function listInventoryLogs(limit = 30) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('inventory_logs')
    .select(`
      id,
      delta,
      previous_qty,
      new_qty,
      reason,
      note,
      created_at,
      product:products (id, name, sku),
      actor:profiles (id, full_name, email)
    `)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(normalizeDbError(error));
  return data ?? [];
}
