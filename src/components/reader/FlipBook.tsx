import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { PageFlip } from 'page-flip';
import { CURATED_BOOK_CONTENT } from '../../data/sampleContent';
import { resolvePdfBytesForBook } from '../../services/pdfService';
import type { TextureId } from '../../hooks/useAppearance';
import type { BookRecord } from '../../types/book';
import { audioEngine } from '../../utils/audioEngine';
import { generateCuratedPageDataUrl } from '../../utils/canvasBookGenerator';
import {
  computeLazyPageWindow,
  computeReaderPageGeometry,
  orderPagesFromCenter,
} from '../../utils/libraryLogic';
import { CbzDocumentRenderer } from '../../utils/cbzReader';
import { PdfDocumentRenderer } from '../../utils/pdfRenderer';

/** Common surface of the PDF and CBZ page renderers. */
interface DocRenderer {
  loadFromBytes(bytes: Uint8Array): Promise<number>;
  getPageAspectRatio(pageNumber?: number): Promise<number>;
  renderPageDataUrl(pageNumber: number, zoom?: number, singlePage?: boolean): Promise<string>;
  destroy(): Promise<void>;
}
import { LoadingState } from '../common/LoadingState';
import {
  createBackHardcoverElement,
  createEndpaperElement,
  createFrontHardcoverElement,
  createInnerFolioSlot,
  type PageDomSlot,
} from './FlipPage';

export interface FlipBookHandle {
  flipNext: () => void;
  flipPrev: () => void;
  goToFolio: (folioNumber: number) => void;
}

interface FlipBookProps {
  book: BookRecord;
  ownerId: string;
  initialFolio: number;
  zoom: number;
  singlePage: boolean;
  pageTexture: TextureId;
  textureIntensity: number;
  pageTurnPhysics: boolean;
  onFlipIndexChange: (params: {
    flipIndex: number;
    folioNumber: number;
    visiblePages: number[];
    isFrontCover: boolean;
    isBackCover: boolean;
    orientation: 'portrait' | 'landscape';
  }) => void;
}

/** Widest the book may be so the whole page fills the viewport comfortably between toolbar and bottom bar. */
function fitWidthFor(aspectRatio: number, singlePage: boolean, zoomed = false): number {
  const isMobile = window.innerWidth < 640;
  const chrome = isMobile ? 136 : 164;
  const availableHeight = Math.max(360, window.innerHeight - chrome);
  const rawWidth = Math.floor(availableHeight * aspectRatio * (singlePage ? 1 : 2));
  const maxViewportWidth = Math.max(280, window.innerWidth - (isMobile ? 16 : 64));
  const maxCap = singlePage ? 1140 : 1240;
  const base = Math.max(260, Math.min(rawWidth, maxViewportWidth, maxCap));
  return zoomed ? Math.round(base * 1.28) : base;
}

