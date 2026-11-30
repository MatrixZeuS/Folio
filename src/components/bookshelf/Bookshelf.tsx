import React from 'react';
import type { BookRecord } from '../../types/book';
import { EmptyState } from '../common/EmptyState';
import { BookCard } from './BookCard';

interface BookshelfProps {
  books: BookRecord[];
  onToggleFavorite: (bookId: string) => void;
  onOpenDetails?: (book: BookRecord) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

export function Bookshelf({
  books,
  onToggleFavorite,
  onOpenDetails,
  emptyTitle = 'No volumes on this shelf',
  emptyDescription = 'Adjust your search or upload a PDF to populate your shelf.',
  emptyAction,
}: BookshelfProps) {
  if (books.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <ul className="grid grid-cols-2 min-[480px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-10">
      {books.map((book) => (
        <li key={book.bookId} className="min-w-0">
          <BookCard book={book} onToggleFavorite={onToggleFavorite} onOpenDetails={onOpenDetails} />
        </li>
      ))}
    </ul>
  );
}
