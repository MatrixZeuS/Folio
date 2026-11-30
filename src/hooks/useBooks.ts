import { useCallback, useEffect, useState } from 'react';
import type { BookRecord, PdfUploadMetadata } from '../types/book';
import {
  bindPdfBook,
  deleteUserBook,
  loadUserBooks,
  toggleBookFavorite,
  updateBookDetails,
} from '../services/bookService';
import { useAuth } from './useAuth';

export function useBooks() {
  const { user, authReady } = useAuth();
  const [books, setBooks] = useState<BookRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshBooks = useCallback(async () => {
    if (!authReady || !user) {
      setBooks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const loaded = await loadUserBooks(user.uid, user.isGuest);
      setBooks(loaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load archive volumes.');
    } finally {
      setLoading(false);
    }
  }, [authReady, user]);

  useEffect(() => {
    void refreshBooks();
  }, [refreshBooks]);

  const handleToggleFavorite = useCallback(
    async (bookId: string) => {
      if (!user) return;
      const target = books.find((b) => b.bookId === bookId);
      if (!target) return;
      const nextFav = !target.favorite;
      setBooks((prev) =>
        prev.map((b) => (b.bookId === bookId ? { ...b, favorite: nextFav } : b))
      );
      try {
        await toggleBookFavorite(user.uid, user.isGuest, bookId, nextFav);
      } catch (err) {
        // Revert on failure
        setBooks((prev) =>
          prev.map((b) => (b.bookId === bookId ? { ...b, favorite: !nextFav } : b))
        );
        throw err;
      }
    },
    [books, user]
  );

  const handleBindPdf = useCallback(
    async (params: {
      file: File;
      bytes: Uint8Array;
      pageCount: number;
      previewDataUrl: string;
      metadata: PdfUploadMetadata;
      format?: 'pdf' | 'cbz';
      onProgress?: (pct: number) => void;
    }) => {
      if (!user) throw new Error('Scholar session required to bind a manuscript.');
      const created = await bindPdfBook({
        uid: user.uid,
        isGuest: user.isGuest,
        ...params,
      });
      setBooks((prev) => [created, ...prev]);
      return created;
    },
    [user]
  );

  const handleUpdateBook = useCallback(
    async (
      bookId: string,
      updates: {
        title: string;
        author: string;
        description: string;
        coverColor: BookRecord['coverColor'];
      }
    ) => {
      if (!user) return;
      await updateBookDetails(user.uid, user.isGuest, bookId, updates);
      setBooks((prev) =>
        prev.map((b) => (b.bookId === bookId ? { ...b, ...updates } : b))
      );
    },
    [user]
  );

  const handleDeleteBook = useCallback(
    async (book: BookRecord) => {
      if (!user) return;
      await deleteUserBook(user.uid, user.isGuest, book);
      setBooks((prev) => prev.filter((b) => b.bookId !== book.bookId));
    },
    [user]
  );

  const patchLocalBook = useCallback((updated: BookRecord) => {
    setBooks((prev) =>
      prev.map((b) => (b.bookId === updated.bookId ? updated : b))
    );
  }, []);

  return {
    books,
    loading,
    error,
    refreshBooks,
    toggleFavorite: handleToggleFavorite,
    bindPdfBook: handleBindPdf,
    updateBook: handleUpdateBook,
    deleteBook: handleDeleteBook,
    patchLocalBook,
  };
}
