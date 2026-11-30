import { useCallback, useEffect, useRef, useState } from 'react';
import { useAmbientSettings } from '../../hooks/useAmbientSettings';
import { useAppearance } from '../../hooks/useAppearance';
import { useAuth } from '../../hooks/useAuth';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useReadingProgress } from '../../hooks/useReadingProgress';
import type { BookRecord } from '../../types/book';
import { toRoman } from '../../utils/libraryLogic';
import { readJsonStorage, writeJsonStorage } from '../../utils/storageHelpers';
import { BookmarksPanel } from './BookmarksPanel';
import { FlipBook, type FlipBookHandle } from './FlipBook';
import { ReaderBottomBar } from './ReaderBottomBar';
import { ReaderSettingsPanel } from './ReaderSettingsPanel';
import { ReaderToolbar } from './ReaderToolbar';
import {
  defaultSurfaceForEnvironment,
  environmentForSurface,
  ReadingEnvironment,
  type ReaderSurfaceTheme,
} from './ReadingEnvironment';

interface BookReaderProps {
  book: BookRecord;
  allBooks: BookRecord[];
  onToggleFavorite: (bookId: string) => Promise<void>;
  onBookProgressPatched: (updated: BookRecord) => void;
}

const SINGLE_PAGE_PDF_KEY = 'af_reader_single_page_pdf';
const SINGLE_PAGE_CURATED_KEY = 'af_reader_single_page_curated';
const READER_SURFACE_KEY = 'af_reader_surface';

type Panel = 'none' | 'settings' | 'bookmarks';

