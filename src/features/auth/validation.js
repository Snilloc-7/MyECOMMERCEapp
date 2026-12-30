const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  const trimmed = String(email ?? '').trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(password, { minLength = 8 } = {}) {
  const value = String(password ?? '');
  if (!value) return 'Password is required.';
  if (value.length < minLength) {
    return `Password must be at least ${minLength} characters.`;
  }
  return '';
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!String(password ?? '')) errors.password = 'Password is required.';
  return errors;
}

export function validateRegisterForm({ fullName, email, password, confirmPassword }) {
  const errors = {};
  if (!String(fullName ?? '').trim()) {
    errors.fullName = 'Full name is required.';
  } else if (String(fullName).trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  if (!String(confirmPassword ?? '')) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateResetRequestForm({ email }) {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  return errors;
}

export function validateUpdatePasswordForm({ password, confirmPassword }) {
  const errors = {};
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  if (!String(confirmPassword ?? '')) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateProfileForm({ fullName, phone }) {
  const errors = {};
  if (!String(fullName ?? '').trim()) {
    errors.fullName = 'Full name is required.';
  }
  const trimmedPhone = String(phone ?? '').trim();
  if (trimmedPhone && !/^[0-9+\-\s()]{7,20}$/.test(trimmedPhone)) {
    errors.phone = 'Enter a valid phone number.';
  }
  return errors;
}
