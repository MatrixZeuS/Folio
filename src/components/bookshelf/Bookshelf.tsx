import React from 'react';
import { Link } from 'react-router-dom';
import type { BookRecord } from '../../types/book';
import { EmptyState } from '../common/EmptyState';
import { BookCard } from './BookCard';
import { ShelfPlank, type ShelfPlankVariant } from './ShelfPlank';

interface BookshelfProps {
  books: BookRecord[];
  onToggleFavorite: (bookId: string) => void;
  onOpenDetails?: (book: BookRecord) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

const SHELF_VARIANTS: ShelfPlankVariant[] = ['peach', 'blue', 'sage', 'pink'];

export function Bookshelf({
  books,
  onToggleFavorite,
  onOpenDetails,
  emptyTitle = 'No Volumes on This Shelf',
  emptyDescription = 'Adjust your search filter or upload a PDF manuscript to populate your personal shelf.',
  emptyAction,
}: BookshelfProps) {
  if (books.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  // Group into shelves of 4 books per translucent acrylic ledge
  const shelves: BookRecord[][] = [];
  for (let i = 0; i < books.length; i += 4) {
    shelves.push(books.slice(i, i + 4));
  }

  return (
    <div className="flex flex-col gap-10">
      {shelves.map((row, rowIdx) => {
        const variant = SHELF_VARIANTS[rowIdx % SHELF_VARIANTS.length];
        return (
          <section key={`shelf-${rowIdx}`} aria-label={`Bookshelf Row ${rowIdx + 1}`}>
            <div className="relative pb-1">
              <div className="relative z-10 flex items-end gap-4 overflow-x-auto no-scrollbar px-5 sm:grid sm:grid-cols-4 sm:gap-7 sm:px-8">
                {row.map((book) => (
                  <BookCard
                    key={book.bookId}
                    book={book}
                    onToggleFavorite={onToggleFavorite}
                    onOpenDetails={onOpenDetails}
                  />
                ))}
              </div>
              <ShelfPlank variant={variant} />
            </div>

            {/* Clean Editorial Captions directly aligned underneath the shelf on sm+ */}
            <div className="hidden sm:grid sm:grid-cols-4 gap-7 px-8 mt-2.5">
              {row.map((book) => (
                <div key={`caption-${book.bookId}`} className="min-w-0">
                  <Link
                    to={`/reader/${book.bookId}`}
                    className="block font-title text-sm font-semibold text-[#171717] hover:text-[#B83B5E] transition-colors leading-snug line-clamp-1"
                    title={book.title}
                  >
                    {book.title}
                  </Link>
                  <p className="font-body text-xs text-[#595959] truncate">
                    {book.author}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
