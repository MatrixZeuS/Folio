import { useCallback, useEffect, useState } from 'react';
import type { BookRecord } from '../types/book';
import type { ReadingHistoryEntry, ReadingStatistics } from '../types/reading';
import {
  loadReadingHistory,
  recordReadingProgress,
} from '../services/readingService';
import { deriveReadingStatistics } from '../utils/libraryLogic';
import { useAuth } from './useAuth';

export function useReadingProgress(books: BookRecord[]) {
  const { user, authReady, setLocalUserPatch } = useAuth();
  const uid = user?.uid;
  const isGuest = Boolean(user?.isGuest);
  const [history, setHistory] = useState<ReadingHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshHistory = useCallback(async () => {
    if (!authReady || !uid) {
      setHistory([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const entries = await loadReadingHistory(uid, isGuest);
      setHistory(entries);
    } catch (err) {
      console.warn('Unable to load reading history:', err);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, [authReady, uid, isGuest]);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  const recordPagesViewed = useCallback(
    async (book: BookRecord, newPagesViewed: number[]) => {
      if (!uid) return null;
      const result = await recordReadingProgress({
        uid,
        isGuest,
        book,
        newPagesViewed,
      });

      if (result.newlyReadDelta > 0 || result.newlyCompleted) {
        setLocalUserPatch((prev) => ({
          totalPagesRead: (prev.totalPagesRead || 0) + result.newlyReadDelta,
          booksCompleted:
            (prev.booksCompleted || 0) + (result.newlyCompleted ? 1 : 0),
        }));
      }

      return result;
    },
    [uid, isGuest, setLocalUserPatch]
  );

  const statistics: ReadingStatistics = deriveReadingStatistics(
    books,
    history,
    user?.totalPagesRead
  );

  return {
    history,
    statistics,
    loading,
    refreshHistory,
    recordPagesViewed,
  };
}
