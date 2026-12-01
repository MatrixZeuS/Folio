import type { BookRecord, CollectionFilter, PdfUploadMetadata, SortOption } from '../types/book';
import type { ReadingHistoryEntry, ReadingStatistics } from '../types/reading';

export const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB

export function toRoman(num: number): string {
  const n = Math.floor(num);
  if (n <= 0) return 'I';
  if (n >= 4000) return String(n);
  const map: Array<[number, string]> = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let rem = n;
  let out = '';
  for (const [val, sym] of map) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'V.S.';
  if (parts.length === 1) return `${parts[0][0].toUpperCase()}.`;
  return `${parts[0][0].toUpperCase()}.${parts[parts.length - 1][0].toUpperCase()}.`;
}

export function filterAndSortBooks(
  books: BookRecord[],
  options: {
    query: string;
    filter: CollectionFilter;
    sort: SortOption;
  }
): BookRecord[] {
  const q = options.query.trim().toLowerCase();

  const filtered = books.filter((book) => {
    if (options.filter === 'curated' && book.sourceType !== 'curated') return false;
    if (options.filter === 'personal' && !isUploadedBook(book)) return false;
    if (options.filter === 'favorites' && !book.favorite) return false;

    if (!q) return true;
    return (
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      (book.genre?.toLowerCase().includes(q) ?? false) ||
      (book.publicationYear?.toLowerCase().includes(q) ?? false)
    );
  });

  return [...filtered].sort((a, b) => {
    if (options.sort === 'alphabetical') {
      return a.title.localeCompare(b.title);
    }
    if (options.sort === 'recent-added') {
      return (b.dateAdded || '').localeCompare(a.dateAdded || '');
    }
    // recent-read
    const aTime = a.lastOpened || a.dateAdded || '';
    const bTime = b.lastOpened || b.dateAdded || '';
    return bTime.localeCompare(aTime);
  });
}

export interface ProgressCalculationInput {
  currentPage: number;
  highestPageReached: number;
  visitedPages: number[];
  newPagesViewed: number[];
  totalPages: number;
}

export interface ProgressCalculationResult {
  nextCurrentPage: number;
  nextHighestPage: number;
  nextVisitedPages: number[];
  newlyReadDelta: number;
  completed: boolean;
}

export function computeReadingProgressUpdate(
  input: ProgressCalculationInput
): ProgressCalculationResult {
  const total = Math.max(1, input.totalPages);
  const visitedSet = new Set(
    input.visitedPages.filter((p) => Number.isInteger(p) && p >= 1 && p <= total)
  );
  let newlyReadDelta = 0;

  let latestPage = input.currentPage;
  for (const rawPage of input.newPagesViewed) {
    const p = Math.max(1, Math.min(total, Math.floor(rawPage)));
    latestPage = p;
    if (!visitedSet.has(p)) {
      visitedSet.add(p);
      newlyReadDelta += 1;
    }
  }

  const nextHighestPage = Math.max(input.highestPageReached, latestPage);
  const completed = nextHighestPage >= total;

  return {
    nextCurrentPage: latestPage,
    nextHighestPage,
    nextVisitedPages: Array.from(visitedSet).sort((a, b) => a - b),
    newlyReadDelta,
    completed,
  };
}

export function deriveReadingStatistics(
  books: BookRecord[],
  history: ReadingHistoryEntry[],
  storedTotalPagesRead?: number
): ReadingStatistics {
  const openedBooks = books.filter((b) => Boolean(b.lastOpened) && b.highestPageReached > 0);
  const completedBooks = books.filter((b) => b.completed);
  const currentlyReading = openedBooks.filter((b) => !b.completed).length;

  const historyPagesSum = history.reduce((acc, entry) => acc + Math.max(0, entry.pagesRead || 0), 0);
  const highestPagesSum = books.reduce(
    (acc, b) => acc + Math.max(0, b.highestPageReached || 0),
    0
  );

  const totalPagesRead = Math.max(
    storedTotalPagesRead ?? 0,
    historyPagesSum,
    highestPagesSum
  );

  return {
    totalPagesRead,
    booksOpened: openedBooks.length,
    booksCompleted: completedBooks.length,
    currentlyReading,
  };
}

