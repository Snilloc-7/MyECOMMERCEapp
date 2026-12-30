import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { AuthContext } from '@/features/auth/authContextInstance';
import { routeConfig } from './router';

const unauthenticatedAuth = {
  session: null,
  user: null,
  profile: null,
  isAuthenticated: false,
  isAdmin: false,
  isConfigured: true,
  loading: false,
  authError: '',
  refreshProfile: vi.fn(),
  signOut: vi.fn(),
};

function renderAt(initialEntries = ['/'], authValue = unauthenticatedAuth) {
  const memoryRouter = createMemoryRouter(routeConfig, { initialEntries });
  return render(
    <AuthContext.Provider value={authValue}>
      <RouterProvider router={memoryRouter} />
    </AuthContext.Provider>,
  );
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

  it('redirects unauthenticated /checkout visitors to sign in', () => {
    renderAt(['/checkout']);
    expect(screen.getByRole('heading', { name: /sign in to snilloc store/i })).toBeInTheDocument();
  });

  it('renders the 404 page for unknown routes', () => {
    renderAt(['/does-not-exist']);
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });
});
