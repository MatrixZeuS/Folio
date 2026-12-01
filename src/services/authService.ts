import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type { AmbientPreferences, CrestId, UserProfile } from '../types/user';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { readJsonStorage, removeStorageKey, writeJsonStorage } from '../utils/storageHelpers';

const GUEST_ACTIVE_KEY = 'af_guest_active';
const GUEST_PROFILE_KEY = 'af_guest_profile';

export const DEFAULT_PREFERENCES: AmbientPreferences = {
  environment: 'candlelit',
  soundEnabled: true,
  defaultZoom: 1,
  pageTurnPhysics: true,
};

export function buildGuestProfile(): UserProfile {
  const existing = readJsonStorage<UserProfile | null>(GUEST_PROFILE_KEY, null);
  if (existing) {
    return {
      ...existing,
      isGuest: true,
      preferences: { ...DEFAULT_PREFERENCES, ...existing.preferences },
    };
  }
  const now = new Date().toISOString();
  const created: UserProfile = {
    uid: 'guest',
    displayName: 'Visiting Scholar',
    email: 'visiting.scholar@antiquarian.local',
    crestId: 'owl',
    dateJoined: now,
    lastActiveAt: now,
    totalPagesRead: 0,
    booksCompleted: 0,
    isGuest: true,
    preferences: { ...DEFAULT_PREFERENCES },
  };
  writeJsonStorage(GUEST_PROFILE_KEY, created);
  return created;
}

export function isGuestSessionActive(): boolean {
  return readJsonStorage<boolean>(GUEST_ACTIVE_KEY, false);
}

export function enterAsVisitingScholar(): UserProfile {
  writeJsonStorage(GUEST_ACTIVE_KEY, true);
  const profile = buildGuestProfile();
  profile.lastActiveAt = new Date().toISOString();
  writeJsonStorage(GUEST_PROFILE_KEY, profile);
  return profile;
}

export function exitGuestMode(): void {
  removeStorageKey(GUEST_ACTIVE_KEY);
}

export function updateGuestProfile(partial: Partial<UserProfile>): UserProfile {
  const current = buildGuestProfile();
  const next: UserProfile = {
    ...current,
    ...partial,
    preferences: partial.preferences
      ? { ...current.preferences, ...partial.preferences }
      : current.preferences,
    isGuest: true,
    lastActiveAt: new Date().toISOString(),
  };
  writeJsonStorage(GUEST_PROFILE_KEY, next);
  return next;
}

// Initialize local persistence once without blocking user-gesture popups
if (auth) {
  void setPersistence(auth, browserLocalPersistence).catch(() => undefined);
}

const inFlightProfiles = new Map<string, Promise<UserProfile>>();
let activeRegistrationCount = 0;

export function isRegistrationInProgress(): boolean {
  return activeRegistrationCount > 0;
}

export function buildFallbackUserProfile(
  user: User,
  overrides?: { displayName?: string; crestId?: CrestId }
): UserProfile {
  const now = new Date().toISOString();
  const displayName = (
    overrides?.displayName ||
    user.displayName ||
    user.email?.split('@')[0] ||
    'Archival Scholar'
  ).slice(0, 100);
  return {
    uid: user.uid,
    displayName,
    email: (user.email || '').slice(0, 200),
    crestId: overrides?.crestId || 'astrolabe',
    dateJoined: now,
    lastActiveAt: now,
    totalPagesRead: 0,
    booksCompleted: 0,
    isGuest: false,
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

export async function ensureFirestoreUserProfile(
  user: User,
  overrides?: { displayName?: string; crestId?: CrestId }
): Promise<UserProfile> {
  if (!db) {
    throw new Error('Firestore is not configured.');
  }

  const key = `${user.uid}:${overrides?.displayName || ''}:${overrides?.crestId || ''}`;
  const existingPromise = inFlightProfiles.get(key);
  if (existingPromise) return existingPromise;

  const task = (async (): Promise<UserProfile> => {
    const userPath = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);

    let snap;
    try {
      snap = await getDoc(ref);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, userPath);
    }

    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: user.uid,
        displayName: String(data.displayName || user.displayName || 'Scholar'),
        email: String(data.email || user.email || ''),
        crestId: (data.crestId as CrestId) || 'owl',
        dateJoined: String(data.dateJoined || new Date().toISOString()),
        lastActiveAt: String(data.lastActiveAt || new Date().toISOString()),
        totalPagesRead: Number(data.totalPagesRead || 0),
        booksCompleted: Number(data.booksCompleted || 0),
        isGuest: false,
        preferences: {
          environment: data.environment || 'candlelit',
          soundEnabled: data.soundEnabled ?? true,
          defaultZoom: (data.defaultZoom as 1 | 1.25 | 1.5) || 1,
          pageTurnPhysics: data.pageTurnPhysics ?? true,
        },
      };
    }

    const now = new Date().toISOString();
    const displayName = (
      overrides?.displayName ||
      user.displayName ||
      user.email?.split('@')[0] ||
      'Archival Scholar'
    ).slice(0, 100);
    const crestId: CrestId = overrides?.crestId || 'astrolabe';

    const payload = {
      uid: user.uid,
      displayName,
      email: (user.email || '').slice(0, 200),
      crestId,
      totalPagesRead: 0,
      booksCompleted: 0,
      environment: DEFAULT_PREFERENCES.environment,
      soundEnabled: DEFAULT_PREFERENCES.soundEnabled,
      defaultZoom: DEFAULT_PREFERENCES.defaultZoom,
      pageTurnPhysics: DEFAULT_PREFERENCES.pageTurnPhysics,
      dateJoined: now,
      lastActiveAt: now,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(ref, payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, userPath);
    }

    return {
      uid: user.uid,
      displayName,
      email: user.email || '',
      crestId,
      dateJoined: now,
      lastActiveAt: now,
      totalPagesRead: 0,
      booksCompleted: 0,
      isGuest: false,
      preferences: { ...DEFAULT_PREFERENCES },
    };
  })();

  inFlightProfiles.set(key, task);
  try {
    return await task;
  } finally {
    inFlightProfiles.delete(key);
  }
}

