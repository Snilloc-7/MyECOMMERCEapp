import {
  buildStoragePath,
  getStockStatus,
  normalizeSku,
  slugify,
  validateCategoryForm,
  validateImageFile,
  validateProductForm,
  validateStockAdjustment,
} from './catalogUtils';

describe('catalogUtils', () => {
  it('slugifies names safely', () => {
    expect(slugify('Audio & Tech!!')).toBe('audio-tech');
    expect(slugify('  Wireless  Headphones  ')).toBe('wireless-headphones');
  });

  it('normalizes SKUs to uppercase hyphenated format', () => {
    expect(normalizeSku('  snl aud 001 ')).toBe('SNL-AUD-001');
  });

  it('classifies stock status accurately', () => {
    expect(getStockStatus(0, 5).key).toBe('out_of_stock');
    expect(getStockStatus(5, 5).key).toBe('low_stock');
    expect(getStockStatus(12, 5).key).toBe('in_stock');
  });

  it('validates category form inputs', () => {
    expect(validateCategoryForm({ name: 'A', slug: 'Bad Slug!', sortOrder: '-1' })).toEqual({
      name: expect.any(String),
      slug: expect.any(String),
      sortOrder: expect.any(String),
    });

    expect(
      validateCategoryForm({ name: 'Audio & Tech', slug: 'audio-tech', sortOrder: '1' }),
    ).toEqual({});
  });

  it('validates product form including compare-at price and integers', () => {
    const errors = validateProductForm({
      name: 'Mug',
      slug: 'ceramic-mug',
      sku: 'MUG-01',
      priceMajor: '100',
      compareAtPriceMajor: '80',
      stockQty: '2.5',
      lowStockThreshold: '-1',
    });

    expect(errors.compareAtPriceMajor).toMatch(/greater than or equal/i);
    expect(errors.stockQty).toMatch(/whole number/i);
    expect(errors.lowStockThreshold).toMatch(/whole number/i);

    expect(
      validateProductForm({
        name: 'Ceramic Mug',
        slug: 'ceramic-mug',
        sku: 'MUG-01',
        priceMajor: '95.00',
        compareAtPriceMajor: '120.00',
        stockQty: '10',
        lowStockThreshold: '3',
      }),
    ).toEqual({});
  });

  it('validates stock adjustment preventing zero or negative inventory', () => {
    expect(validateStockAdjustment({ currentQty: 5, delta: '0' }).delta).toMatch(/zero/i);
    expect(validateStockAdjustment({ currentQty: 5, delta: '-6' }).delta).toMatch(/below 0/i);
    expect(validateStockAdjustment({ currentQty: 5, delta: '-5' })).toEqual({});
    expect(validateStockAdjustment({ currentQty: 5, delta: '10' })).toEqual({});
  });

  it('validates image file type and size', () => {
    expect(validateImageFile({ type: 'application/pdf', size: 1000 })).toMatch(/jpeg, png, and webp/i);
    expect(validateImageFile({ type: 'image/png', size: 6 * 1024 * 1024 })).toMatch(/5 mb/i);
    expect(validateImageFile({ type: 'image/webp', size: 200_000 })).toBe('');
  });

  it('builds safe storage paths under products/<id>/', () => {
    expect(buildStoragePath('prod-1', 'My Photo (1).PNG', 12345)).toBe(
      'products/prod-1/12345-my-photo-1-.png',
    );
  });
});