export function BookReader({
  book,
  allBooks,
  onToggleFavorite,
  onBookProgressPatched,
}: BookReaderProps) {
  const { user } = useAuth();
  const { preferences, setEnvironment, setSoundEnabled, setPageTurnPhysics } = useAmbientSettings();
  const { appearance, update: updateAppearance } = useAppearance();
  const { bookmarks, saveBookmark, removeBookmark } = useBookmarks(book.bookId);
  const { recordPagesViewed } = useReadingProgress(allBooks);
  const isNarrow = useMediaQuery('(max-width: 767px)');

  const flipBookRef = useRef<FlipBookHandle | null>(null);
  const latestBookRef = useRef(book);
  latestBookRef.current = book;

  const isPdf = book.sourceType === 'pdf' || book.sourceType === 'cbz';
  const singlePageKey = isPdf ? SINGLE_PAGE_PDF_KEY : SINGLE_PAGE_CURATED_KEY;

  const [currentFolio, setCurrentFolio] = useState(Math.max(1, book.currentPage || 1));
  const [isFrontCover, setIsFrontCover] = useState(false);
  const [isBackCover, setIsBackCover] = useState(false);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(isPdf ? 'portrait' : 'landscape');
  const [zoomed, setZoomed] = useState(preferences.defaultZoom > 1);
  const [panel, setPanel] = useState<Panel>('none');

  // Full screen
  const canFullscreen = typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);
  const [isFullscreen, setIsFullscreen] = useState(false);
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    };
  }, []);
  const toggleFullscreen = useCallback(() => {
    if (!canFullscreen) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    } else {
      void document.documentElement.requestFullscreen().catch(() => undefined);
    }
  }, [canFullscreen]);

  // Use the exact surface last picked in the reader, unless the default
  // environment was changed in Settings since then.
  const [surfaceTheme, setSurfaceTheme] = useState<ReaderSurfaceTheme>(() => {
    const stored = readJsonStorage<ReaderSurfaceTheme | null>(READER_SURFACE_KEY, null);
    return stored && environmentForSurface(stored) === preferences.environment
      ? stored
      : defaultSurfaceForEnvironment(preferences.environment);
  });

  const [singlePagePref, setSinglePagePref] = useState<boolean>(() =>
    readJsonStorage<boolean>(singlePageKey, isPdf)
  );
  // Phones always render a single page (StPageFlip portrait mode); forcing
  // "single" geometry there would overflow the viewport.
  const singlePage = isNarrow ? false : singlePagePref;

  useEffect(() => {
    setSinglePagePref(readJsonStorage<boolean>(singlePageKey, isPdf));
  }, [book.bookId, singlePageKey, isPdf]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (panel !== 'none') return;
      if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        toggleFullscreen();
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        flipBookRef.current?.flipNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        flipBookRef.current?.flipPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [panel, toggleFullscreen]);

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
        const res = await recordPagesViewed(latestBookRef.current, info.visiblePages);
        if (res?.updatedBook) onBookProgressPatched(res.updatedBook);
      }
    },
    [recordPagesViewed, onBookProgressPatched]
  );

  const currentBookmark = bookmarks.find((b) => b.pageNumber === currentFolio);

  const handleToggleBookmark = async () => {
    if (currentBookmark) {
      await removeBookmark(currentBookmark.bookmarkId);
    } else {
      await saveBookmark(book.bookId, currentFolio, `Page ${currentFolio} · Fol. ${toRoman(currentFolio)}`);
    }
  };

  const handleSelectSurface = async (next: ReaderSurfaceTheme) => {
    setSurfaceTheme(next);
    writeJsonStorage(READER_SURFACE_KEY, next);
    await setEnvironment(environmentForSurface(next));
  };

  const handleSetSinglePage = (next: boolean) => {
    setSinglePagePref(next);
    writeJsonStorage(singlePageKey, next);
  };

  const pageLabel = isFrontCover
    ? 'Front cover'
    : isBackCover
      ? 'Back cover'
      : orientation === 'landscape' && !singlePage && currentFolio < book.totalPages
        ? `Pages ${currentFolio}–${currentFolio + 1} of ${book.totalPages}`
        : `Page ${currentFolio} of ${book.totalPages}`;

  const zoomScale = zoomed ? (preferences.defaultZoom >= 1.5 ? 1.35 : 1.22) : 1;
  const showSpreadSpine = !singlePage && orientation === 'landscape' && !isFrontCover && !isBackCover;
  const togglePanel = (p: Panel) => setPanel((cur) => (cur === p ? 'none' : p));

  return (
    <ReadingEnvironment surfaceTheme={surfaceTheme}>
      <ReaderToolbar
        book={book}
        pageLabel={pageLabel}
        isFavorite={book.favorite}
        isBookmarked={Boolean(currentBookmark)}
        bookmarkCount={bookmarks.length}
        bookmarksOpen={panel === 'bookmarks'}
        settingsOpen={panel === 'settings'}
        progress={
          isFrontCover ? 0 : isBackCover ? 100 : Math.min(100, (currentFolio / Math.max(1, book.totalPages)) * 100)
        }
        canFullscreen={canFullscreen}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        onToggleFavorite={() => void onToggleFavorite(book.bookId)}
        onToggleBookmark={() => void handleToggleBookmark()}
        onToggleBookmarks={() => togglePanel('bookmarks')}
        onToggleSettings={() => togglePanel('settings')}
      />

      <main className="relative w-full flex-1 flex flex-col items-center justify-center py-3 sm:py-6">
        <section
          aria-label={`Reading ${book.title}`}
          className={`relative w-full mx-auto max-w-[1280px] ${
            zoomed ? 'overflow-x-auto' : ''
          }`}
        >
          <div
            className="relative w-fit max-w-full mx-auto sm:rounded-2xl sm:bg-card sm:border sm:border-line/80 sm:p-3 sm:shadow-card transition-transform duration-300"
            style={{
              transform: zoomScale !== 1 ? `scale(${zoomScale})` : undefined,
              transformOrigin: 'top center',
              marginBottom: zoomed ? '140px' : undefined,
            }}
          >
            <div className="relative rounded-lg overflow-hidden shadow-[0_12px_32px_-14px_rgba(0,0,0,0.45)] sm:shadow-none">
              <FlipBook
                ref={flipBookRef}
                book={book}
                ownerId={book.ownerId || user?.uid || 'guest'}
                initialFolio={book.currentPage || 1}
                zoom={zoomed ? 1.5 : 1}
                singlePage={singlePage}
                pageTexture={appearance.pageTexture}
                textureIntensity={appearance.pageTextureIntensity}
                pageTurnPhysics={preferences.pageTurnPhysics}
                onFlipIndexChange={handleFlipIndexChange}
              />
              {showSpreadSpine && (
                <div
                  className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-10 spine-crease-overlay pointer-events-none z-10"
                  aria-hidden="true"
                />
              )}
            </div>
          </div>
        </section>
        <p className="hidden md:block mt-4 font-label text-[11px] text-ink-3">
          Tip: ← → to turn pages · F for full screen
        </p>
      </main>

      <ReaderBottomBar
        currentPage={currentFolio}
        totalPages={book.totalPages}
        canPrev={!isFrontCover}
        canNext={!isBackCover}
        onPrev={() => flipBookRef.current?.flipPrev()}
        onNext={() => flipBookRef.current?.flipNext()}
        onSelectPage={(p) => flipBookRef.current?.goToFolio(p)}
      />

      <ReaderSettingsPanel
        open={panel === 'settings'}
        onClose={() => setPanel('none')}
        isNarrow={isNarrow}
        singlePage={singlePagePref}
        onSetSinglePage={handleSetSinglePage}
        surfaceTheme={surfaceTheme}
        onSelectSurface={(t) => void handleSelectSurface(t)}
        pageTexture={appearance.pageTexture}
        onSelectTexture={(t) => updateAppearance({ pageTexture: t })}
        textureIntensity={appearance.pageTextureIntensity}
        onTextureIntensity={(v) => updateAppearance({ pageTextureIntensity: v })}
        zoomed={zoomed}
        onSetZoom={setZoomed}
        soundEnabled={preferences.soundEnabled}
        onToggleSound={() => void setSoundEnabled(!preferences.soundEnabled)}
        pageTurnPhysics={preferences.pageTurnPhysics}
        onTogglePhysics={() => void setPageTurnPhysics(!preferences.pageTurnPhysics)}
      />

      <BookmarksPanel
        open={panel === 'bookmarks'}
        onClose={() => setPanel('none')}
        currentPage={currentFolio}
        bookmarks={bookmarks}
        isCurrentBookmarked={Boolean(currentBookmark)}
        onToggleCurrent={() => void handleToggleBookmark()}
        onRemove={(id) => void removeBookmark(id)}
        onJump={(p) => flipBookRef.current?.goToFolio(p)}
      />
    </ReadingEnvironment>
  );
}
