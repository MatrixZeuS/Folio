import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { CrestId, UserProfile } from '../types/user';
import {
  AuthServiceError,
  buildFallbackUserProfile,
  buildGuestProfile,
  ensureFirestoreUserProfile,
  enterAsVisitingScholar,
  isGuestSessionActive,
  isRegistrationInProgress,
  mapAuthErrorMessage,
  registerWithEmail,
  sendResetEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
  updateGuestProfile,
  updateUserIdentityInFirestore,
} from '../services/authService';
import { isFirebaseConfigured } from '../services/firebase';
import { extractAuthErrorCode } from '../utils/libraryLogic';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  authReady: boolean;
  authError: string | null;
  clearAuthError: () => void;
  firebaseReady: boolean;
  signInEmail: (email: string, password: string) => Promise<void>;
  registerEmail: (params: {
    displayName: string;
    email: string;
    password: string;
    crestId: CrestId;
  }) => Promise<void>;
  signInGoogle: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  enterGuest: () => UserProfile;
  signOut: () => Promise<void>;
  updateIdentity: (displayName: string, crestId: CrestId) => Promise<void>;
  setLocalUserPatch: (
    patch: Partial<UserProfile> | ((prev: UserProfile) => Partial<UserProfile>)
  ) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  useEffect(() => {
    // Support ?autostart=1 for automated test journeys when guest mode isn't set
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !isGuestSessionActive()) {
      enterAsVisitingScholar();
    }

    const unsubscribe = subscribeToAuth(async (fbUser) => {
      if (fbUser) {
        // Wait briefly if registerWithEmail is updating profile & creating Firestore doc with overrides
        if (isRegistrationInProgress()) {
          setLoading(false);
          setAuthReady(true);
          return;
        }
        try {
          const profile = await ensureFirestoreUserProfile(fbUser);
          setUser(profile);
          setAuthError(null);
        } catch (err) {
          console.error('Failed to load Firestore scholar profile:', err);
          setAuthError(
            'Signed in, but your cloud profile could not be reached. Using local session fallback.'
          );
          setUser(buildFallbackUserProfile(fbUser));
        } finally {
          setLoading(false);
          setAuthReady(true);
        }
      } else if (isGuestSessionActive()) {
        setUser(buildGuestProfile());
        setLoading(false);
        setAuthReady(true);
      } else {
        setUser(null);
        setLoading(false);
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInEmail = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    try {
      const profile = await signInWithEmail(email, password);
      setUser(profile);
    } catch (err) {
      throw new AuthServiceError(mapAuthErrorMessage(err), extractAuthErrorCode(err));
    }
  }, []);

  const registerEmail = useCallback(
    async (params: {
      displayName: string;
      email: string;
      password: string;
      crestId: CrestId;
    }) => {
      setAuthError(null);
      try {
        const profile = await registerWithEmail(params);
        setUser(profile);
      } catch (err) {
        throw new AuthServiceError(mapAuthErrorMessage(err), extractAuthErrorCode(err));
      }
    },
    []
  );

  const signInGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const profile = await signInWithGoogle();
      setUser(profile);
    } catch (err) {
      throw new AuthServiceError(mapAuthErrorMessage(err), extractAuthErrorCode(err));
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    try {
      await sendResetEmail(email);
    } catch (err) {
      throw new AuthServiceError(mapAuthErrorMessage(err), extractAuthErrorCode(err));
    }
  }, []);

  const enterGuest = useCallback(() => {
    setAuthError(null);
    const guest = enterAsVisitingScholar();
    setUser(guest);
    return guest;
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await signOutUser();
    setUser(null);
  }, []);

  const updateIdentity = useCallback(
    async (displayName: string, crestId: CrestId) => {
      if (!user) return;
      if (user.isGuest) {
        const updated = updateGuestProfile({ displayName, crestId });
        setUser(updated);
        return;
      }
      await updateUserIdentityInFirestore(user.uid, displayName, crestId);
      setUser((prev) => (prev ? { ...prev, displayName, crestId } : prev));
    },
    [user]
  );

  const setLocalUserPatch = useCallback(
    (patch: Partial<UserProfile> | ((prev: UserProfile) => Partial<UserProfile>)) => {
      setUser((prev) => {
        if (!prev) return prev;
        const resolved = typeof patch === 'function' ? patch(prev) : patch;
        const next = { ...prev, ...resolved };
        if (prev.isGuest) {
          updateGuestProfile(resolved);
        }
        return next;
      });
    },
    []
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authReady,
      authError,
      clearAuthError,
      firebaseReady: isFirebaseConfigured,
      signInEmail,
      registerEmail,
      signInGoogle,
      sendPasswordReset,
      enterGuest,
      signOut,
      updateIdentity,
      setLocalUserPatch,
    }),
    [
      user,
      loading,
      authReady,
      authError,
      clearAuthError,
      signInEmail,
      registerEmail,
      signInGoogle,
      sendPasswordReset,
      enterGuest,
      signOut,
      updateIdentity,
      setLocalUserPatch,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
