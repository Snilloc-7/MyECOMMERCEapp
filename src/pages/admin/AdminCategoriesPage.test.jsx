import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as catalogService from '@/features/admin/catalogService';
import { AdminCategoriesPage } from './AdminCategoriesPage';

describe('AdminCategoriesPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders categories and creates a new category with auto-generated slug', async () => {
    const user = userEvent.setup();
    const listSpy = vi
      .spyOn(catalogService, 'listCategories')
      .mockResolvedValue([
        { id: 'c1', name: 'Audio & Tech', slug: 'audio-tech', description: '', sort_order: 1, is_active: true },
      ]);
    const createSpy = vi.spyOn(catalogService, 'createCategory').mockResolvedValue({ id: 'c2' });

    render(<AdminCategoriesPage />);

    expect(await screen.findByText('Audio & Tech')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add category/i }));
    await user.type(screen.getByLabelText(/category name/i), 'Home & Living');
    expect(screen.getByLabelText(/url slug/i)).toHaveValue('home-living');

    await user.click(screen.getByRole('button', { name: /create category/i }));

    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Home & Living',
        slug: 'home-living',
        isActive: true,
      }),
    );
    expect(listSpy).toHaveBeenCalledTimes(2);
  });
});
