import React from 'react';

interface PageHeaderProps {
  kicker?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}

/** Consistent page heading used across the archive pages. */
export function PageHeader({ kicker, title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="flex flex-col gap-1.5 min-w-0">
        {kicker && (
          <p className="font-label text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            {kicker}
          </p>
        )}
        <h1 className="font-headline text-[34px] sm:text-5xl leading-[1.05] font-semibold text-ink text-balance">
          {title}
        </h1>
        {description && (
          <p className="font-body text-sm sm:text-base text-ink-2 max-w-2xl text-pretty">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}
