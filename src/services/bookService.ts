import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { buildDefaultCuratedBookRecords } from '../data/curatedBooks';
import type { BookRecord, PdfUploadMetadata } from '../types/book';
import { db, handleFirestoreError, OperationType } from './firebase';
import { deletePdfFromStorage, uploadPdfToStorage } from './storageService';
import {
  deletePdfFromIndexedDb,
  readJsonStorage,
  savePdfToIndexedDb,
  writeJsonStorage,
} from '../utils/storageHelpers';
import { validateBookMetadata } from '../utils/libraryLogic';

const GUEST_BOOKS_KEY = 'af_guest_books';

function makeBookId(prefix = 'vol'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '-');
}

function getGuestBooks(): BookRecord[] {
  const stored = readJsonStorage<BookRecord[] | null>(GUEST_BOOKS_KEY, null);
  if (!stored || stored.length === 0) {
    const defaults = buildDefaultCuratedBookRecords('guest');
    writeJsonStorage(GUEST_BOOKS_KEY, defaults);
    return defaults;
  }
  // Ensure all 4 curated books exist in guest storage
  const map = new Map(stored.map((b) => [b.bookId, b]));
  for (const def of buildDefaultCuratedBookRecords('guest')) {
    if (!map.has(def.bookId)) {
      map.set(def.bookId, def);
    }
  }
  return Array.from(map.values());
}

function saveGuestBooks(books: BookRecord[]): void {
  writeJsonStorage(GUEST_BOOKS_KEY, books);
}

export async function loadUserBooks(uid: string, isGuest: boolean): Promise<BookRecord[]> {
  if (isGuest || !db) {
    return getGuestBooks();
  }

  const booksPath = `users/${uid}/books`;
  try {
    const q = query(collection(db, booksPath), where('ownerId', '==', uid));
    const snap = await getDocs(q);
    const byId = new Map<string, BookRecord>();

    for (const docSnap of snap.docs) {
      const d = docSnap.data();
      byId.set(docSnap.id, {
        bookId: String(d.bookId || docSnap.id),
        ownerId: String(d.ownerId || uid),
        title: String(d.title || 'Untitled Volume'),
        author: String(d.author || 'Unknown'),
        description: d.description ? String(d.description) : undefined,
        publicationYear: d.publicationYear ? String(d.publicationYear) : undefined,
        genre: d.genre ? String(d.genre) : undefined,
        sourceType: d.sourceType === 'pdf' || d.sourceType === 'cbz' ? d.sourceType : 'curated',
        coverColor: (d.coverColor as BookRecord['coverColor']) || 'oxblood',
        coverImage: d.coverImage ? String(d.coverImage) : undefined,
        totalPages: Number(d.totalPages || 1),
        currentPage: Number(d.currentPage || 0),
        highestPageReached: Number(d.highestPageReached || 0),
        favorite: Boolean(d.favorite),
        completed: Boolean(d.completed),
        dateAdded: String(d.dateAdded || new Date().toISOString()),
        lastOpened: String(d.lastOpened || ''),
        storagePath: d.storagePath ? String(d.storagePath) : undefined,
        downloadUrl: d.downloadUrl ? String(d.downloadUrl) : undefined,
        fileName: d.fileName ? String(d.fileName) : undefined,
        fileSize: d.fileSize !== undefined ? Number(d.fileSize) : undefined,
      });
    }

    // Seed missing curated books into user's Firestore library
    const defaults = buildDefaultCuratedBookRecords(uid);
    for (const def of defaults) {
      if (!byId.has(def.bookId)) {
        const docPath = `${booksPath}/${def.bookId}`;
        try {
          await setDoc(doc(db, booksPath, def.bookId), {
            bookId: def.bookId,
            ownerId: uid,
            title: def.title,
            author: def.author,
            description: def.description || '',
            publicationYear: def.publicationYear || '',
            genre: def.genre || '',
            sourceType: 'curated',
            coverColor: def.coverColor,
            totalPages: def.totalPages,
            currentPage: def.currentPage,
            highestPageReached: def.highestPageReached,
            favorite: def.favorite,
            completed: def.completed,
            dateAdded: def.dateAdded,
            lastOpened: def.lastOpened,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          byId.set(def.bookId, def);
        } catch (seedErr) {
          handleFirestoreError(seedErr, OperationType.CREATE, docPath);
        }
      }
    }

    return Array.from(byId.values());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, booksPath);
  }
}

export async function toggleBookFavorite(
  uid: string,
  isGuest: boolean,
  bookId: string,
  nextFavorite: boolean
): Promise<void> {
  if (isGuest || !db) {
    const books = getGuestBooks().map((b) =>
      b.bookId === bookId ? { ...b, favorite: nextFavorite } : b
    );
    saveGuestBooks(books);
    return;
  }

  const docPath = `users/${uid}/books/${bookId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'books', bookId), {
      favorite: nextFavorite,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, docPath);
  }
}

export async function updateBookDetails(
  uid: string,
  isGuest: boolean,
  bookId: string,
  updates: { title: string; author: string; description: string; coverColor: BookRecord['coverColor'] }
): Promise<void> {
  const checked = validateBookMetadata(updates);
  if (!checked.valid) {
    throw new Error(checked.error || 'Invalid book details.');
  }

  if (isGuest || !db) {
    const books = getGuestBooks().map((b) =>
      b.bookId === bookId
        ? {
            ...b,
            title: checked.sanitized.title,
            author: checked.sanitized.author,
            description: checked.sanitized.description,
            coverColor: checked.sanitized.coverColor,
          }
        : b
    );
    saveGuestBooks(books);
    return;
  }

  const docPath = `users/${uid}/books/${bookId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'books', bookId), {
      title: checked.sanitized.title,
      author: checked.sanitized.author,
      description: checked.sanitized.description,
      coverColor: checked.sanitized.coverColor,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, docPath);
  }
}

