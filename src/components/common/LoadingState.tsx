import { BookOpen } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
  submessage?: string;
}

export function LoadingState({
  message = 'Opening your reading shelf...',
  submessage = 'Preparing your bound editions and saved reading progress.',
}: LoadingStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center py-16 px-6 gap-4"
      role="status"
      aria-live="polite"
    >
      <div className="w-12 h-12 rounded-full bg-[#F3F3F3] border border-[#E6E4E0] flex items-center justify-center">
        <BookOpen className="w-5 h-5 text-[#171717] animate-pulse" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-headline text-2xl font-semibold text-[#171717]">{message}</p>
        <p className="font-body text-sm text-[#595959]">{submessage}</p>
      </div>
    </div>
  );
}
