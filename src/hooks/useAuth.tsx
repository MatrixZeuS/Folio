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
  buildGuestProfile,
  ensureFirestoreUserProfile,
  enterAsVisitingScholar,
  isGuestSessionActive,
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

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  authReady: boolean;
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
  setLocalUserPatch: (patch: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    // Support ?autostart=1 for automated test journeys when guest mode isn't set
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !isGuestSessionActive()) {
      enterAsVisitingScholar();
    }

    const unsubscribe = subscribeToAuth(async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await ensureFirestoreUserProfile(fbUser);
          setUser(profile);
        } catch (err) {
          console.error('Failed to load Firestore scholar profile:', err);
          setUser(null);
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
    try {
      const profile = await signInWithEmail(email, password);
      setUser(profile);
    } catch (err) {
      throw new Error(mapAuthErrorMessage(err));
    }
  }, []);

  const registerEmail = useCallback(
    async (params: {
      displayName: string;
      email: string;
      password: string;
      crestId: CrestId;
    }) => {
      try {
        const profile = await registerWithEmail(params);
        setUser(profile);
      } catch (err) {
        throw new Error(mapAuthErrorMessage(err));
      }
    },
    []
  );

  const signInGoogle = useCallback(async () => {
    try {
      const profile = await signInWithGoogle();
      setUser(profile);
    } catch (err) {
      throw new Error(mapAuthErrorMessage(err));
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    try {
      await sendResetEmail(email);
    } catch (err) {
      throw new Error(mapAuthErrorMessage(err));
    }
  }, []);

  const enterGuest = useCallback(() => {
    const guest = enterAsVisitingScholar();
    setUser(guest);
    return guest;
  }, []);

  const signOut = useCallback(async () => {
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

  const setLocalUserPatch = useCallback((patch: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      if (prev.isGuest) {
        updateGuestProfile(patch);
      }
      return next;
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authReady,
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
