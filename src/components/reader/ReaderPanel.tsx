import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ReaderPanelProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** Bottom sheet on phones, floating side panel on larger screens. */
export function ReaderPanel({ open, title, onClose, children }: ReaderPanelProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    requestAnimationFrame(() => panelRef.current?.focus());
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        className="absolute inset-0 bg-black/40 sm:bg-black/10 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="absolute inset-x-0 bottom-0 max-h-[85dvh] rounded-t-[28px] sm:inset-x-auto sm:bottom-auto sm:top-[72px] sm:right-4 sm:w-[380px] sm:max-h-[calc(100dvh-96px)] sm:rounded-3xl bg-card text-ink border border-line shadow-pop flex flex-col animate-sheet-up focus:outline-none"
      >
        <div className="sm:hidden flex justify-center pt-2.5" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-chip-hover" />
        </div>
        <header className="flex items-center justify-between gap-3 px-5 pt-3 sm:pt-5 pb-3">
          <h2 className="font-headline text-2xl font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-chip text-ink hover:bg-chip-hover transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(20px+var(--safe-bottom))]">
          {children}
        </div>
      </section>
    </div>,
    document.body
  );
}
