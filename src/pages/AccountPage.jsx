import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, ShieldCheck } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { FormField } from '@/components/ui/FormField';
import { updateUserProfile } from '@/features/auth/authService';
import { useAuth } from '@/features/auth/useAuth';
import { validateProfileForm } from '@/features/auth/validation';

export function AccountPage() {
  const { user, profile, isAdmin, authError, refreshProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const [draft, setDraft] = useState({});
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ variant: '', message: '' });
  const [saving, setSaving] = useState(false);

  const form = {
    fullName: draft.fullName ?? profile?.full_name ?? '',
    phone: draft.phone ?? profile?.phone ?? '',
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ variant: '', message: '' });

    const validationErrors = validateProfileForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile(user.id, form);
      await refreshProfile();
      setDraft({});
      setStatus({ variant: 'success', message: 'Your profile has been updated.' });
    } catch (error) {
      setStatus({
        variant: 'error',
        message: error instanceof Error ? error.message : 'Unable to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <section className="py-10 sm:py-16">
      <Container>
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                My Account
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Manage your personal details and view quick links to your store activity.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold capitalize text-brand-800">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {profile?.role ?? 'customer'}
              </span>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </Button>
            </div>
          </div>

          {authError ? (
            <Alert variant="warning" title="Profile notice">
              {authError}
            </Alert>
          ) : null}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-lg font-semibold text-slate-900">Profile Details</h2>
            <p className="mt-1 text-sm text-slate-600">
              Email address is managed through your account credentials.
            </p>

            {status.message ? (
              <Alert variant={status.variant} className="mt-4">
                {status.message}
              </Alert>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <FormField
                id="email"
                label="Email address"
                type="email"
                value={profile?.email ?? user?.email ?? ''}
                onChange={() => {}}
                disabled
              />

              <FormField
                id="fullName"
                label="Full name"
                value={form.fullName}
                onChange={handleChange}
                error={errors.fullName}
                required
                disabled={saving}
              />

              <FormField
                id="phone"
                label="Phone number"
                type="tel"
                placeholder="+233 24 000 0000"
                value={form.phone}
                onChange={handleChange}
                error={errors.phone}
                hint="Used for delivery coordination."
                disabled={saving}
              />

              <div className="pt-2">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving changes...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to="/orders"
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-brand-300"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Package className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Order History</h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Track orders and view receipts (Phase 7).
                </p>
              </div>
            </Link>

            {isAdmin ? (
              <Link
                to="/admin"
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-brand-300"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Admin Dashboard</h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Manage catalog, inventory, orders, and sales.
                  </p>
                </div>
              </Link>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
