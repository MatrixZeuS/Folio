import { useCallback, useEffect, useState } from 'react';
import type { BookmarkRecord } from '../types/reading';
import {
  addBookmark,
  loadBookmarks,
  removeBookmark,
} from '../services/readingService';
import { useAuth } from './useAuth';

export function useBookmarks(bookId?: string) {
  const { user, authReady } = useAuth();
  const uid = user?.uid;
  const isGuest = Boolean(user?.isGuest);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshBookmarks = useCallback(async () => {
    if (!authReady || !uid) {
      setBookmarks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const all = await loadBookmarks(uid, isGuest);
      setBookmarks(all);
    } catch (err) {
      console.warn('Unable to load bookmarks:', err);
      setBookmarks([]);
    } finally {
      setLoading(false);
    }
  }, [authReady, uid, isGuest]);

  useEffect(() => {
    void refreshBookmarks();
  }, [refreshBookmarks]);

  const bookBookmarks = bookId
    ? bookmarks
        .filter((b) => b.bookId === bookId)
        .sort((a, b) => a.pageNumber - b.pageNumber)
    : bookmarks;

  const saveBookmark = useCallback(
    async (targetBookId: string, pageNumber: number, label?: string) => {
      if (!uid) return null;
      const created = await addBookmark({
        uid,
        isGuest,
        bookId: targetBookId,
        pageNumber,
        label,
      });
      setBookmarks((prev) => [
        created,
        ...prev.filter(
          (b) => !(b.bookId === targetBookId && b.pageNumber === created.pageNumber)
        ),
      ]);
      return created;
    },
    [uid, isGuest]
  );

  const deleteBookmarkById = useCallback(
    async (bookmarkId: string) => {
      if (!uid) return;
      setBookmarks((prev) => prev.filter((b) => b.bookmarkId !== bookmarkId));
      await removeBookmark(uid, isGuest, bookmarkId);
    },
    [uid, isGuest]
  );

  return {
    bookmarks: bookBookmarks,
    allBookmarks: bookmarks,
    loading,
    refreshBookmarks,
    saveBookmark,
    removeBookmark: deleteBookmarkById,
  };
}
