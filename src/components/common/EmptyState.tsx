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
    <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0] p-10 flex flex-col items-center justify-center text-center gap-4 shadow-sm">
      <div className="w-12 h-12 rounded-full bg-[#FAF9F7] border border-[#E6E4E0] flex items-center justify-center text-[#171717]">
        {icon || <BookX className="w-5 h-5" aria-hidden="true" />}
      </div>
      <div className="flex flex-col gap-1 max-w-md">
        <h3 className="font-headline text-2xl font-semibold text-[#171717]">{title}</h3>
        <p className="font-body text-sm text-[#595959]">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
