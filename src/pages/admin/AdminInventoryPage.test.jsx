import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as catalogService from '@/features/admin/catalogService';
import { AdminInventoryPage } from './AdminInventoryPage';

describe('AdminInventoryPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates against negative stock and submits valid adjustments', async () => {
    const user = userEvent.setup();
    vi.spyOn(catalogService, 'listProducts').mockResolvedValue([
      {
        id: 'p1',
        name: '65W GaN Charger',
        sku: 'SNL-AUD-002',
        stock_qty: 4,
        low_stock_threshold: 5,
      },
    ]);
    vi.spyOn(catalogService, 'listInventoryLogs').mockResolvedValue([]);
    const adjustSpy = vi.spyOn(catalogService, 'adjustProductStock').mockResolvedValue({});

    render(<AdminInventoryPage />);

    expect(await screen.findByText('65W GaN Charger')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /adjust stock/i }));
    await user.type(screen.getByLabelText(/adjustment delta/i), '-10');
    await user.click(screen.getByRole('button', { name: /apply adjustment/i }));

    expect(await screen.findByText(/cannot drop below 0/i)).toBeInTheDocument();
    expect(adjustSpy).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/adjustment delta/i));
    await user.type(screen.getByLabelText(/adjustment delta/i), '6');
    await user.click(screen.getByRole('button', { name: /apply adjustment/i }));

    expect(adjustSpy).toHaveBeenCalledWith({
      productId: 'p1',
      delta: 6,
      reason: 'restock',
      note: '',
    });
  });
});
