import {
  validateEmail,
  validateLoginForm,
  validateProfileForm,
  validateRegisterForm,
  validateUpdatePasswordForm,
} from './validation';

describe('auth validation helpers', () => {
  it('validates email addresses', () => {
    expect(validateEmail('')).toMatch(/required/i);
    expect(validateEmail('not-an-email')).toMatch(/valid email/i);
    expect(validateEmail('customer@snilloc.com')).toBe('');
  });

  it('validates login form fields', () => {
    expect(validateLoginForm({ email: '', password: '' })).toEqual({
      email: 'Email address is required.',
      password: 'Password is required.',
    });
    expect(validateLoginForm({ email: 'a@b.com', password: 'secret' })).toEqual({});
  });

  it('validates registration form including password match and length', () => {
    const errors = validateRegisterForm({
      fullName: 'A',
      email: 'bad',
      password: 'short',
      confirmPassword: 'different',
    });

    expect(errors.fullName).toMatch(/at least 2/i);
    expect(errors.email).toMatch(/valid email/i);
    expect(errors.password).toMatch(/at least 8/i);
    expect(errors.confirmPassword).toMatch(/do not match/i);

    expect(
      validateRegisterForm({
        fullName: 'Ama Boateng',
        email: 'ama@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      }),
    ).toEqual({});
  });

  it('validates password reset form', () => {
    expect(
      validateUpdatePasswordForm({ password: 'password123', confirmPassword: 'password456' })
        .confirmPassword,
    ).toMatch(/do not match/i);
    expect(
      validateUpdatePasswordForm({ password: 'password123', confirmPassword: 'password123' }),
    ).toEqual({});
  });

  it('validates profile phone number optionally', () => {
    expect(validateProfileForm({ fullName: 'Kojo', phone: '' })).toEqual({});
    expect(validateProfileForm({ fullName: 'Kojo', phone: '+233 24 123 4567' })).toEqual({});
    expect(validateProfileForm({ fullName: 'Kojo', phone: 'abc' }).phone).toMatch(/valid phone/i);
  });
});
