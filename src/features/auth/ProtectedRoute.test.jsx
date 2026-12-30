import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AdminRoute } from './AdminRoute';
import { AuthContext } from './authContextInstance';
import { ProtectedRoute } from './ProtectedRoute';

function renderWithAuth(authValue, initialEntry, element, path = '/protected') {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/login" element={<h1>Login Screen</h1>} />
          <Route path={path} element={element} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

const baseAuth = {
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

describe('ProtectedRoute', () => {
  it('shows loading state while checking session', () => {
    renderWithAuth(
      { ...baseAuth, loading: true },
      '/protected',
      <ProtectedRoute>
        <h1>Private Checkout</h1>
      </ProtectedRoute>,
    );

    expect(screen.getByRole('status')).toHaveTextContent(/checking your session/i);
  });

  it('redirects unauthenticated users to /login', () => {
    renderWithAuth(
      baseAuth,
      '/protected',
      <ProtectedRoute>
        <h1>Private Checkout</h1>
      </ProtectedRoute>,
    );

    expect(screen.getByRole('heading', { name: /login screen/i })).toBeInTheDocument();
  });

  it('renders protected content for authenticated users', () => {
    renderWithAuth(
      { ...baseAuth, isAuthenticated: true, user: { id: 'u1', email: 'a@b.com' } },
      '/protected',
      <ProtectedRoute>
        <h1>Private Checkout</h1>
      </ProtectedRoute>,
    );

    expect(screen.getByRole('heading', { name: /private checkout/i })).toBeInTheDocument();
  });
});

describe('AdminRoute', () => {
  it('blocks authenticated non-admin customers with Access Denied', () => {
    renderWithAuth(
      {
        ...baseAuth,
        isAuthenticated: true,
        isAdmin: false,
        user: { id: 'u1', email: 'customer@b.com' },
        profile: { role: 'customer' },
      },
      '/admin',
      <AdminRoute>
        <h1>Admin Secret Panel</h1>
      </AdminRoute>,
      '/admin',
    );

    expect(screen.getByRole('heading', { name: /access denied/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /admin secret panel/i })).not.toBeInTheDocument();
  });

  it('allows administrators to access admin content', () => {
    renderWithAuth(
      {
        ...baseAuth,
        isAuthenticated: true,
        isAdmin: true,
        user: { id: 'a1', email: 'admin@b.com' },
        profile: { role: 'admin' },
      },
      '/admin',
      <AdminRoute>
        <h1>Admin Secret Panel</h1>
      </AdminRoute>,
      '/admin',
    );

    expect(screen.getByRole('heading', { name: /admin secret panel/i })).toBeInTheDocument();
  });
});