export async function updateUserPreferencesInFirestore(
  uid: string,
  prefs: AmbientPreferences
): Promise<void> {
  if (!db) return;
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      environment: prefs.environment,
      soundEnabled: prefs.soundEnabled,
      defaultZoom: prefs.defaultZoom,
      pageTurnPhysics: prefs.pageTurnPhysics,
      lastActiveAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function updateUserIdentityInFirestore(
  uid: string,
  displayName: string,
  crestId: CrestId
): Promise<void> {
  if (!db) return;
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: displayName.trim().slice(0, 100),
      crestId,
      lastActiveAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function signInWithEmail(email: string, password: string): Promise<UserProfile> {
  if (!auth) throw new Error('Firebase authentication is not configured.');
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  exitGuestMode();
  return ensureFirestoreUserProfile(cred.user);
}

export async function registerWithEmail(params: {
  displayName: string;
  email: string;
  password: string;
  crestId: CrestId;
}): Promise<UserProfile> {
  if (!auth) throw new Error('Firebase authentication is not configured.');
  activeRegistrationCount += 1;
  try {
    const cred = await createUserWithEmailAndPassword(
      auth,
      params.email.trim(),
      params.password
    );
    await updateProfile(cred.user, { displayName: params.displayName.trim() });
    exitGuestMode();
    return await ensureFirestoreUserProfile(cred.user, {
      displayName: params.displayName.trim(),
      crestId: params.crestId,
    });
  } finally {
    activeRegistrationCount = Math.max(0, activeRegistrationCount - 1);
  }
}

export async function signInWithGoogle(): Promise<UserProfile> {
  if (!auth) throw new Error('Firebase authentication is not configured.');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  exitGuestMode();
  return ensureFirestoreUserProfile(cred.user);
}

export async function sendResetEmail(email: string): Promise<void> {
  if (!auth) throw new Error('Firebase authentication is not configured.');
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutUser(): Promise<void> {
  exitGuestMode();
  if (auth?.currentUser) {
    await signOut(auth);
  }
}

export function subscribeToAuth(
  onUser: (user: User | null) => void
): () => void {
  if (!auth) {
    onUser(null);
    return () => {};
  }
  return onAuthStateChanged(auth, onUser);
}

export class AuthServiceError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'AuthServiceError';
    this.code = code;
  }
}

export function mapAuthErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'No scholar ledger matches that email and passphrase.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Passphrase is too weak; please use at least 8 characters with letters and numerals.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is disabled in Firebase Authentication. Use Continue with Google or Visiting Scholar below, or enable Email/Password in Firebase Console.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Pop-up window was blocked by your browser. Allow pop-ups for this site and try Continue with Google again, or enter as Visiting Scholar.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in window was closed before completion.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This preview domain is not yet listed under Authorized Domains in Firebase Authentication. You can still enter immediately as a Visiting Scholar.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a moment before trying again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while contacting authentication service. Check your connection and try again.';
  }
  if (err instanceof Error) return err.message;
  return 'Authentication could not be completed.';
}