export async function deleteUserBook(
  uid: string,
  isGuest: boolean,
  book: BookRecord
): Promise<void> {
  if (book.sourceType === 'curated') {
    throw new Error('Curated archive volumes cannot be removed from the library.');
  }

  await deletePdfFromIndexedDb(isGuest ? 'guest' : uid, book.bookId);

  if (isGuest || !db) {
    const books = getGuestBooks().filter((b) => b.bookId !== book.bookId);
    saveGuestBooks(books);
    return;
  }

  await deletePdfFromStorage(book.storagePath);
  const docPath = `users/${uid}/books/${book.bookId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'books', book.bookId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, docPath);
  }
}

export async function bindPdfBook(params: {
  uid: string;
  isGuest: boolean;
  file: File;
  bytes: Uint8Array;
  pageCount: number;
  previewDataUrl: string;
  metadata: PdfUploadMetadata;
  format?: 'pdf' | 'cbz';
  onProgress?: (percent: number) => void;
}): Promise<BookRecord> {
  const format = params.format ?? 'pdf';
  const checked = validateBookMetadata(params.metadata);
  if (!checked.valid) {
    throw new Error(checked.error || 'Invalid volume metadata.');
  }

  const bookId = makeBookId(format);
  const ownerId = params.isGuest ? 'guest' : params.uid;
  const now = new Date().toISOString();

  // Always cache locally in IndexedDB for instant offline reading
  const rawBuffer = params.bytes.buffer.slice(
    params.bytes.byteOffset,
    params.bytes.byteOffset + params.bytes.byteLength
  ) as ArrayBuffer;
  await savePdfToIndexedDb(ownerId, bookId, rawBuffer);
  params.onProgress?.(params.isGuest ? 100 : 35);

  let storagePath = '';
  let downloadUrl = '';

  if (!params.isGuest) {
    const uploaded = await uploadPdfToStorage({
      uid: params.uid,
      bookId,
      file: params.file,
      format,
      onProgress: (pct) => params.onProgress?.(35 + Math.round(pct * 0.55)),
    });
    storagePath = uploaded.storagePath;
    downloadUrl = uploaded.downloadUrl;
  }

  // Keep thumbnail safely under Firestore 250KB rule limit
  const safeCoverImage =
    params.previewDataUrl.length <= 240000 ? params.previewDataUrl : '';

  const newBook: BookRecord = {
    bookId,
    ownerId,
    title: checked.sanitized.title,
    author: checked.sanitized.author,
    description: checked.sanitized.description,
    publicationYear: String(new Date().getFullYear()),
    genre: format === 'cbz' ? 'Comic' : 'Personal Manuscript',
    sourceType: format,
    coverColor: checked.sanitized.coverColor,
    coverImage: safeCoverImage || undefined,
    totalPages: Math.max(1, params.pageCount),
    currentPage: 0,
    highestPageReached: 0,
    favorite: false,
    completed: false,
    dateAdded: now,
    lastOpened: '',
    storagePath: storagePath || undefined,
    downloadUrl: downloadUrl || undefined,
    fileName: params.file.name.slice(0, 255),
    fileSize: params.file.size,
  };

  if (params.isGuest || !db) {
    const books = [newBook, ...getGuestBooks()];
    saveGuestBooks(books);
    params.onProgress?.(100);
    return newBook;
  }

  const docPath = `users/${params.uid}/books/${bookId}`;
  try {
    await setDoc(doc(db, 'users', params.uid, 'books', bookId), {
      bookId,
      ownerId: params.uid,
      title: newBook.title,
      author: newBook.author,
      description: newBook.description || '',
      publicationYear: newBook.publicationYear || '',
      genre: newBook.genre || 'Personal Manuscript',
      sourceType: format,
      coverColor: newBook.coverColor,
      coverImage: safeCoverImage,
      totalPages: newBook.totalPages,
      currentPage: 0,
      highestPageReached: 0,
      favorite: false,
      completed: false,
      dateAdded: now,
      lastOpened: '',
      storagePath,
      downloadUrl,
      fileName: newBook.fileName || '',
      fileSize: newBook.fileSize || 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    params.onProgress?.(100);
    return newBook;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}
