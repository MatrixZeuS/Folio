import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { NavigationBar } from './NavigationBar';

interface AppLayoutProps {
  children: React.ReactNode;
  onOpenUpload?: () => void;
  /** @deprecated kept for backwards compatibility; the background now follows the theme. */
  surface?: 'white' | 'surface';
}

export function AppLayout({ children, onOpenUpload }: AppLayoutProps) {
  const { user } = useAuth();

  return (
    <div className="min-h-dvh w-full relative flex flex-col overflow-x-clip text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:text-on-ink focus:px-4 focus:py-2 focus:font-label focus:text-sm"
      >
        Skip to content
      </a>
      <NavigationBar onOpenUpload={onOpenUpload} />
      <main
        id="main"
        className={`relative flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 ${
          user ? 'pb-tabbar' : 'pb-12'
        } flex flex-col gap-8 sm:gap-10`}
      >
        {children}
      </main>
    </div>
  );
}
