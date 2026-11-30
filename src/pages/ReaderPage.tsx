import { BookX } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { BookReader } from '../components/reader/BookReader';
import type { BookRecord } from '../types/book';

interface ReaderPageProps {
  books: BookRecord[];
  loading: boolean;
  onToggleFavorite: (bookId: string) => Promise<void>;
  onBookProgressPatched: (updated: BookRecord) => void;
}

export function ReaderPage({
  books,
  loading,
  onToggleFavorite,
  onBookProgressPatched,
}: ReaderPageProps) {
  const { bookId } = useParams<{ bookId: string }>();

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#FAF9F7] flex items-center justify-center p-6">
        <LoadingState message="Opening your book..." />
      </div>
    );
  }

  const book = books.find((b) => b.bookId === bookId);

  if (!book) {
    return (
      <div className="min-h-screen w-full bg-[#FAF9F7] flex items-center justify-center p-6">
        <div className="max-w-lg w-full">
          <EmptyState
            icon={<BookX className="w-6 h-6" aria-hidden="true" />}
            title="Volume Not Found"
            description="This book may have been removed from your library or belongs to another account."
            action={
              <Link
                to="/library"
                className="inline-flex items-center px-6 py-2.5 rounded-full bg-[#171717] text-[#FFFFFF] font-label text-sm font-medium hover:opacity-90"
              >
                Return to Bookshelf
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <BookReader
      book={book}
      allBooks={books}
      onToggleFavorite={onToggleFavorite}
      onBookProgressPatched={onBookProgressPatched}
    />
  );
}
