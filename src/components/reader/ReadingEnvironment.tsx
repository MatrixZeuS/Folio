import React from 'react';
import type { ReadingEnvironmentMode } from '../../types/user';

export type ReaderSurfaceTheme =
  | 'soft-white'
  | 'pure-white'
  | 'warm-paper'
  | 'charcoal'
  | 'night-ink';

interface ReadingEnvironmentProps {
  surfaceTheme: ReaderSurfaceTheme;
  children: React.ReactNode;
}

const SURFACE_ROOT_CLASSES: Record<ReaderSurfaceTheme, string> = {
  'soft-white': 'env-soft-white',
  'pure-white': 'env-pure-white',
  'warm-paper': 'env-warm-paper',
  charcoal: 'env-charcoal',
  'night-ink': 'env-night-ink',
};

export function isDarkReaderSurface(theme: ReaderSurfaceTheme): boolean {
  return theme === 'charcoal' || theme === 'night-ink';
}

export function defaultSurfaceForEnvironment(
  mode: ReadingEnvironmentMode
): ReaderSurfaceTheme {
  if (mode === 'conservatory') return 'pure-white';
  if (mode === 'midnight') return 'night-ink';
  return 'soft-white';
}

export function environmentForSurface(
  theme: ReaderSurfaceTheme
): ReadingEnvironmentMode {
  if (theme === 'pure-white') return 'conservatory';
  if (theme === 'charcoal' || theme === 'night-ink') return 'midnight';
  return 'candlelit';
}

export function ReadingEnvironment({
  surfaceTheme,
  children,
}: ReadingEnvironmentProps) {
  const rootClass = SURFACE_ROOT_CLASSES[surfaceTheme] || 'env-soft-white';

  return (
    <div
      className={`min-h-screen w-full relative flex flex-col justify-between px-3 sm:px-8 pt-4 pb-24 overflow-x-clip transition-colors duration-200 ${rootClass}`}
      data-reader-theme={surfaceTheme}
    >
      {children}
    </div>
  );
}
