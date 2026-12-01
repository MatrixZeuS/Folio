import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type {
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
  RenderTask,
} from 'pdfjs-dist';
import { computeLazyPageWindow } from './libraryLogic';

// Bind exact matching PDF.js worker version via Vite asset URL
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface InspectedPdfResult {
  pageCount: number;
  previewDataUrl: string;
}

const MAX_RENDER_DIM = 2400;
const MAX_CACHE_PAGES = 11;

function getPdfBaseDocumentParams() {
  return {
    cMapUrl: '/pdfjs/cmaps/',
    cMapPacked: true,
    standardFontDataUrl: '/pdfjs/standard_fonts/',
    wasmUrl: '/pdfjs/wasm/',
    iccUrl: '/pdfjs/iccs/',
    isOffscreenCanvasSupported: false,
    verbosity: pdfjsLib.VerbosityLevel.ERRORS,
  };
}

export async function inspectPdfBytes(bytes: Uint8Array): Promise<InspectedPdfResult> {
  const loadingTask = pdfjsLib.getDocument({
    data: bytes.slice(0),
    ...getPdfBaseDocumentParams(),
  });
  const pdfDoc = await loadingTask.promise;

  try {
    const pageCount = pdfDoc.numPages;
    const firstPage = await pdfDoc.getPage(1);
    const viewport = firstPage.getViewport({ scale: 1 });
    const baseWidth = Number.isFinite(viewport.width) && viewport.width > 0 ? viewport.width : 612;
    const targetWidth = 320;
    const scale = targetWidth / baseWidth;
    const scaled = firstPage.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(scaled.width));
    canvas.height = Math.max(1, Math.floor(scaled.height));

    await firstPage.render({
      canvas,
      viewport: scaled,
      background: '#F2E6D0',
    }).promise;

    const previewDataUrl = canvas.toDataURL('image/jpeg', 0.85);
    firstPage.cleanup();
    canvas.width = 0;
    canvas.height = 0;

    return { pageCount, previewDataUrl };
  } finally {
    await pdfDoc.cleanup();
    await loadingTask.destroy();
  }
}

export class PdfDocumentRenderer {
  private loadingTask: PDFDocumentLoadingTask | null = null;
  private pdfDoc: PDFDocumentProxy | null = null;
  private pageCache = new Map<string, string>(); // `${pageNum}@${layout}-${scaleKey}` -> dataUrl
  private activeTasks = new Map<number, RenderTask>();
  private inFlightPromises = new Map<string, Promise<string>>();

  async loadFromBytes(bytes: Uint8Array): Promise<number> {
    await this.destroy();
    const task = pdfjsLib.getDocument({
      data: bytes.slice(0),
      ...getPdfBaseDocumentParams(),
    });
    this.loadingTask = task;
    this.pdfDoc = await task.promise;
    return this.pdfDoc.numPages;
  }

  async loadFromUrl(url: string): Promise<number> {
    await this.destroy();
    const task = pdfjsLib.getDocument({
      url,
      ...getPdfBaseDocumentParams(),
    });
    this.loadingTask = task;
    this.pdfDoc = await task.promise;
    return this.pdfDoc.numPages;
  }

  getPageCount(): number {
    return this.pdfDoc?.numPages ?? 0;
  }

  async getPageAspectRatio(pageNumber = 1): Promise<number> {
    if (!this.pdfDoc) return 612 / 792;
    const safePage = Math.max(1, Math.min(this.pdfDoc.numPages, pageNumber));
    const page = await this.pdfDoc.getPage(safePage);
    try {
      const vp = page.getViewport({ scale: 1 });
      if (
        Number.isFinite(vp.width) &&
        Number.isFinite(vp.height) &&
        vp.width > 0 &&
        vp.height > 0
      ) {
        return vp.width / vp.height;
      }
      return 612 / 792;
    } finally {
      page.cleanup();
    }
  }

