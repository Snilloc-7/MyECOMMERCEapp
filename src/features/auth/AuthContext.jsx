import { useCallback, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabaseClient';
import { AuthContext } from './authContextInstance';
import { fetchUserProfile, signOutUser } from './authService';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState('');

  const loadProfile = useCallback(async (userId) => {
    if (!userId || !isSupabaseConfigured) {
      setProfile(null);
      return null;
    }

    try {
      const data = await fetchUserProfile(userId);
      setProfile(data);
      setAuthError('');
      return data;
    } catch (error) {
      setProfile(null);
      setAuthError(error instanceof Error ? error.message : 'Unable to load your profile.');
      return null;
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    let isMounted = true;

    const initialize = async () => {
      try {
        const {
          data: { session: initialSession },
          error,
        } = await supabase.auth.getSession();

        if (!isMounted) return;

        if (error) {
          setAuthError(error.message);
          setSession(null);
          setProfile(null);
        } else {
          setSession(initialSession);
          if (initialSession?.user) {
            await loadProfile(initialSession.user.id);
          } else {
            setProfile(null);
          }
        }
      } catch (error) {
        if (!isMounted) return;
        setAuthError(error instanceof Error ? error.message : 'Failed to initialize session.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);

      if (nextSession?.user) {
        // Defer profile fetch outside the auth callback to avoid deadlocks in Supabase JS v2
        setTimeout(() => {
          if (isMounted) {
            loadProfile(nextSession.user.id);
          }
        }, 0);
      } else {
        setProfile(null);
        setAuthError('');
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (!session?.user?.id) return null;
    return loadProfile(session.user.id);
  }, [loadProfile, session]);

  const signOut = useCallback(async () => {
    await signOutUser();
    setSession(null);
    setProfile(null);
    setAuthError('');
  }, []);

  const user = session?.user ?? null;
  const isAuthenticated = Boolean(user);
  const isAdmin = profile?.role === 'admin';

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      isAuthenticated,
      isAdmin,
      isConfigured: isSupabaseConfigured,
      loading,
      authError,
      refreshProfile,
      signOut,
    }),
    [session, user, profile, isAuthenticated, isAdmin, loading, authError, refreshProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
