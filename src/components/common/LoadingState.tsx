import { FolioMark } from './FolioMark';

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
      <FolioMark className="h-12 w-auto text-ink animate-pulse" />
      <div className="flex flex-col gap-1">
        <p className="font-headline text-2xl font-semibold text-ink">{message}</p>
        <p className="font-body text-sm text-ink-2">{submessage}</p>
      </div>
    </div>
  );
}
