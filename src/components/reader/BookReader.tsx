import { useCallback, useEffect, useRef, useState } from 'react';
import { useAmbientSettings } from '../../hooks/useAmbientSettings';
import { useAuth } from '../../hooks/useAuth';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useReadingProgress } from '../../hooks/useReadingProgress';
import type { BookRecord } from '../../types/book';
import { toRoman } from '../../utils/libraryLogic';
import { readJsonStorage, writeJsonStorage } from '../../utils/storageHelpers';
import { FlipBook, type FlipBookHandle } from './FlipBook';
import { PageScrubber } from './PageScrubber';
import { ReaderControls } from './ReaderControls';
import { ReaderToolbar } from './ReaderToolbar';
import {
  defaultSurfaceForEnvironment,
  environmentForSurface,
  isDarkReaderSurface,
  ReadingEnvironment,
  type ReaderSurfaceTheme,
} from './ReadingEnvironment';
import { RibbonBookmark } from './RibbonBookmark';

interface BookReaderProps {
  book: BookRecord;
  allBooks: BookRecord[];
  onToggleFavorite: (bookId: string) => Promise<void>;
  onBookProgressPatched: (updated: BookRecord) => void;
}

const SINGLE_PAGE_PDF_KEY = 'af_reader_single_page_pdf';
const SINGLE_PAGE_CURATED_KEY = 'af_reader_single_page_curated';
const PAPER_TEXTURE_KEY = 'af_reader_paper_texture';
const READER_SURFACE_KEY = 'af_reader_surface';

