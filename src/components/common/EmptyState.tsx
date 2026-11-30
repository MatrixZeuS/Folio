import React from 'react';
import { BookX } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="rounded-3xl bg-card border border-dashed border-line px-6 py-12 sm:p-14 flex flex-col items-center justify-center text-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-chip flex items-center justify-center text-ink">
        {icon || <BookX className="w-5 h-5" aria-hidden="true" />}
      </div>
      <div className="flex flex-col gap-1 max-w-md">
        <h3 className="font-headline text-2xl font-semibold text-ink">{title}</h3>
        <p className="font-body text-sm text-ink-2">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