export const FlipBook = forwardRef<FlipBookHandle, FlipBookProps>(function FlipBook(
  {
    book,
    ownerId,
    initialFolio,
    zoom,
    singlePage,
    pageTexture,
    textureIntensity,
    pageTurnPhysics,
    onFlipIndexChange,
  },
  ref
) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const pdfRendererRef = useRef<DocRenderer | null>(null);
  const isComic = book.sourceType === 'cbz';
  const isDoc = book.sourceType === 'pdf' || isComic;
  const slotsRef = useRef<Map<number, PageDomSlot>>(new Map());
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const singlePageRef = useRef(singlePage);
  singlePageRef.current = singlePage;

  const curatedTone: 'aged' | 'clean' = pageTexture === 'vintage' ? 'aged' : 'clean';
  const curatedToneRef = useRef(curatedTone);
  curatedToneRef.current = curatedTone;

  const aspectRef = useRef(560 / 760);
  const activeFolioRef = useRef(Math.max(1, initialFolio || 1));

  const callbackRef = useRef(onFlipIndexChange);
  callbackRef.current = onFlipIndexChange;

  const [ready, setReady] = useState(false);
  const [pdfLoadError, setPdfLoadError] = useState<string | null>(null);
  const [effectiveTotalPages, setEffectiveTotalPages] = useState(book.totalPages);
  const [reloadNonce, setReloadNonce] = useState(0);

  // Keep the book fitted to the viewport height & zoom state
  const applySizing = useCallback(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !ready) return;
    const isZoomed = zoomRef.current > 1;
    wrapper.style.width = `${fitWidthFor(aspectRef.current, singlePageRef.current, isZoomed)}px`;
    wrapper.style.maxWidth = isZoomed ? 'none' : '100%';
    try {
      pageFlipRef.current?.update();
    } catch {
      // ignore
    }
  }, [ready]);

  useEffect(() => {
    applySizing();
    window.addEventListener('resize', applySizing);
    return () => window.removeEventListener('resize', applySizing);
  }, [applySizing, zoom]);

  // Reset active folio only when switching to a different book
  useEffect(() => {
    activeFolioRef.current = Math.max(1, initialFolio || 1);
  }, [book.bookId, initialFolio]);

  // Curated pages bake their paper tone into the canvas; repaint them when the
  // tone changes (vintage <-> clean) without tearing down StPageFlip.
  useEffect(() => {
    if (book.sourceType !== 'curated' || !ready) return;
    const sections = CURATED_BOOK_CONTENT[book.bookId] || [];
    for (const [p, slot] of slotsRef.current.entries()) {
      slot.img.src = generateCuratedPageDataUrl({
        bookId: book.bookId,
        pageNumber: p,
        totalPages: effectiveTotalPages,
        bookTitle: book.title,
        section: sections[p - 1] ?? { bodyParagraphs: [`Folio ${p} of ${book.title}.`] },
        tone: curatedTone,
      });
    }
  }, [curatedTone, ready, book.bookId, book.sourceType, book.title, effectiveTotalPages]);

  const renderPdfWindow = useCallback(
    async (centerPage: number, totalPages: number) => {
      const renderer = pdfRendererRef.current;
      if (!renderer || totalPages <= 0) return;

      const activeZoom = zoomRef.current;
      const isSingle = singlePageRef.current;
      const windowPages = orderPagesFromCenter(
        computeLazyPageWindow(centerPage, totalPages, 3),
        centerPage
      );

      // Clear distant slot images outside ±8 window to bound DOM image memory
      for (const [pNum, slot] of slotsRef.current.entries()) {
        if (Math.abs(pNum - centerPage) > 8 && slot.img.src) {
          slot.img.removeAttribute('src');
          slot.img.style.opacity = '0';
          slot.loader.style.display = 'flex';
        }
      }

      for (const p of windowPages) {
        const slot = slotsRef.current.get(p);
        if (!slot) continue;
        slot.errorBox.style.display = 'none';
        try {
          const url = await renderer.renderPageDataUrl(p, activeZoom, isSingle);
          if (pdfRendererRef.current !== renderer) return;
          if (slot.img.src !== url) {
            slot.img.src = url;
          }
          slot.img.style.opacity = '1';
          slot.loader.style.display = 'none';
        } catch {
          if (pdfRendererRef.current !== renderer) return;
          slot.loader.style.display = 'none';
          slot.errorBox.style.display = 'flex';
        }
      }
    },
    []
  );

  // Re-render visible PDF window if zoom increases to 1.5x for sharper text
  useEffect(() => {
    if (!isDoc || !ready) return;
    const pf = pageFlipRef.current;
    if (!pf) return;
    const idx = pf.getCurrentPageIndex();
    const folio = Math.max(1, Math.min(effectiveTotalPages, idx));
    void renderPdfWindow(folio, effectiveTotalPages);
  }, [zoom, book.sourceType, ready, effectiveTotalPages, renderPdfWindow]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let disposed = false;
    setReady(false);
    setPdfLoadError(null);

    const mountFlipBook = async () => {
      // Clear any previous detached host nodes
      wrapper.innerHTML = '';
      slotsRef.current.clear();

      let total = Math.max(1, book.totalPages);
      let pdfRenderer: DocRenderer | null = null;
      let aspectRatio = 560 / 760;

      if (isDoc) {
        try {
          const bytes = await resolvePdfBytesForBook(book, ownerId);
          if (disposed) return;
          pdfRenderer = isComic ? new CbzDocumentRenderer() : new PdfDocumentRenderer();
          const detectedCount = await pdfRenderer.loadFromBytes(bytes);
          if (disposed) {
            await pdfRenderer.destroy();
            return;
          }
          total = Math.max(1, detectedCount);
          aspectRatio = await pdfRenderer.getPageAspectRatio(1);
          if (disposed) {
            await pdfRenderer.destroy();
            return;
          }
          pdfRendererRef.current = pdfRenderer;
        } catch (err) {
          if (!disposed) {
            setPdfLoadError(
              err instanceof Error
                ? err.message
                : 'Unable to open this file.'
            );
          }
          return;
        }
      }

      if (disposed) return;
      setEffectiveTotalPages(total);

      // Canvas text uses web fonts; make sure they are ready before painting pages.
      if (book.sourceType === 'curated' && typeof document !== 'undefined' && document.fonts) {
        try {
          await Promise.race([
            Promise.all([
              document.fonts.load('400 17px "Crimson Text"'),
              document.fonts.load('italic 700 24px "Cormorant Garamond"'),
              document.fonts.load('400 11px "Courier Prime"'),
            ]),
            new Promise((resolve) => setTimeout(resolve, 2500)),
          ]);
        } catch {
          // Fall back to system serif fonts
        }
        if (disposed) return;
      }

      // Pre-render the initial visible PDF spread/folio before building slots and loading StPageFlip
      const startFlipIndex = Math.max(
        1,
        Math.min(total, activeFolioRef.current || 1)
      );
      const preloadedPdfUrls = new Map<number, string>();
      if (isDoc && pdfRenderer) {
        const initialWindow = computeLazyPageWindow(startFlipIndex, total, 1);
        for (const p of initialWindow) {
          if (disposed) return;
          try {
            const url = await pdfRenderer.renderPageDataUrl(
              p,
              zoomRef.current,
              singlePage
            );
            if (url) preloadedPdfUrls.set(p, url);
          } catch {
            // Will surface retry state on slot if needed
          }
        }
      }

      if (disposed) return;

      // Build imperative non-React host container so PageFlip.destroy() removing this.block is safe
      const host = document.createElement('div');
      host.className = 'w-full h-full';
      wrapper.appendChild(host);

      const pageElements: HTMLElement[] = [];
      pageElements.push(createFrontHardcoverElement(book));

      const curatedSections = CURATED_BOOK_CONTENT[book.bookId] || [];

      for (let p = 1; p <= total; p += 1) {
        let initialSrc: string | undefined;
        if (book.sourceType === 'curated') {
          const section = curatedSections[p - 1] ?? {
            bodyParagraphs: [`Folio ${p} of ${book.title}.`],
          };
          initialSrc = generateCuratedPageDataUrl({
            bookId: book.bookId,
            pageNumber: p,
            totalPages: total,
            bookTitle: book.title,
            section,
            tone: curatedToneRef.current,
          });
        } else {
          initialSrc = preloadedPdfUrls.get(p);
        }

        const slot = createInnerFolioSlot(p, initialSrc, {
          isPdf: isDoc,
          isComic,
          singlePage,
        });
        if (isDoc) {
          slot.retryBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            void renderPdfWindow(p, total);
          });
        }
        slotsRef.current.set(p, slot);
        pageElements.push(slot.root);
      }

      // With showCover=true, an even total element count guarantees Back Cover sits on the outside back
      if (total % 2 === 1) {
        pageElements.push(createEndpaperElement());
      }

      const backCoverIndex = pageElements.length;
      pageElements.push(createBackHardcoverElement(book));

      const isZoomed = zoomRef.current > 1;
      const baseFitWidth = fitWidthFor(aspectRatio, singlePage, false);
      const fitWidth = isZoomed ? Math.round(baseFitWidth * 1.28) : baseFitWidth;
      aspectRef.current = aspectRatio;
      wrapper.style.width = `${fitWidth}px`;
      wrapper.style.maxWidth = isZoomed ? 'none' : '100%';
      const geometry = computeReaderPageGeometry({ aspectRatio, singlePage, fitWidth: baseFitWidth });

      const pf = new PageFlip(host, {
        width: geometry.width,
        height: geometry.height,
        size: 'stretch',
        minWidth: geometry.minWidth,
        maxWidth: geometry.maxWidth,
        minHeight: geometry.minHeight,
        maxHeight: geometry.maxHeight,
        drawShadow: true,
        maxShadowOpacity: 0.52,
        showCover: true,
        usePortrait: true,
        mobileScrollSupport: false,
        flippingTime: pageTurnPhysics ? 820 : 120,
        startPage: startFlipIndex,
        showPageCorners: true,
      });

      pageFlipRef.current = pf;

      const emitIndex = (flipIndex: number, playAudio: boolean) => {
        if (disposed) return;
        const orientation =
          pf.getOrientation() || (singlePage ? 'portrait' : 'landscape');
        const isFrontCover = flipIndex === 0;
        const isBackCover = flipIndex >= backCoverIndex;
        const folioNumber = isFrontCover
          ? 1
          : isBackCover
            ? total
            : Math.min(total, flipIndex);

        activeFolioRef.current = folioNumber;

        const visiblePages: number[] = [];
        if (!isFrontCover && !isBackCover) {
          visiblePages.push(folioNumber);
          if (orientation === 'landscape' && folioNumber + 1 <= total) {
            visiblePages.push(folioNumber + 1);
          }
        }

        if (playAudio) {
          if (isFrontCover || isBackCover) {
            audioEngine.playHardcoverThud();
          } else {
            audioEngine.playPageFlip();
          }
        }

        if (isDoc) {
          void renderPdfWindow(folioNumber, total);
        }

        callbackRef.current({
          flipIndex,
          folioNumber,
          visiblePages,
          isFrontCover,
          isBackCover,
          orientation,
        });
      };

      pf.on('flip', (ev) => {
        emitIndex(Number(ev.data) || 0, true);
      });

      pf.on('changeState', (ev) => {
        if (ev.data === 'user_fold') {
          audioEngine.playPaperRustle();
        }
      });

      pf.on('changeOrientation', () => {
        emitIndex(pf.getCurrentPageIndex(), false);
      });

      pf.loadFromHTML(pageElements);

      if (!disposed) {
        setReady(true);
        emitIndex(startFlipIndex, false);
      }
    };

    void mountFlipBook();

    return () => {
      disposed = true;
      if (pageFlipRef.current) {
        try {
          pageFlipRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        pageFlipRef.current = null;
      }
      if (pdfRendererRef.current) {
        void pdfRendererRef.current.destroy();
        pdfRendererRef.current = null;
      }
      slotsRef.current.clear();
      wrapper.innerHTML = '';
    };
    // Intentionally re-initialize only when book identity, physics mode, layout mode, or manual retry changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.bookId, ownerId, pageTurnPhysics, singlePage, reloadNonce]);

  useImperativeHandle(
    ref,
    () => ({
      flipNext: () => {
        pageFlipRef.current?.flipNext('top');
      },
      flipPrev: () => {
        pageFlipRef.current?.flipPrev('top');
      },
      goToFolio: (folioNumber: number) => {
        const pf = pageFlipRef.current;
        if (!pf) return;
        const target = Math.max(1, Math.min(effectiveTotalPages, folioNumber));
        if (pageTurnPhysics) {
          pf.flip(target, 'top');
        } else {
          pf.turnToPage(target);
        }
      },
    }),
    [effectiveTotalPages, pageTurnPhysics]
  );

  if (pdfLoadError) {
    return (
      <div className="w-full min-h-[420px] flex flex-col items-center justify-center gap-4 p-8 text-center bg-card rounded-xl border border-line">
        <p className="font-headline text-2xl font-semibold text-ink">
          This file couldn't be opened
        </p>
        <p className="font-body text-sm text-ink-2 max-w-md">{pdfLoadError}</p>
        <button
          type="button"
          onClick={() => setReloadNonce((n) => n + 1)}
          className="px-6 py-2.5 rounded-full bg-ink text-on-ink font-label text-xs font-medium hover:opacity-90 cursor-pointer"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div
      className="relative w-full flex items-center justify-center"
      data-reader-layout={singlePage ? 'single' : 'spread'}
      data-page-texture={isComic ? 'none' : pageTexture}
      style={{
        ['--page-texture-opacity' as string]: String(textureIntensity / 100),
        minWidth: ready ? undefined : 'min(100%, 520px)',
      }}
    >
      {!ready && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-paper/90 rounded-lg">
          <LoadingState
            message={
              isDoc
                ? 'Preparing pages…'
                : 'Opening book...'
            }
          />
        </div>
      )}

      {/* Dedicated non-React mount host for StPageFlip */}
      <div
        ref={wrapperRef}
        className={`w-full mx-auto select-none ${
          singlePage ? 'folio-single-host' : ''
        }`}
        style={!ready ? { minHeight: singlePage ? '360px' : '420px' } : undefined}
      />
    </div>
  );
});
