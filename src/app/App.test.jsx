import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routeConfig } from './router';

function renderAt(initialEntries = ['/']) {
  const memoryRouter = createMemoryRouter(routeConfig, { initialEntries });
  return render(<RouterProvider router={memoryRouter} />);
}

describe('App routing shell', () => {
  it('renders the home page with brand navigation', () => {
    renderAt(['/']);
    expect(screen.getByRole('link', { name: /snilloc store/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /thoughtfully curated products/i })).toBeInTheDocument();
  });

  it('navigates to the shop placeholder route', async () => {
    const user = userEvent.setup();
    renderAt(['/']);

    await user.click(screen.getByRole('link', { name: /^explore shop$/i }));
    expect(screen.getByRole('heading', { name: /product catalog/i })).toBeInTheDocument();
  });

  it('renders the 404 page for unknown routes', () => {
    renderAt(['/does-not-exist']);
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });
});
