import { Bookmark, BookmarkCheck, ChevronLeft, Heart, List, Maximize, Minimize, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BookRecord } from '../../types/book';
import { formatBookDisplayTitle } from '../../utils/libraryLogic';

interface ReaderToolbarProps {
  book: BookRecord;
  pageLabel: string;
  isFavorite: boolean;
  isBookmarked: boolean;
  bookmarkCount: number;
  bookmarksOpen: boolean;
  settingsOpen: boolean;
  progress: number;
  canFullscreen: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onToggleFavorite: () => void;
  onToggleBookmark: () => void;
  onToggleBookmarks: () => void;
  onToggleSettings: () => void;
}

const iconBtn =
  'relative inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full text-ink-2 hover:bg-chip hover:text-ink transition-colors cursor-pointer aria-[expanded=true]:bg-chip aria-[expanded=true]:text-ink';

export function ReaderToolbar({
  book,
  pageLabel,
  isFavorite,
  isBookmarked,
  bookmarkCount,
  bookmarksOpen,
  settingsOpen,
  progress,
  canFullscreen,
  isFullscreen,
  onToggleFullscreen,
  onToggleFavorite,
  onToggleBookmark,
  onToggleBookmarks,
  onToggleSettings,
}: ReaderToolbarProps) {
  const displayTitle = formatBookDisplayTitle(book.title);

  return (
    <header className="sticky top-0 z-30 -mx-2 sm:-mx-6 px-2 sm:px-6 bg-paper/90 backdrop-blur-md border-b border-line/60">
      <div className="max-w-6xl mx-auto h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-3">
        <Link
          to="/library"
          aria-label="Back to library"
          className="inline-flex items-center gap-1 h-9 sm:h-10 pl-1.5 pr-2 sm:pr-4 rounded-full text-ink hover:bg-chip transition-colors shrink-0 font-label text-sm font-medium"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          <span className="hidden sm:inline">Library</span>
        </Link>

        <div className="flex-1 min-w-0 text-center px-1">
          <p
            className="font-title text-xs sm:text-sm font-semibold text-ink truncate max-w-[min(56vw,440px)] mx-auto"
            title={displayTitle}
          >
            {displayTitle}
          </p>
          <p className="font-label text-[11px] text-ink-3 tabular-nums truncate">{pageLabel}</p>
        </div>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
            aria-pressed={isFavorite}
            className={iconBtn}
          >
            <Heart className={`w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] ${isFavorite ? 'text-accent fill-accent' : ''}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? 'Remove bookmark from this page' : 'Bookmark this page'}
            aria-pressed={isBookmarked}
            className={iconBtn}
          >
            {isBookmarked ? (
              <BookmarkCheck className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] text-accent fill-accent/20" aria-hidden="true" />
            ) : (
              <Bookmark className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleBookmarks}
            aria-label={`Saved bookmarks (${bookmarkCount})`}
            aria-expanded={bookmarksOpen}
            className={iconBtn}
          >
            <List className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
            {bookmarkCount > 0 && (
              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 min-w-4 h-4 px-1 rounded-full bg-accent text-white font-label text-[10px] leading-4 tabular-nums">
                {bookmarkCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onToggleSettings}
            aria-label="Reading settings"
            aria-expanded={settingsOpen}
            className={iconBtn}
          >
            <SlidersHorizontal className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
          </button>
          {canFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit full screen (F)' : 'Full screen (F)'}
              aria-pressed={isFullscreen}
              title={isFullscreen ? 'Exit full screen (F)' : 'Full screen (F)'}
              className={`${iconBtn} hidden min-[380px]:inline-flex`}
            >
              {isFullscreen ? (
                <Minimize className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
              ) : (
                <Maximize className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
      {/* Reading progress */}
      <div
        className="absolute inset-x-0 bottom-0 h-[2px] bg-ink/10"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div className="h-full bg-accent transition-[width] duration-300 ease-out" style={{ width: `${progress}%` }} />
      </div>
    </header>
  );
}
