import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '@/features/auth/authContextInstance';
import * as authService from '@/features/auth/authService';
import { LoginPage } from './LoginPage';

function renderLogin(authOverrides = {}) {
  const authValue = {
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
    ...authOverrides,
  };

  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/account" element={<h1>Account Dashboard</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('LoginPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it('signs in and navigates to /account on success', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'signInWithEmail').mockResolvedValue({ session: {} });

    renderLogin();

    await user.type(screen.getByLabelText(/email address/i), 'kwame@example.com');
    await user.type(screen.getByLabelText(/password/i), 'strongpass');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(spy).toHaveBeenCalledWith({ email: 'kwame@example.com', password: 'strongpass' });
    expect(await screen.findByRole('heading', { name: /account dashboard/i })).toBeInTheDocument();
  });

  it('displays normalized error when sign in fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(authService, 'signInWithEmail').mockRejectedValue(
      new Error('Incorrect email or password. Please try again.'),
    );

    renderLogin();

    await user.type(screen.getByLabelText(/email address/i), 'kwame@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/incorrect email or password/i);
  });
});
