import { ReadingHistory } from '../components/history/ReadingHistory';
import { LoadingState } from '../components/common/LoadingState';
import { useReadingProgress } from '../hooks/useReadingProgress';
import type { BookRecord } from '../types/book';

interface HistoryPageProps {
  books: BookRecord[];
  booksLoading: boolean;
}

export function HistoryPage({ books, booksLoading }: HistoryPageProps) {
  const { history, statistics, loading } = useReadingProgress(books);

  if (booksLoading || loading) {
    return <LoadingState message="Retrieving scholar's chronicle..." />;
  }

  return (
    <ReadingHistory books={books} history={history} statistics={statistics} />
  );
}
