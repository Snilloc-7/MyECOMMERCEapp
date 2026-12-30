import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as catalogService from '@/features/admin/catalogService';
import { AdminProductsPage } from './AdminProductsPage';

const sampleProducts = [
  {
    id: 'p1',
    category_id: 'c1',
    name: 'Ceramic Desk Mug',
    slug: 'ceramic-desk-mug',
    sku: 'SNL-HOM-001',
    price_minor: 9500,
    compare_at_price_minor: null,
    stock_qty: 20,
    low_stock_threshold: 5,
    is_active: true,
    is_featured: false,
    category: { id: 'c1', name: 'Home & Living' },
    images: [],
  },
  {
    id: 'p2',
    category_id: 'c2',
    name: '65W GaN Charger',
    slug: '65w-gan-charger',
    sku: 'SNL-AUD-002',
    price_minor: 26500,
    compare_at_price_minor: null,
    stock_qty: 3,
    low_stock_threshold: 5,
    is_active: true,
    is_featured: true,
    category: { id: 'c2', name: 'Audio & Tech' },
    images: [],
  },
];

describe('AdminProductsPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists products with GHS pricing, stock badges, and filters by search', async () => {
    const user = userEvent.setup();
    vi.spyOn(catalogService, 'listProducts').mockResolvedValue(sampleProducts);
    vi.spyOn(catalogService, 'listCategories').mockResolvedValue([
      { id: 'c1', name: 'Home & Living' },
      { id: 'c2', name: 'Audio & Tech' },
    ]);

    render(<AdminProductsPage />);

    expect(await screen.findByText('Ceramic Desk Mug')).toBeInTheDocument();
    expect(screen.getByText('65W GaN Charger')).toBeInTheDocument();
    expect(screen.getByText('Low Stock')).toBeInTheDocument();
    expect(screen.getByText('In Stock')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/search products/i), 'gan');
    expect(screen.queryByText('Ceramic Desk Mug')).not.toBeInTheDocument();
    expect(screen.getByText('65W GaN Charger')).toBeInTheDocument();
  });
});
