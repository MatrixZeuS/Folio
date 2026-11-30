import { Bookmark, Trash2 } from 'lucide-react';
import type { BookmarkRecord } from '../../types/reading';
import { ReaderPanel } from './ReaderPanel';

interface BookmarksPanelProps {
  open: boolean;
  onClose: () => void;
  currentPage: number;
  bookmarks: BookmarkRecord[];
  isCurrentBookmarked: boolean;
  onToggleCurrent: () => void;
  onRemove: (bookmarkId: string) => void;
  onJump: (page: number) => void;
}

export function BookmarksPanel({
  open,
  onClose,
  currentPage,
  bookmarks,
  isCurrentBookmarked,
  onToggleCurrent,
  onRemove,
  onJump,
}: BookmarksPanelProps) {
  const sorted = [...bookmarks].sort((a, b) => a.pageNumber - b.pageNumber);

  return (
    <ReaderPanel open={open} onClose={onClose} title="Bookmarks">
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={onToggleCurrent}
          className={`w-full h-11 rounded-full font-label text-sm font-medium transition-colors cursor-pointer ${
            isCurrentBookmarked
              ? 'bg-accent-soft text-on-accent-soft hover:opacity-90'
              : 'bg-ink text-on-ink hover:opacity-90'
          }`}
        >
          {isCurrentBookmarked ? `Remove bookmark on page ${currentPage}` : `Bookmark page ${currentPage}`}
        </button>

        {sorted.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-chip text-ink-2">
              <Bookmark className="w-5 h-5" aria-hidden="true" />
            </span>
            <p className="font-body text-sm text-ink-2">No bookmarks in this book yet.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {sorted.map((bm) => {
              const active = bm.pageNumber === currentPage;
              return (
                <li
                  key={bm.bookmarkId}
                  className={`flex items-center gap-1 rounded-2xl transition-colors ${
                    active ? 'bg-chip' : 'hover:bg-chip'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onJump(bm.pageNumber);
                      onClose();
                    }}
                    className="flex-1 flex items-center gap-3 px-3 py-2.5 text-left cursor-pointer min-w-0"
                  >
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-card border border-line font-label text-xs font-semibold tabular-nums text-ink shrink-0">
                      {bm.pageNumber}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-title text-sm font-medium text-ink truncate">
                        {bm.label || `Page ${bm.pageNumber}`}
                      </span>
                      {active && <span className="block font-label text-[11px] text-accent">You are here</span>}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(bm.bookmarkId)}
                    aria-label={`Delete bookmark on page ${bm.pageNumber}`}
                    className="w-9 h-9 mr-1.5 inline-flex items-center justify-center rounded-full text-ink-3 hover:text-danger hover:bg-danger-soft transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </ReaderPanel>
  );
}
