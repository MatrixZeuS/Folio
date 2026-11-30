import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ReaderBottomBarProps {
  currentPage: number;
  totalPages: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectPage: (page: number) => void;
}

/** One unified navigation bar: previous · progress scrubber · next. */
export function ReaderBottomBar({
  currentPage,
  totalPages,
  canPrev,
  canNext,
  onPrev,
  onNext,
  onSelectPage,
}: ReaderBottomBarProps) {
  const total = Math.max(1, totalPages);
  const page = Math.max(1, Math.min(total, currentPage));
  const pct = total > 1 ? ((page - 1) / (total - 1)) * 100 : 100;

  const navBtn =
    'inline-flex items-center justify-center w-11 h-11 rounded-full text-ink hover:bg-chip disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0';

  return (
    <nav
      aria-label="Page navigation"
      className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(12px+var(--safe-bottom))] pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-xl flex items-center gap-1 sm:gap-2 rounded-full bg-card/90 backdrop-blur-md border border-line shadow-pop px-1.5 py-1.5">
        <button type="button" onClick={onPrev} disabled={!canPrev} aria-label="Previous page" className={navBtn}>
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex-1 min-w-0 flex items-center gap-3 px-1">
          <input
            type="range"
            min={1}
            max={total}
            value={page}
            onChange={(e) => onSelectPage(Number(e.target.value))}
            aria-label="Jump to page"
            aria-valuetext={`Page ${page} of ${total}`}
            className="range flex-1 min-w-0"
            style={{ ['--range-pct' as string]: `${pct}%` }}
          />
          <span className="font-label text-xs font-medium tabular-nums text-ink-2 whitespace-nowrap">
            {page} <span className="text-ink-3">/ {total}</span>
          </span>
        </div>

        <button type="button" onClick={onNext} disabled={!canNext} aria-label="Next page" className={navBtn}>
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
