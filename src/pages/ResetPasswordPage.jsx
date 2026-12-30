import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { AuthCard } from '@/features/auth/AuthCard';
import { updateUserPassword } from '@/features/auth/authService';
import { useAuth } from '@/features/auth/useAuth';
import { validateUpdatePasswordForm } from '@/features/auth/validation';

export function ResetPasswordPage() {
  const { isAuthenticated, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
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

    const validationErrors = validateUpdatePasswordForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await updateUserPassword(form.password);
      setSuccess(true);
      setTimeout(() => navigate('/account', { replace: true }), 1200);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Unable to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Set a new password"
      subtitle="Choose a strong password for your Snilloc Store account."
      footer={
        <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">
          Back to sign in
        </Link>
      }
    >
      {!isAuthenticated && isConfigured ? (
        <Alert variant="info" className="mb-4">
          Open this page using the password reset link sent to your email address.
        </Alert>
      ) : null}

      {serverError ? (
        <Alert variant="error" className="mb-4">
          {serverError}
        </Alert>
      ) : null}

      {success ? (
        <Alert variant="success" title="Password updated" className="mb-4">
          Your password has been updated. Redirecting to your account...
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          required
          disabled={submitting || !isAuthenticated}
        />

        <FormField
          id="confirmPassword"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          required
          disabled={submitting || !isAuthenticated}
        />

        <Button
          type="submit"
          disabled={submitting || !isAuthenticated}
          className="w-full"
          size="lg"
        >
          {submitting ? 'Updating...' : 'Update Password'}
        </Button>
      </form>
    </AuthCard>
  );
}
