import React, { useEffect } from 'react';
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

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  kicker,
  maxWidthClass = 'max-w-xl',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#171717]/45 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="folio-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className={`relative w-full ${maxWidthClass} rounded-[28px] bg-[#FFFFFF] text-[#171717] p-6 sm:p-8 shadow-2xl border border-[#E6E4E0]/80 my-auto`}
      >
        <header className="flex items-start justify-between gap-4 pb-5 border-b border-[#E6E4E0]/70">
          <div className="flex flex-col gap-0.5">
            {kicker && (
              <span className="font-label text-xs font-medium text-[#B83B5E]">
                {kicker}
              </span>
            )}
            <h2
              id="folio-modal-title"
              className="font-headline text-2xl sm:text-3xl font-semibold text-[#171717] leading-tight"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="font-body text-sm text-[#595959] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#171717] text-[#FFFFFF] hover:opacity-85 transition-opacity shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/30"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="pt-5">{children}</div>
      </section>
    </div>
  );
}
