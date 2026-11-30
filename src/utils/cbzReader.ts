import { unzipSync } from 'fflate';

/**
 * Comic book archive (.cbz) support. A CBZ is a ZIP of page images; pages
 * are ordered by file name using natural sort ("page2" before "page10").
 */

const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;
const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  bmp: 'image/bmp',
};

export interface CbzPage {
  name: string;
  data: Uint8Array;
  mime: string;
}

export function isCbzFileName(name: string): boolean {
  return /\.cbz$/i.test(name);
}

export function extractCbzPages(bytes: Uint8Array): CbzPage[] {
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(bytes, {
      filter: (file) => {
        const base = file.name.split('/').pop() || '';
        return (
          IMAGE_EXT.test(file.name) &&
          !file.name.startsWith('__MACOSX/') &&
          !base.startsWith('.')
        );
      },
    });
  } catch {
    throw new Error('This file is not a valid CBZ (ZIP) archive.');
  }

  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  const pages = Object.keys(entries)
    .sort(collator.compare)
    .map((name) => {
      const ext = (name.split('.').pop() || '').toLowerCase();
      return { name, data: entries[name], mime: MIME[ext] || 'image/jpeg' };
    })
    .filter((p) => p.data.byteLength > 0);

  if (pages.length === 0) {
    throw new Error('No page images were found inside this CBZ archive.');
  }
  return pages;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to decode comic page image.'));
    img.src = url;
  });
}

export async function inspectCbzBytes(
  bytes: Uint8Array
): Promise<{ pageCount: number; previewDataUrl: string }> {
  const pages = extractCbzPages(bytes);
  const first = pages[0];
  const url = URL.createObjectURL(new Blob([first.data as BlobPart], { type: first.mime }));
  try {
    const img = await loadImage(url);
    const targetWidth = 320;
    const scale = targetWidth / Math.max(1, img.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
    const previewDataUrl = canvas.toDataURL('image/jpeg', 0.82);
    canvas.width = 0;
    canvas.height = 0;
    return { pageCount: pages.length, previewDataUrl };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Same surface as PdfDocumentRenderer so the reader can use either. */
export class CbzDocumentRenderer {
  private pages: CbzPage[] = [];
  private urls = new Map<number, string>();

  async loadFromBytes(bytes: Uint8Array): Promise<number> {
    await this.destroy();
    this.pages = extractCbzPages(bytes);
    return this.pages.length;
  }

  getPageCount(): number {
    return this.pages.length;
  }

  private urlFor(pageNumber: number): string {
    const existing = this.urls.get(pageNumber);
    if (existing) return existing;
    const page = this.pages[pageNumber - 1];
    if (!page) throw new Error(`Invalid comic page ${pageNumber}`);
    const url = URL.createObjectURL(new Blob([page.data as BlobPart], { type: page.mime }));
    this.urls.set(pageNumber, url);
    return url;
  }

  async getPageAspectRatio(pageNumber = 1): Promise<number> {
    if (this.pages.length === 0) return 2 / 3;
    try {
      const img = await loadImage(this.urlFor(Math.min(this.pages.length, Math.max(1, pageNumber))));
      return img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 2 / 3;
    } catch {
      return 2 / 3;
    }
  }

  async renderPageDataUrl(pageNumber: number): Promise<string> {
    return this.urlFor(pageNumber);
  }

  async destroy(): Promise<void> {
    for (const url of this.urls.values()) URL.revokeObjectURL(url);
    this.urls.clear();
    this.pages = [];
  }
}
