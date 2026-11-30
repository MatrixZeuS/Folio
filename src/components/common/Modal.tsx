import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  kicker?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Accessible dialog. Renders as a bottom sheet on phones and a centred
 * card on larger screens. Locks page scroll and restores focus on close.
 */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  kicker,
  maxWidthClass = 'max-w-xl',
  children,
}: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);

    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    requestAnimationFrame(() => panelRef.current?.focus());

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  // Portal to <body> so the dialog is never trapped under the nav bars by a
  // parent stacking context (e.g. an animated <main>).
  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-6 bg-black/50 backdrop-blur-[2px] animate-fade-in"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative w-full ${maxWidthClass} max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-[28px] sm:rounded-[28px] bg-card text-ink shadow-pop border border-line/80 animate-sheet-up focus:outline-none`}
      >
        <div className="sm:hidden flex justify-center pt-2.5" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-chip-hover" />
        </div>
        <header className="sticky top-0 z-10 bg-card flex items-start justify-between gap-4 px-5 sm:px-8 pt-4 sm:pt-7 pb-4 border-b border-line/70">
          <div className="flex flex-col gap-0.5 min-w-0">
            {kicker && (
              <span className="font-label text-xs font-medium text-accent">{kicker}</span>
            )}
            <h2
              id={titleId}
              className="font-headline text-2xl sm:text-3xl font-semibold text-ink leading-tight"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="font-body text-sm text-ink-2 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-chip text-ink hover:bg-chip-hover transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="px-5 sm:px-8 pt-5 pb-[calc(1.5rem+var(--safe-bottom))] sm:pb-8">{children}</div>
      </section>
    </div>,
    document.body
  );
}
