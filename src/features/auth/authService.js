import { requireSupabase } from '@/lib/supabaseClient';

export function normalizeAuthError(error) {
  const message = error instanceof Error ? error.message : String(error ?? '');

  if (/invalid login credentials/i.test(message)) {
    return 'Incorrect email or password. Please try again.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'Please confirm your email address using the link sent to your inbox before signing in.';
  }
  if (/user already registered/i.test(message)) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (/rate limit|too many requests/i.test(message)) {
    return 'Too many attempts. Please wait a moment and try again.';
  }

  return message || 'Something went wrong while communicating with the authentication service.';
}

export async function signUpWithEmail({ fullName, email, password }) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
      emailRedirectTo: `${window.location.origin}/account`,
    },
  });

  if (error) throw new Error(normalizeAuthError(error));
  return data;
}

export async function signInWithEmail({ email, password }) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw new Error(normalizeAuthError(error));
  return data;
}

export async function signOutUser() {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw new Error(normalizeAuthError(error));
}

export async function sendPasswordResetEmail(email) {
  const client = requireSupabase();
  const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) throw new Error(normalizeAuthError(error));
}

export async function updateUserPassword(newPassword) {
  const client = requireSupabase();
  const { data, error } = await client.auth.updateUser({ password: newPassword });
  if (error) throw new Error(normalizeAuthError(error));
  return data;
}

export async function fetchUserProfile(userId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('id, email, full_name, phone, role, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateUserProfile(userId, { fullName, phone }) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .update({
      full_name: fullName.trim(),
      phone: phone.trim(),
    })
    .eq('id', userId)
    .select('id, email, full_name, phone, role, created_at, updated_at')
    .single();

  if (error) throw new Error(error.message);
  return data;
}