export function validatePdfFile(file: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  const lowerName = file.name.toLowerCase();
  const isPdfMime = file.type === 'application/pdf' || file.type === 'application/x-pdf';
  const hasPdfExt = lowerName.endsWith('.pdf');

  if (!isPdfMime && !hasPdfExt) {
    return {
      valid: false,
      error: 'Only archival PDF manuscripts (.pdf) may be bound into a volume.',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected manuscript appears to be empty (0 bytes).',
    };
  }
  if (file.size > MAX_PDF_BYTES) {
    return {
      valid: false,
      error: 'Manuscript exceeds the 50 MB archival binding limit.',
    };
  }
  return { valid: true };
}

/** True for books the user uploaded (PDF or CBZ). */
export function isUploadedBook(book: { sourceType: string }): boolean {
  return book.sourceType === 'pdf' || book.sourceType === 'cbz';
}

export const MAX_CBZ_BYTES = 300 * 1024 * 1024;

/** Validate an uploaded PDF or CBZ file and report which format it is. */
export function validateUploadFile(file: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; format?: 'pdf' | 'cbz'; error?: string } {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.cbz') || file.type === 'application/vnd.comicbook+zip' || file.type === 'application/x-cbz') {
    if (file.size <= 0) return { valid: false, error: 'The selected file appears to be empty.' };
    if (file.size > MAX_CBZ_BYTES) return { valid: false, error: 'Comic archives can be up to 300 MB.' };
    return { valid: true, format: 'cbz' };
  }
  const pdf = validatePdfFile(file);
  if (!pdf.valid) {
    return {
      valid: false,
      error: pdf.error?.startsWith('Only') ? 'Choose a PDF (.pdf) or comic book archive (.cbz).' : pdf.error,
    };
  }
  return { valid: true, format: 'pdf' };
}

export function validateBookMetadata(
  metadata: PdfUploadMetadata
): { valid: boolean; error?: string; sanitized: PdfUploadMetadata } {
  const title = metadata.title.trim().slice(0, 200);
  const author = metadata.author.trim().slice(0, 150);
  const description = metadata.description.trim().slice(0, 1000);

  if (!title) {
    return {
      valid: false,
      error: 'Please enter a volume title before binding.',
      sanitized: { ...metadata, title, author, description },
    };
  }
  if (!author) {
    return {
      valid: false,
      error: 'Please enter an author or compiler name.',
      sanitized: { ...metadata, title, author, description },
    };
  }

  return {
    valid: true,
    sanitized: {
      title,
      author,
      description,
      coverColor: metadata.coverColor,
    },
  };
}

export function computeLazyPageWindow(
  currentPage: number,
  totalPages: number,
  buffer = 3
): number[] {
  if (totalPages <= 0) return [];
  const clamped = Math.max(1, Math.min(totalPages, Math.floor(currentPage)));
  const start = Math.max(1, clamped - buffer);
  const end = Math.min(totalPages, clamped + buffer);
  const pages: number[] = [];
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  return pages;
}

export function orderPagesFromCenter(pages: number[], centerPage: number): number[] {
  return [...pages].sort((a, b) => {
    const da = Math.abs(a - centerPage);
    const db = Math.abs(b - centerPage);
    if (da !== db) return da - db;
    // Prefer forward pages before backward pages at equal distance
    return b - a;
  });
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  message?: string;
} {
  if (password.length < 8) {
    return { valid: false, message: 'Passphrase must contain at least 8 characters.' };
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return {
      valid: false,
      message: 'Passphrase must include both letters and at least one numeral.',
    };
  }
  return { valid: true };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatBookDisplayTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) return 'Untitled Volume';
  // If user/filename is entirely lowercase, format nicely in title case for display
  if (trimmed === trimmed.toLowerCase() && /[a-z]/.test(trimmed)) {
    const minorWords = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'via', 'with']);
    return trimmed
      .split(/\s+/)
      .map((word, idx) => {
        if (idx > 0 && minorWords.has(word)) return word;
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ');
  }
  return trimmed;
}

