import { Bookmark, ChevronLeft, Heart, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BookRecord } from '../../types/book';
import { toRoman } from '../../utils/libraryLogic';
import { isDarkReaderSurface, type ReaderSurfaceTheme } from './ReadingEnvironment';

interface ReaderToolbarProps {
  book: BookRecord;
  currentPage: number;
  coverLabel?: string | null;
  surfaceTheme: ReaderSurfaceTheme;
  isFavorite: boolean;
  isBookmarked: boolean;
  onToggleFavorite: () => void;
  onToggleBookmark: () => void;
  onOpenSettings: () => void;
}

export function ReaderToolbar({
  book,
  currentPage,
  coverLabel,
  surfaceTheme,
  isFavorite,
  isBookmarked,
  onToggleFavorite,
  onToggleBookmark,
  onOpenSettings,
}: ReaderToolbarProps) {
  const isDark = isDarkReaderSurface(surfaceTheme);

  const pillClass = isDark
    ? 'bg-[#272624] border-[#383634] text-[#FAF9F7] hover:bg-[#32302E]'
    : 'bg-[#FFFFFF] border-[#E6E4E0] text-[#171717] hover:bg-[#F3F3F3]';

  const iconBtnClass = isDark
    ? 'text-[#A0A0A0] hover:bg-[#272624] hover:text-[#FAF9F7]'
    : 'text-[#595959] hover:bg-[#F3F3F3] hover:text-[#171717]';

  return (
    <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between gap-3 py-1">
      <Link
        to="/library"
        className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 font-label text-xs font-medium transition-colors shrink-0 ${pillClass}`}
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        <span className="hidden sm:inline">Back to Library</span>
        <span className="sm:hidden">Library</span>
      </Link>

      <p
        className={`font-label text-xs sm:text-sm font-medium truncate text-center ${
          isDark ? 'text-[#A0A0A0]' : 'text-[#595959]'
        }`}
      >
        {book.title} ·{' '}
        <span className="tabular-nums">
          {coverLabel ? coverLabel : `Fol. ${toRoman(currentPage)}`}
        </span>
      </p>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorite ? 'Remove from favorites' : 'Mark as favorite'}
          aria-pressed={isFavorite}
          className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors cursor-pointer ${iconBtnClass}`}
        >
          <Heart
            className={`w-4 h-4 ${
              isFavorite ? 'text-[#B83B5E] fill-[#B83B5E]' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={onToggleBookmark}
          aria-label={isBookmarked ? 'Remove page bookmark' : 'Bookmark current folio'}
          aria-pressed={isBookmarked}
          className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors cursor-pointer ${iconBtnClass}`}
        >
          <Bookmark
            className={`w-4 h-4 ${
              isBookmarked ? 'text-[#B83B5E] fill-[#B83B5E]' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Reading themes and settings"
          className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors cursor-pointer ${iconBtnClass}`}
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
