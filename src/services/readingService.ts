import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { BookRecord } from '../types/book';
import type { BookmarkRecord, ReadingHistoryEntry } from '../types/reading';
import { computeReadingProgressUpdate } from '../utils/libraryLogic';
import { readJsonStorage, writeJsonStorage } from '../utils/storageHelpers';
import { db, handleFirestoreError, OperationType } from './firebase';

const GUEST_BOOKMARKS_KEY = 'af_guest_bookmarks';
const GUEST_HISTORY_KEY = 'af_guest_history';
const GUEST_VISITED_KEY = 'af_guest_visited_pages';
const GUEST_BOOKS_KEY = 'af_guest_books';
const lastFirestoreHistoryWriteMs = new Map<string, number>();

function getVisitedStorageKey(uid: string, isGuest: boolean): string {
  return isGuest ? GUEST_VISITED_KEY : `af_visited_pages_${uid}`;
}

function getVisitedPagesMap(uid: string, isGuest: boolean): Record<string, number[]> {
  return readJsonStorage<Record<string, number[]>>(getVisitedStorageKey(uid, isGuest), {});
}

function saveVisitedPagesMap(
  uid: string,
  isGuest: boolean,
  map: Record<string, number[]>
): void {
  writeJsonStorage(getVisitedStorageKey(uid, isGuest), map);
}

