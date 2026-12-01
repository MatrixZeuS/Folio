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
  const uid = user?.uid;
  const isGuest = Boolean(user?.isGuest);
  const [books, setBooks] = useState<BookRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshBooks = useCallback(async () => {
    if (!authReady || !uid) {
      setBooks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const loaded = await loadUserBooks(uid, isGuest);
      setBooks(loaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load archive volumes.');
    } finally {
      setLoading(false);
    }
  }, [authReady, uid, isGuest]);

  useEffect(() => {
    void refreshBooks();
  }, [refreshBooks]);

  const handleToggleFavorite = useCallback(
    async (bookId: string) => {
      if (!uid) return;
      const target = books.find((b) => b.bookId === bookId);
      if (!target) return;
      const nextFav = !target.favorite;
      setBooks((prev) =>
        prev.map((b) => (b.bookId === bookId ? { ...b, favorite: nextFav } : b))
      );
      try {
        await toggleBookFavorite(uid, isGuest, bookId, nextFav);
      } catch (err) {
        // Revert on failure
        setBooks((prev) =>
          prev.map((b) => (b.bookId === bookId ? { ...b, favorite: !nextFav } : b))
        );
        throw err;
      }
    },
    [books, uid, isGuest]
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
      if (!uid) throw new Error('Scholar session required to bind a manuscript.');
      const created = await bindPdfBook({
        uid,
        isGuest,
        ...params,
      });
      setBooks((prev) => [created, ...prev]);
      return created;
    },
    [uid, isGuest]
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
      if (!uid) return;
      await updateBookDetails(uid, isGuest, bookId, updates);
      setBooks((prev) =>
        prev.map((b) => (b.bookId === bookId ? { ...b, ...updates } : b))
      );
    },
    [uid, isGuest]
  );

  const handleDeleteBook = useCallback(
    async (book: BookRecord) => {
      if (!uid) return;
      await deleteUserBook(uid, isGuest, book);
      setBooks((prev) => prev.filter((b) => b.bookId !== book.bookId));
    },
    [uid, isGuest]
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
