import { Bookmark, BookmarkCheck, ChevronLeft, Heart, List, Maximize, Minimize, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BookRecord } from '../../types/book';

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
  'relative inline-flex items-center justify-center w-10 h-10 rounded-full text-ink-2 hover:bg-chip hover:text-ink transition-colors cursor-pointer aria-[expanded=true]:bg-chip aria-[expanded=true]:text-ink';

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
  return (
    <header className="sticky top-0 z-30 -mx-3 sm:-mx-6 px-2 sm:px-6 bg-paper/85 backdrop-blur-md">
      <div className="max-w-5xl mx-auto h-14 sm:h-16 flex items-center gap-2">
        <Link
          to="/library"
          aria-label="Back to library"
          className="inline-flex items-center gap-1 h-10 pl-2 pr-2 sm:pr-4 rounded-full text-ink hover:bg-chip transition-colors shrink-0 font-label text-sm font-medium"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          <span className="hidden sm:inline">Library</span>
        </Link>

        <div className="flex-1 min-w-0 text-center px-1">
          <p className="font-title text-sm font-semibold text-ink truncate">{book.title}</p>
          <p className="font-label text-[11px] text-ink-3 tabular-nums truncate">{pageLabel}</p>
        </div>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
            aria-pressed={isFavorite}
            className={`${iconBtn} hidden min-[400px]:inline-flex`}
          >
            <Heart className={`w-[18px] h-[18px] ${isFavorite ? 'text-accent fill-accent' : ''}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? 'Remove bookmark from this page' : 'Bookmark this page'}
            aria-pressed={isBookmarked}
            className={iconBtn}
          >
            {isBookmarked ? (
              <BookmarkCheck className="w-[18px] h-[18px] text-accent fill-accent/20" aria-hidden="true" />
            ) : (
              <Bookmark className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleBookmarks}
            aria-label={`Saved bookmarks (${bookmarkCount})`}
            aria-expanded={bookmarksOpen}
            className={iconBtn}
          >
            <List className="w-[18px] h-[18px]" aria-hidden="true" />
            {bookmarkCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-accent text-white font-label text-[10px] leading-4 tabular-nums">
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
            <SlidersHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
          {canFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit full screen (F)' : 'Full screen (F)'}
              aria-pressed={isFullscreen}
              title={isFullscreen ? 'Exit full screen (F)' : 'Full screen (F)'}
              className={iconBtn}
            >
              {isFullscreen ? (
                <Minimize className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <Maximize className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
      {/* Reading progress */}
      <div
        className="absolute inset-x-0 bottom-0 h-[3px] bg-line/70"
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
