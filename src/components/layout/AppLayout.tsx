import React, { useState } from 'react';
import { NavigationBar } from './NavigationBar';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  onOpenUpload?: () => void;
  surface?: 'white' | 'surface';
}

export function AppLayout({
  children,
  onOpenUpload,
  surface = 'surface',
}: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const bgClass = surface === 'white' ? 'bg-[#FFFFFF]' : 'bg-[#FAF9F7]';

  return (
    <div
      className={`min-h-screen w-full relative flex flex-col overflow-x-clip ${bgClass} text-[#171717]`}
    >
      <NavigationBar
        onOpenUpload={onOpenUpload}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        variant={surface}
      />

      {onOpenUpload && (
        <Sidebar
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onOpenUpload={onOpenUpload}
        />
      )}

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-6 pb-24 md:py-10 flex flex-col gap-8">
        {children}
      </main>
    </div>
  );
}