export async function loadBookmarks(
  uid: string,
  isGuest: boolean
): Promise<BookmarkRecord[]> {
  if (isGuest || !db) {
    return readJsonStorage<BookmarkRecord[]>(GUEST_BOOKMARKS_KEY, []);
  }

  const path = `users/${uid}/bookmarks`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
      return {
        bookmarkId: String(data.bookmarkId || d.id),
        ownerId: String(data.ownerId || uid),
        bookId: String(data.bookId),
        pageNumber: Number(data.pageNumber || 1),
        label: data.label ? String(data.label) : undefined,
        createdAt: ts,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addBookmark(params: {
  uid: string;
  isGuest: boolean;
  bookId: string;
  pageNumber: number;
  label?: string;
}): Promise<BookmarkRecord> {
  const bookmarkId = `bm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const ownerId = params.isGuest ? 'guest' : params.uid;
  const now = new Date().toISOString();
  const safeLabel = (params.label || `Folio ${params.pageNumber}`).slice(0, 160);

  const record: BookmarkRecord = {
    bookmarkId,
    ownerId,
    bookId: params.bookId,
    pageNumber: Math.max(1, Math.floor(params.pageNumber)),
    label: safeLabel,
    createdAt: now,
  };

  if (params.isGuest || !db) {
    const existing = readJsonStorage<BookmarkRecord[]>(GUEST_BOOKMARKS_KEY, []);
    const deduped = existing.filter(
      (b) => !(b.bookId === params.bookId && b.pageNumber === record.pageNumber)
    );
    writeJsonStorage(GUEST_BOOKMARKS_KEY, [record, ...deduped]);
    return record;
  }

  const docPath = `users/${params.uid}/bookmarks/${bookmarkId}`;
  try {
    await setDoc(doc(db, 'users', params.uid, 'bookmarks', bookmarkId), {
      bookmarkId,
      ownerId: params.uid,
      bookId: params.bookId,
      pageNumber: record.pageNumber,
      label: safeLabel,
      createdAt: serverTimestamp(),
    });
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

export async function removeBookmark(
  uid: string,
  isGuest: boolean,
  bookmarkId: string
): Promise<void> {
  if (paramsGuestOrNoDb(isGuest)) {
    const existing = readJsonStorage<BookmarkRecord[]>(GUEST_BOOKMARKS_KEY, []);
    writeJsonStorage(
      GUEST_BOOKMARKS_KEY,
      existing.filter((b) => b.bookmarkId !== bookmarkId)
    );
    return;
  }

  const docPath = `users/${uid}/bookmarks/${bookmarkId}`;
  try {
    await deleteDoc(doc(db!, 'users', uid, 'bookmarks', bookmarkId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, docPath);
  }
}

function paramsGuestOrNoDb(isGuest: boolean): boolean {
  return isGuest || !db;
}

export async function loadReadingHistory(
  uid: string,
  isGuest: boolean
): Promise<ReadingHistoryEntry[]> {
  if (isGuest || !db) {
    return readJsonStorage<ReadingHistoryEntry[]>(GUEST_HISTORY_KEY, []);
  }

  const path = `users/${uid}/readingHistory`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data();
      const ts = data.timestamp?.toDate
        ? data.timestamp.toDate().toISOString()
        : new Date().toISOString();
      return {
        historyId: String(data.historyId || d.id),
        ownerId: String(data.ownerId || uid),
        bookId: String(data.bookId),
        bookTitle: String(data.bookTitle || 'Untitled Volume'),
        pageNumber: Number(data.pageNumber || 0),
        pagesRead: Number(data.pagesRead || 0),
        totalPages: Number(data.totalPages || 1),
        timestamp: ts,
      };
    });
    return items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function recordReadingProgress(params: {
  uid: string;
  isGuest: boolean;
  book: BookRecord;
  newPagesViewed: number[];
}): Promise<{
  updatedBook: BookRecord;
  newlyReadDelta: number;
  newlyCompleted: boolean;
}> {
  const visitedMap = getVisitedPagesMap(params.uid, params.isGuest);
  const prevVisited = visitedMap[params.book.bookId] || [];

  const calc = computeReadingProgressUpdate({
    currentPage: params.book.currentPage,
    highestPageReached: params.book.highestPageReached,
    visitedPages: prevVisited,
    newPagesViewed: params.newPagesViewed,
    totalPages: params.book.totalPages,
  });

  visitedMap[params.book.bookId] = calc.nextVisitedPages;
  saveVisitedPagesMap(params.uid, params.isGuest, visitedMap);

  const now = new Date().toISOString();
  const wasCompleted = params.book.completed;
  const nowCompleted = wasCompleted || calc.completed;
  const newlyCompleted = !wasCompleted && nowCompleted;

  const updatedBook: BookRecord = {
    ...params.book,
    currentPage: calc.nextCurrentPage,
    highestPageReached: calc.nextHighestPage,
    completed: nowCompleted,
    lastOpened: now,
  };

  if (params.isGuest || !db) {
    const books = readJsonStorage<BookRecord[]>(GUEST_BOOKS_KEY, []).map((b) =>
      b.bookId === updatedBook.bookId ? updatedBook : b
    );
    writeJsonStorage(GUEST_BOOKS_KEY, books);

    if (calc.newlyReadDelta > 0 || !params.book.lastOpened) {
      const history = readJsonStorage<ReadingHistoryEntry[]>(GUEST_HISTORY_KEY, []);
      const existingIdx = history.findIndex((h) => h.bookId === updatedBook.bookId);
      const prevEntry = existingIdx >= 0 ? history[existingIdx] : undefined;
      const entry: ReadingHistoryEntry = {
        historyId: prevEntry?.historyId || `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ownerId: 'guest',
        bookId: updatedBook.bookId,
        bookTitle: updatedBook.title,
        pageNumber: updatedBook.currentPage,
        pagesRead: (prevEntry?.pagesRead || 0) + calc.newlyReadDelta,
        totalPages: updatedBook.totalPages,
        timestamp: now,
      };
      const others = history.filter((h) => h.bookId !== updatedBook.bookId);
      writeJsonStorage(GUEST_HISTORY_KEY, [entry, ...others].slice(0, 60));
    }

    return {
      updatedBook,
      newlyReadDelta: calc.newlyReadDelta,
      newlyCompleted,
    };
  }

  // Update Book document in Firestore
  const bookPath = `users/${params.uid}/books/${updatedBook.bookId}`;
  try {
    await updateDoc(doc(db, 'users', params.uid, 'books', updatedBook.bookId), {
      currentPage: updatedBook.currentPage,
      highestPageReached: updatedBook.highestPageReached,
      completed: updatedBook.completed,
      lastOpened: now,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, bookPath);
  }

  // Increment user stats only on truly newly read pages or newly completed book
  if (calc.newlyReadDelta > 0 || newlyCompleted) {
    const userPath = `users/${params.uid}`;
    try {
      await updateDoc(doc(db, 'users', params.uid), {
        totalPagesRead: increment(calc.newlyReadDelta),
        booksCompleted: increment(newlyCompleted ? 1 : 0),
        lastActiveAt: now,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  }

  // Append history entry at most once per 30s per book to avoid per-page log spam
  const throttleKey = `${params.uid}:${updatedBook.bookId}`;
  const lastLoggedAt = lastFirestoreHistoryWriteMs.get(throttleKey) || 0;
  const nowMs = Date.now();
  if ((calc.newlyReadDelta > 0 || !params.book.lastOpened) && nowMs - lastLoggedAt >= 30000) {
    lastFirestoreHistoryWriteMs.set(throttleKey, nowMs);
    const historyId = `hist-${nowMs}-${Math.random().toString(36).slice(2, 7)}`;
    const histPath = `users/${params.uid}/readingHistory/${historyId}`;
    try {
      await setDoc(doc(db, 'users', params.uid, 'readingHistory', historyId), {
        historyId,
        ownerId: params.uid,
        bookId: updatedBook.bookId,
        bookTitle: updatedBook.title.slice(0, 200),
        pageNumber: updatedBook.currentPage,
        pagesRead: calc.newlyReadDelta,
        totalPages: updatedBook.totalPages,
        timestamp: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, histPath);
    }
  }

  return {
    updatedBook,
    newlyReadDelta: calc.newlyReadDelta,
    newlyCompleted,
  };
}
