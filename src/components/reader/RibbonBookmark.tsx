import { useState } from 'react';
import { Bookmark, Trash2, X } from 'lucide-react';
import type { BookmarkRecord } from '../../types/reading';
import { toRoman } from '../../utils/libraryLogic';

interface RibbonBookmarkProps {
  currentPage: number;
  bookmarks: BookmarkRecord[];
  onSaveBookmark: (pageNumber: number, label?: string) => Promise<void>;
  onRemoveBookmark: (bookmarkId: string) => Promise<void>;
  onJumpToPage: (pageNumber: number) => void;
}

export function RibbonBookmark({
  currentPage,
  bookmarks,
  onSaveBookmark,
  onRemoveBookmark,
  onJumpToPage,
}: RibbonBookmarkProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const currentBookmark = bookmarks.find((b) => b.pageNumber === currentPage);
  const hasAnyBookmarks = bookmarks.length > 0;

  const handleToggleCurrent = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (currentBookmark) {
        await onRemoveBookmark(currentBookmark.bookmarkId);
      } else {
        await onSaveBookmark(currentPage, `Folio ${toRoman(currentPage)}`);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative z-30">
      {/* Editorial Silk Ribbon Bookmark */}
      <button
        type="button"
        onClick={() => setDrawerOpen((prev) => !prev)}
        aria-label={
          hasAnyBookmarks
            ? `Open ribbon bookmarks (${bookmarks.length} saved)`
            : 'Open ribbon bookmark drawer'
        }
        aria-expanded={drawerOpen}
        title={
          currentBookmark
            ? `Bookmarked at Folio ${toRoman(currentPage)}`
            : 'Bookmarks'
        }
        className={`absolute -top-2.5 right-6 sm:right-12 w-7 transition-all duration-200 cursor-pointer ribbon-bookmark shadow-md flex items-start justify-center pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83B5E] ${
          currentBookmark
            ? 'h-16 bg-[#B83B5E] text-[#FFFFFF]'
            : hasAnyBookmarks
              ? 'h-14 bg-[#633D26] text-[#FFFFFF]'
              : 'h-11 bg-[#EAE8E4] text-[#595959] hover:h-14 hover:bg-[#171717] hover:text-[#FFFFFF]'
        }`}
      >
        <Bookmark
          className={`w-3.5 h-3.5 ${currentBookmark ? 'fill-current' : ''}`}
          aria-hidden="true"
        />
      </button>

      {drawerOpen && (
        <div
          role="dialog"
          aria-label="Ribbon Bookmarks"
          className="absolute top-12 right-2 sm:right-10 w-72 sm:w-80 rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0] shadow-2xl p-4 flex flex-col gap-3 text-[#171717] z-40"
        >
          <div className="flex items-center justify-between border-b border-[#E6E4E0] pb-2.5">
            <div>
              <span className="font-label text-[11px] font-medium text-[#B83B5E] block">
                Bookmarks
              </span>
              <h3 className="font-headline text-xl font-semibold text-[#171717]">
                Saved Folios ({bookmarks.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close bookmark drawer"
              className="w-7 h-7 rounded-full bg-[#F3F3F3] text-[#171717] hover:bg-[#EAE8E4] flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleToggleCurrent}
            className={`w-full py-2.5 px-4 rounded-full font-label text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
              currentBookmark
                ? 'bg-[#F4DDE4] text-[#3B1C26] hover:opacity-90'
                : 'bg-[#171717] text-[#FFFFFF] hover:opacity-90'
            }`}
          >
            {currentBookmark
              ? `Remove Bookmark on Fol. ${toRoman(currentPage)}`
              : `Bookmark Fol. ${toRoman(currentPage)} (p. ${currentPage})`}
          </button>

          {bookmarks.length === 0 ? (
            <p className="font-body text-xs text-[#595959] py-2 text-center">
              No bookmarks saved in this book yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5 max-h-52 overflow-y-auto pr-1">
              {bookmarks.map((bm) => (
                <li
                  key={bm.bookmarkId}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-colors ${
                    bm.pageNumber === currentPage
                      ? 'bg-[#FAF9F7] border-[#171717]'
                      : 'bg-[#FFFFFF] border-[#E6E4E0] hover:bg-[#FAF9F7]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToPage(bm.pageNumber);
                      setDrawerOpen(false);
                    }}
                    className="flex-1 text-left flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="font-title text-sm font-medium text-[#171717]">
                      {bm.label || `Folio ${toRoman(bm.pageNumber)}`}
                    </span>
                    <span className="font-mono text-xs text-[#B83B5E] tabular-nums">
                      p. {bm.pageNumber}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(bm.bookmarkId)}
                    aria-label={`Delete bookmark on page ${bm.pageNumber}`}
                    className="p-1 text-[#6E6E6E] hover:text-[#BA1A1A] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
