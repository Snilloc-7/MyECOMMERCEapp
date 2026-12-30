import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { AuthCard } from '@/features/auth/AuthCard';
import { sendPasswordResetEmail } from '@/features/auth/authService';
import { useAuth } from '@/features/auth/useAuth';
import { validateResetRequestForm } from '@/features/auth/validation';

export function ForgotPasswordPage() {
  const { isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setSent(false);

    const validationErrors = validateResetRequestForm({ email });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordResetEmail(email);
      setSent(true);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Unable to send reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your email address and we will send you a password reset link."
      footer={
        <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">
          Back to sign in
        </Link>
      }
    >
      {!isConfigured ? (
        <Alert variant="warning" title="Supabase not configured" className="mb-4">
          Configure your Supabase environment variables in <code>.env</code> first.
        </Alert>
      ) : null}

      {serverError ? (
        <Alert variant="error" className="mb-4">
          {serverError}
        </Alert>
      ) : null}

      {sent ? (
        <Alert variant="success" title="Reset link sent" className="mb-4">
          If an account exists for <strong>{email}</strong>, a password reset link has been sent to
          your inbox.
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) setErrors({});
          }}
          error={errors.email}
          required
          disabled={submitting}
        />

        <Button type="submit" disabled={submitting || !isConfigured} className="w-full" size="lg">
          {submitting ? 'Sending link...' : 'Send Reset Link'}
        </Button>
      </form>
    </AuthCard>
  );
}