export interface ReaderPageGeometry {
  width: number;
  height: number;
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
}

export function computeReaderPageGeometry(params: {
  aspectRatio: number;
  singlePage: boolean;
  /** Width (px) the book is allowed to occupy so it fits the viewport height. */
  fitWidth?: number;
}): ReaderPageGeometry {
  const rawAspect = Number.isFinite(params.aspectRatio) && params.aspectRatio > 0
    ? params.aspectRatio
    : 0.75;
  const clampedAspect = Math.max(0.65, Math.min(1.5, rawAspect));

  if (params.singlePage) {
    const width = 660;
    const height = Math.round(width / clampedAspect);
    const computedMinWidth = params.fitWidth
      ? Math.max(300, Math.ceil(params.fitWidth * 0.68) + 16)
      : 480;
    return {
      width,
      height,
      // Keep minWidth above half the zoomed container so StPageFlip stays in single-page portrait mode
      minWidth: computedMinWidth,
      maxWidth: 1480,
      minHeight: 340,
      maxHeight: 1400,
    };
  }

  const width = 520;
  const height = Math.round(width / clampedAspect);
  return {
    width,
    height,
    minWidth: 270,
    maxWidth: 900,
    minHeight: 340,
    maxHeight: 1200,
  };
}

export function buildFirebaseConsoleAuthUrl(
  projectId: string | null | undefined,
  tab: 'settings' | 'providers' = 'settings'
): string | null {
  const clean = (projectId || '').trim();
  if (!clean || clean === 'remixed-project-id' || !/^[a-z0-9-]+$/i.test(clean)) {
    return null;
  }
  return `https://console.firebase.google.com/project/${clean}/authentication/${tab}`;
}

export function extractAuthErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const candidate = (err as { code?: unknown }).code;
  return typeof candidate === 'string' && candidate.trim() ? candidate.trim() : undefined;
}

export function consolidateHistoryByBook(
  history: ReadingHistoryEntry[],
  books: BookRecord[]
): ReadingHistoryEntry[] {
  const bookMap = new Map(books.map((b) => [b.bookId, b]));
  const byBook = new Map<string, ReadingHistoryEntry>();

  for (const entry of history) {
    if (!entry.bookId) continue;
    const existing = byBook.get(entry.bookId);
    const linkedBook = bookMap.get(entry.bookId);

    if (!existing) {
      byBook.set(entry.bookId, {
        ...entry,
        bookTitle: linkedBook?.title || entry.bookTitle,
        totalPages: Math.max(1, linkedBook?.totalPages || entry.totalPages || 1),
        pageNumber:
          linkedBook && linkedBook.currentPage > 0
            ? linkedBook.currentPage
            : Math.max(1, entry.pageNumber || 1),
      });
      continue;
    }

    const entryTime = entry.timestamp || '';
    const existingTime = existing.timestamp || '';
    const isNewer =
      entryTime > existingTime ||
      (entryTime === existingTime && entry.pageNumber > existing.pageNumber);

    const nextTimestamp = isNewer ? entryTime : existingTime;
    const nextPage =
      linkedBook && linkedBook.currentPage > 0
        ? linkedBook.currentPage
        : isNewer
          ? Math.max(1, entry.pageNumber || 1)
          : existing.pageNumber;

    byBook.set(entry.bookId, {
      ...existing,
      historyId: isNewer ? entry.historyId : existing.historyId,
      bookTitle: linkedBook?.title || (isNewer ? entry.bookTitle : existing.bookTitle),
      pageNumber: nextPage,
      pagesRead: (existing.pagesRead || 0) + Math.max(0, entry.pagesRead || 0),
      totalPages: Math.max(1, linkedBook?.totalPages || entry.totalPages || existing.totalPages || 1),
      timestamp: nextTimestamp,
    });
  }

  return Array.from(byBook.values()).sort((a, b) =>
    (b.timestamp || '').localeCompare(a.timestamp || '')
  );
}
