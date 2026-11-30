import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { readJsonStorage, writeJsonStorage } from '../utils/storageHelpers';

/**
 * Device-local appearance preferences: colour theme and paper textures.
 * Kept in localStorage (not Firestore) so no security-rule changes are
 * needed and each device can look the way its owner prefers.
 */

export type ThemeMode = 'light' | 'dark' | 'system';

export type TextureId =
  | 'none'
  | 'vintage'
  | 'grain'
  | 'linen'
  | 'laid'
  | 'speckle'
  | 'dots';

export interface TextureOption {
  id: TextureId;
  label: string;
  description: string;
}

export const PAGE_TEXTURES: TextureOption[] = [
  { id: 'none', label: 'Clean', description: 'Smooth, untextured paper' },
  { id: 'grain', label: 'Fine Grain', description: 'Subtle modern paper tooth' },
  { id: 'vintage', label: 'Vintage', description: 'Aged parchment with foxing' },
  { id: 'linen', label: 'Linen', description: 'Woven cloth finish' },
  { id: 'laid', label: 'Laid Paper', description: 'Ribbed with chain lines' },
  { id: 'speckle', label: 'Recycled', description: 'Flecked, eco paper' },
];

export const APP_TEXTURES: TextureOption[] = [
  { id: 'none', label: 'None', description: 'Flat background' },
  { id: 'grain', label: 'Fine Grain', description: 'Soft paper tooth' },
  { id: 'linen', label: 'Linen', description: 'Woven cloth' },
  { id: 'speckle', label: 'Recycled', description: 'Light flecks' },
  { id: 'dots', label: 'Dot Grid', description: 'Notebook dots' },
];

export interface AppearancePreferences {
  theme: ThemeMode;
  pageTexture: TextureId;
  pageTextureIntensity: number; // 0–100
  appTexture: TextureId;
  appTextureIntensity: number; // 0–100
}

export const DEFAULT_APPEARANCE: AppearancePreferences = {
  theme: 'system',
  pageTexture: 'vintage',
  pageTextureIntensity: 70,
  appTexture: 'none',
  appTextureIntensity: 45,
};

const STORAGE_KEY = 'af_appearance';
const LEGACY_PAPER_TEXTURE_KEY = 'af_reader_paper_texture';

function loadInitial(): AppearancePreferences {
  const stored = readJsonStorage<Partial<AppearancePreferences> | null>(
    STORAGE_KEY,
    null
  );
  if (stored) return { ...DEFAULT_APPEARANCE, ...stored };
  // Respect the old on/off toggle: "off" maps to a clean page.
  const legacy = readJsonStorage<boolean | null>(LEGACY_PAPER_TEXTURE_KEY, null);
  if (legacy === false) return { ...DEFAULT_APPEARANCE, pageTexture: 'none' };
  if (legacy === true) return { ...DEFAULT_APPEARANCE, pageTexture: 'vintage' };
  return DEFAULT_APPEARANCE;
}

function systemPrefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  );
}

interface AppearanceContextValue {
  appearance: AppearancePreferences;
  resolvedTheme: 'light' | 'dark';
  update: (patch: Partial<AppearancePreferences>) => void;
}

const AppearanceContext = createContext<AppearanceContextValue | undefined>(
  undefined
);

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [appearance, setAppearance] = useState<AppearancePreferences>(loadInitial);
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    appearance.theme === 'system'
      ? systemDark
        ? 'dark'
        : 'light'
      : appearance.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-app-texture', appearance.appTexture);
    root.style.setProperty(
      '--app-texture-opacity',
      String(appearance.appTextureIntensity / 100)
    );
  }, [resolvedTheme, appearance.appTexture, appearance.appTextureIntensity]);

  const update = useCallback((patch: Partial<AppearancePreferences>) => {
    setAppearance((prev) => {
      const next = { ...prev, ...patch };
      writeJsonStorage(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ appearance, resolvedTheme, update }),
    [appearance, resolvedTheme, update]
  );

  return (
    <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>
  );
}

export function useAppearance(): AppearanceContextValue {
  const ctx = useContext(AppearanceContext);
  if (!ctx) throw new Error('useAppearance must be used inside AppearanceProvider');
  return ctx;
}
