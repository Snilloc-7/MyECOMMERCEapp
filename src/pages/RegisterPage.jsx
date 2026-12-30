import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { AuthCard } from '@/features/auth/AuthCard';
import { signUpWithEmail } from '@/features/auth/authService';
import { useAuth } from '@/features/auth/useAuth';
import { validateRegisterForm } from '@/features/auth/validation';

export function RegisterPage() {
  const { isConfigured } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const validationErrors = validateRegisterForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const data = await signUpWithEmail(form);
      if (data.session) {
        navigate('/account', { replace: true });
      } else {
        setSuccessMessage(
          'Account created! Please check your email inbox and click the confirmation link before signing in.',
        );
        setForm({ fullName: '', email: '', password: '', confirmPassword: '' });
      }
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join Snilloc Store for fast checkout and live order tracking."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">
            Sign in
          </Link>
        </>
      }
    >
      {!isConfigured ? (
        <Alert variant="warning" title="Supabase not configured" className="mb-4">
          Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your{' '}
          <code>.env</code> file to enable registration.
        </Alert>
      ) : null}

      {serverError ? (
        <Alert variant="error" className="mb-4">
          {serverError}
        </Alert>
      ) : null}

      {successMessage ? (
        <Alert variant="success" title="Check your email" className="mb-4">
          {successMessage}
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="fullName"
          label="Full name"
          autoComplete="name"
          placeholder="Kwame Mensah"
          value={form.fullName}
          onChange={handleChange}
          error={errors.fullName}
          required
          disabled={submitting}
        />

        <FormField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
          disabled={submitting}
        />

        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          hint="Use at least 8 characters."
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          required
          disabled={submitting}
        />

        <FormField
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          required
          disabled={submitting}
        />

        <Button type="submit" disabled={submitting || !isConfigured} className="w-full" size="lg">
          {submitting ? 'Creating account...' : 'Create Account'}
        </Button>
      </form>
    </AuthCard>
  );
}
