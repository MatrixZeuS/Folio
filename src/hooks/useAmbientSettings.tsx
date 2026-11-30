import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { AmbientPreferences, ReadingEnvironmentMode } from '../types/user';
import {
  DEFAULT_PREFERENCES,
  updateGuestProfile,
  updateUserPreferencesInFirestore,
} from '../services/authService';
import { audioEngine } from '../utils/audioEngine';
import { readJsonStorage, writeJsonStorage } from '../utils/storageHelpers';
import { useAuth } from './useAuth';

const LOCAL_PREFS_KEY = 'af_ambient_prefs';

interface AmbientSettingsContextValue {
  preferences: AmbientPreferences;
  setEnvironment: (env: ReadingEnvironmentMode) => Promise<void>;
  setSoundEnabled: (enabled: boolean) => Promise<void>;
  setDefaultZoom: (zoom: 1 | 1.25 | 1.5) => Promise<void>;
  setPageTurnPhysics: (enabled: boolean) => Promise<void>;
  savePreferences: (next: AmbientPreferences) => Promise<void>;
}

const AmbientSettingsContext = createContext<AmbientSettingsContextValue | undefined>(
  undefined
);

export function AmbientSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, setLocalUserPatch } = useAuth();

  const [preferences, setPreferences] = useState<AmbientPreferences>(() =>
    readJsonStorage<AmbientPreferences>(LOCAL_PREFS_KEY, DEFAULT_PREFERENCES)
  );

  // Sync preferences when user profile loads
  useEffect(() => {
    if (user?.preferences) {
      setPreferences(user.preferences);
      writeJsonStorage(LOCAL_PREFS_KEY, user.preferences);
    }
  }, [user]);

  // Keep Web Audio engine synchronized
  useEffect(() => {
    audioEngine.setEnabled(preferences.soundEnabled);
  }, [preferences.soundEnabled]);

  const savePreferences = useCallback(
    async (next: AmbientPreferences) => {
      setPreferences(next);
      writeJsonStorage(LOCAL_PREFS_KEY, next);
      audioEngine.setEnabled(next.soundEnabled);

      if (user) {
        setLocalUserPatch({ preferences: next });
        if (user.isGuest) {
          updateGuestProfile({ preferences: next });
        } else {
          await updateUserPreferencesInFirestore(user.uid, next);
        }
      }
    },
    [user, setLocalUserPatch]
  );

  const setEnvironment = useCallback(
    async (environment: ReadingEnvironmentMode) => {
      await savePreferences({ ...preferences, environment });
    },
    [preferences, savePreferences]
  );

  const setSoundEnabled = useCallback(
    async (soundEnabled: boolean) => {
      await savePreferences({ ...preferences, soundEnabled });
    },
    [preferences, savePreferences]
  );

  const setDefaultZoom = useCallback(
    async (defaultZoom: 1 | 1.25 | 1.5) => {
      await savePreferences({ ...preferences, defaultZoom });
    },
    [preferences, savePreferences]
  );

  const setPageTurnPhysics = useCallback(
    async (pageTurnPhysics: boolean) => {
      await savePreferences({ ...preferences, pageTurnPhysics });
    },
    [preferences, savePreferences]
  );

  const value = useMemo<AmbientSettingsContextValue>(
    () => ({
      preferences,
      setEnvironment,
      setSoundEnabled,
      setDefaultZoom,
      setPageTurnPhysics,
      savePreferences,
    }),
    [
      preferences,
      setEnvironment,
      setSoundEnabled,
      setDefaultZoom,
      setPageTurnPhysics,
      savePreferences,
    ]
  );

  return (
    <AmbientSettingsContext.Provider value={value}>
      {children}
    </AmbientSettingsContext.Provider>
  );
}

export function useAmbientSettings(): AmbientSettingsContextValue {
  const ctx = useContext(AmbientSettingsContext);
  if (!ctx) {
    throw new Error('useAmbientSettings must be used inside AmbientSettingsProvider');
  }
  return ctx;
}
