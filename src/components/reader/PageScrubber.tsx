import { ArrowLeft, ArrowRight } from 'lucide-react';
import { toRoman } from '../../utils/libraryLogic';
import { isDarkReaderSurface, type ReaderSurfaceTheme } from './ReadingEnvironment';

interface PageScrubberProps {
  currentPage: number;
  totalPages: number;
  coverLabel?: string | null;
  canPrev: boolean;
  canNext: boolean;
  surfaceTheme: ReaderSurfaceTheme;
  onPrev: () => void;
  onNext: () => void;
  onSelectPage: (pageNumber: number) => void;
}

export function PageScrubber({
  currentPage,
  totalPages,
  coverLabel,
  canPrev,
  canNext,
  surfaceTheme,
  onPrev,
  onNext,
  onSelectPage,
}: PageScrubberProps) {
  const safeTotal = Math.max(1, totalPages);
  const clamped = Math.max(1, Math.min(safeTotal, currentPage));
  const isDark = isDarkReaderSurface(surfaceTheme);

  const btnClass = isDark
    ? 'text-[#FAF9F7] hover:text-[#FFFFFF] disabled:opacity-35'
    : 'text-[#595959] hover:text-[#171717] disabled:opacity-35';

  return (
    <div
      className={`w-full max-w-2xl mx-auto flex items-center gap-3 sm:gap-5 px-2 pt-3 border-t ${
        isDark ? 'border-[#383634]' : 'border-[#E6E4E0]/70'
      }`}
    >
      <button
        type="button"
        onClick={onPrev}
        disabled={!canPrev}
        aria-label="Previous Folio"
        className={`inline-flex items-center gap-1.5 font-label text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0 ${btnClass}`}
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Previous</span>
      </button>

      <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
        <input
          type="range"
          min={1}
          max={safeTotal}
          value={clamped}
          onChange={(e) => onSelectPage(Number(e.target.value))}
          aria-label="Folio page scrubber"
          className={`w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[#B83B5E] ${
            isDark ? 'bg-[#383634]' : 'bg-[#EAE8E4]'
          }`}
        />
        <span
          id="folio-counter"
          className={`font-label text-[11px] tabular-nums whitespace-nowrap ${
            isDark ? 'text-[#A0A0A0]' : 'text-[#6E6E6E]'
          }`}
        >
          {coverLabel
            ? coverLabel
            : `Page ${clamped} of ${safeTotal} · Fol. ${toRoman(clamped)}`}
        </span>
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        aria-label="Next Folio"
        className={`inline-flex items-center gap-1.5 font-label text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0 ${btnClass}`}
      >
        <span>Next</span>
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