  async renderPageDataUrl(
    pageNumber: number,
    zoom = 1,
    singlePage = false
  ): Promise<string> {
    if (!this.pdfDoc) throw new Error('PDF document not loaded');
    if (pageNumber < 1 || pageNumber > this.pdfDoc.numPages) {
      throw new Error(`Invalid PDF page ${pageNumber}`);
    }

    const scaleKey = zoom >= 1.4 ? 'hi' : 'std';
    const layoutKey = singlePage ? '1p' : '2p';
    const cacheKey = `${pageNumber}@${layoutKey}-${scaleKey}`;
    const cached = this.pageCache.get(cacheKey);
    if (cached) {
      // Refresh LRU order
      this.pageCache.delete(cacheKey);
      this.pageCache.set(cacheKey, cached);
      return cached;
    }

    const existingPromise = this.inFlightPromises.get(cacheKey);
    if (existingPromise) return existingPromise;

    const promise = (async () => {
      const pdfDoc = this.pdfDoc;
      if (!pdfDoc) throw new Error('PDF document closed');

      const page = await pdfDoc.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1 });
      const baseWidth =
        Number.isFinite(baseViewport.width) && baseViewport.width > 0
          ? baseViewport.width
          : 612;
      const baseHeight =
        Number.isFinite(baseViewport.height) && baseViewport.height > 0
          ? baseViewport.height
          : 792;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetDisplayWidth = singlePage
        ? zoom >= 1.4
          ? 1440
          : 1080
        : zoom >= 1.4
          ? 920
          : 680;
      let scale = (targetDisplayWidth * dpr) / baseWidth;

      // Cap canvas dimensions to prevent memory exhaustion on large PDFs
      const estW = baseWidth * scale;
      const estH = baseHeight * scale;
      if (estW > MAX_RENDER_DIM || estH > MAX_RENDER_DIM) {
        scale *= MAX_RENDER_DIM / Math.max(estW, estH);
      }

      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));

      const renderTask = page.render({
        canvas,
        viewport,
        background: '#FFFFFF',
      });
      this.activeTasks.set(pageNumber, renderTask);

      try {
        await renderTask.promise;
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

        // Enforce bounded LRU cache
        this.pageCache.set(cacheKey, dataUrl);
        while (this.pageCache.size > MAX_CACHE_PAGES) {
          const oldestKey = this.pageCache.keys().next().value;
          if (oldestKey) this.pageCache.delete(oldestKey);
          else break;
        }
        return dataUrl;
      } finally {
        this.activeTasks.delete(pageNumber);
        page.cleanup();
        canvas.width = 0;
        canvas.height = 0;
      }
    })();

    this.inFlightPromises.set(cacheKey, promise);
    try {
      return await promise;
    } finally {
      this.inFlightPromises.delete(cacheKey);
    }
  }

  async prefetchWindow(
    centerPage: number,
    zoom = 1,
    singlePage = false
  ): Promise<void> {
    if (!this.pdfDoc) return;
    const pages = computeLazyPageWindow(centerPage, this.pdfDoc.numPages, 3);
    for (const p of pages) {
      if (!this.pdfDoc) break;
      const scaleKey = zoom >= 1.4 ? 'hi' : 'std';
      const layoutKey = singlePage ? '1p' : '2p';
      if (!this.pageCache.has(`${p}@${layoutKey}-${scaleKey}`)) {
        try {
          await this.renderPageDataUrl(p, zoom, singlePage);
        } catch {
          // Ignore cancelled renders during rapid flipping
        }
      }
    }
  }

  async destroy(): Promise<void> {
    for (const task of this.activeTasks.values()) {
      try {
        task.cancel();
      } catch {
        // Ignore
      }
    }
    this.activeTasks.clear();
    this.inFlightPromises.clear();
    this.pageCache.clear();
    if (this.pdfDoc) {
      const doc = this.pdfDoc;
      this.pdfDoc = null;
      await doc.cleanup();
    }
    if (this.loadingTask) {
      const task = this.loadingTask;
      this.loadingTask = null;
      await task.destroy();
    }
  }
}
