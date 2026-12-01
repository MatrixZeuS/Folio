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
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshBookmarks = useCallback(async () => {
    if (!authReady || !user) {
      setBookmarks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const all = await loadBookmarks(user.uid, user.isGuest);
      setBookmarks(all);
    } catch (err) {
      console.warn('Unable to load bookmarks:', err);
      setBookmarks([]);
    } finally {
      setLoading(false);
    }
  }, [authReady, user]);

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
      if (!user) return null;
      const created = await addBookmark({
        uid: user.uid,
        isGuest: user.isGuest,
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
    [user]
  );

  const deleteBookmarkById = useCallback(
    async (bookmarkId: string) => {
      if (!user) return;
      setBookmarks((prev) => prev.filter((b) => b.bookmarkId !== bookmarkId));
      await removeBookmark(user.uid, user.isGuest, bookmarkId);
    },
    [user]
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