export function BookReader({
  book,
  allBooks,
  onToggleFavorite,
  onBookProgressPatched,
}: BookReaderProps) {
  const { user } = useAuth();
  const { preferences, setEnvironment, setSoundEnabled } = useAmbientSettings();
  const { bookmarks, saveBookmark, removeBookmark } = useBookmarks(book.bookId);
  const { recordPagesViewed } = useReadingProgress(allBooks);

  const flipBookRef = useRef<FlipBookHandle | null>(null);
  const latestBookRef = useRef(book);
  latestBookRef.current = book;

  const isPdf = book.sourceType === 'pdf';

  const [currentFolio, setCurrentFolio] = useState(
    Math.max(1, book.currentPage || 1)
  );
  const [isFrontCover, setIsFrontCover] = useState(false);
  const [isBackCover, setIsBackCover] = useState(false);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    isPdf ? 'portrait' : 'landscape'
  );
  const [zoomed, setZoomed] = useState(preferences.defaultZoom > 1);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [surfaceTheme, setSurfaceTheme] = useState<ReaderSurfaceTheme>(() =>
    readJsonStorage<ReaderSurfaceTheme>(
      READER_SURFACE_KEY,
      defaultSurfaceForEnvironment(preferences.environment)
    )
  );

  const [singlePage, setSinglePage] = useState<boolean>(() =>
    readJsonStorage<boolean>(
      isPdf ? SINGLE_PAGE_PDF_KEY : SINGLE_PAGE_CURATED_KEY,
      isPdf
    )
  );
  const [paperTexture, setPaperTexture] = useState<boolean>(() =>
    readJsonStorage<boolean>(PAPER_TEXTURE_KEY, true)
  );

  // Sync default layout when navigating between curated and PDF books
  useEffect(() => {
    setSinglePage(
      readJsonStorage<boolean>(
        book.sourceType === 'pdf'
          ? SINGLE_PAGE_PDF_KEY
          : SINGLE_PAGE_CURATED_KEY,
        book.sourceType === 'pdf'
      )
    );
  }, [book.bookId, book.sourceType]);

  // Keyboard navigation (Left/Right arrows)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        flipBookRef.current?.flipNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        flipBookRef.current?.flipPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleFlipIndexChange = useCallback(
    async (info: {
      flipIndex: number;
      folioNumber: number;
      visiblePages: number[];
      isFrontCover: boolean;
      isBackCover: boolean;
      orientation: 'portrait' | 'landscape';
    }) => {
      setCurrentFolio(info.folioNumber);
      setIsFrontCover(info.isFrontCover);
      setIsBackCover(info.isBackCover);
      setOrientation(info.orientation);

      if (info.visiblePages.length > 0) {
        const res = await recordPagesViewed(
          latestBookRef.current,
          info.visiblePages
        );
        if (res?.updatedBook) {
          onBookProgressPatched(res.updatedBook);
        }
      }
    },
    [recordPagesViewed, onBookProgressPatched]
  );

  const currentBookmark = bookmarks.find((b) => b.pageNumber === currentFolio);

  const handleToggleBookmark = async () => {
    if (currentBookmark) {
      await removeBookmark(currentBookmark.bookmarkId);
    } else {
      await saveBookmark(
        book.bookId,
        currentFolio,
        `Folio ${toRoman(currentFolio)}`
      );
    }
  };

  const handleSelectSurfaceTheme = async (nextTheme: ReaderSurfaceTheme) => {
    setSurfaceTheme(nextTheme);
    writeJsonStorage(READER_SURFACE_KEY, nextTheme);
    await setEnvironment(environmentForSurface(nextTheme));
  };

  const handleSetSinglePage = (next: boolean) => {
    setSinglePage(next);
    writeJsonStorage(
      book.sourceType === 'pdf'
        ? SINGLE_PAGE_PDF_KEY
        : SINGLE_PAGE_CURATED_KEY,
      next
    );
  };

  const handleTogglePaperTexture = () => {
    setPaperTexture((prev) => {
      const next = !prev;
      writeJsonStorage(PAPER_TEXTURE_KEY, next);
      return next;
    });
  };

  const coverLabel = isFrontCover
    ? 'Front Cover'
    : isBackCover
      ? 'Back Cover'
      : null;

  const zoomScale = zoomed
    ? preferences.defaultZoom >= 1.5
      ? 1.35
      : 1.22
    : 1;

  const showSpreadSpine =
    !singlePage && orientation === 'landscape' && !isFrontCover && !isBackCover;

  const isDark = isDarkReaderSurface(surfaceTheme);

  return (
    <ReadingEnvironment surfaceTheme={surfaceTheme}>
      <ReaderToolbar
        book={book}
        currentPage={currentFolio}
        coverLabel={coverLabel}
        surfaceTheme={surfaceTheme}
        isFavorite={book.favorite}
        isBookmarked={Boolean(currentBookmark)}
        onToggleFavorite={() => void onToggleFavorite(book.bookId)}
        onToggleBookmark={() => void handleToggleBookmark()}
        onOpenSettings={() => setSettingsOpen((o) => !o)}
      />

      <main className="relative z-10 w-full flex-1 flex flex-col items-center justify-center gap-3 my-1">
        <section
          aria-label="Open Book Reader"
          className={`relative w-full transition-transform duration-300 origin-top ${
            singlePage ? 'max-w-[560px]' : 'max-w-[1040px]'
          } ${zoomed ? 'overflow-x-auto py-3' : ''}`}
        >
          <div
            className={`relative rounded-xl border p-2 sm:p-3.5 shadow-lg transition-transform duration-300 mx-auto ${
              isDark
                ? 'bg-[#272624] border-[#383634]'
                : 'bg-[#FFFFFF] border-[#E6E4E0]/80'
            }`}
            style={{
              transform: `scale(${zoomScale})`,
              transformOrigin: 'top center',
              marginBottom: zoomed ? '140px' : '0px',
            }}
          >
            {/* Crimson/Rose Ribbon Bookmark */}
            <RibbonBookmark
              currentPage={currentFolio}
              bookmarks={bookmarks}
              onSaveBookmark={async (pageNum, label) => {
                await saveBookmark(book.bookId, pageNum, label);
              }}
              onRemoveBookmark={removeBookmark}
              onJumpToPage={(pageNum) => flipBookRef.current?.goToFolio(pageNum)}
            />

            {/* Inner FlipBook Stage */}
            <div className="relative rounded-lg overflow-hidden flex items-stretch">
              <div className="relative flex-1 min-w-0">
                <FlipBook
                  ref={flipBookRef}
                  book={book}
                  ownerId={book.ownerId || user?.uid || 'guest'}
                  initialFolio={book.currentPage || 1}
                  zoom={zoomed ? 1.5 : 1}
                  singlePage={singlePage}
                  paperTexture={paperTexture}
                  pageTurnPhysics={preferences.pageTurnPhysics}
                  onFlipIndexChange={handleFlipIndexChange}
                />

                {/* Subtle central spine gutter shadow in two-page spread view */}
                {showSpreadSpine && (
                  <div
                    className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-10 spine-crease-overlay pointer-events-none z-10"
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        <PageScrubber
          currentPage={currentFolio}
          totalPages={book.totalPages}
          coverLabel={coverLabel}
          canPrev={!isFrontCover}
          canNext={!isBackCover}
          surfaceTheme={surfaceTheme}
          onPrev={() => flipBookRef.current?.flipPrev()}
          onNext={() => flipBookRef.current?.flipNext()}
          onSelectPage={(p) => flipBookRef.current?.goToFolio(p)}
        />
      </main>

      <ReaderControls
        currentPage={currentFolio}
        totalPages={book.totalPages}
        canPrev={!isFrontCover}
        canNext={!isBackCover}
        zoomed={zoomed}
        singlePage={singlePage}
        paperTexture={paperTexture}
        showPaperTextureToggle={isPdf}
        soundEnabled={preferences.soundEnabled}
        surfaceTheme={surfaceTheme}
        settingsOpen={settingsOpen}
        onToggleSettings={() => setSettingsOpen((o) => !o)}
        onCloseSettings={() => setSettingsOpen(false)}
        onPrev={() => flipBookRef.current?.flipPrev()}
        onNext={() => flipBookRef.current?.flipNext()}
        onSetZoom={(nextZoom) => setZoomed(nextZoom)}
        onSetSinglePage={handleSetSinglePage}
        onTogglePaperTexture={handleTogglePaperTexture}
        onSelectSurfaceTheme={(theme) => void handleSelectSurfaceTheme(theme)}
        onToggleSound={() => void setSoundEnabled(!preferences.soundEnabled)}
      />
    </ReadingEnvironment>
  );
}
