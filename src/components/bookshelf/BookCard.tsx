import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BookRecord } from '../../types/book';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: BookRecord;
  onToggleFavorite: (bookId: string) => void;
  onOpenDetails?: (book: BookRecord) => void;
}

export function BookCard({
  book,
  onToggleFavorite,
  onOpenDetails,
}: BookCardProps) {
  const progressPct =
    book.totalPages > 0
      ? Math.min(100, Math.round((book.highestPageReached / book.totalPages) * 100))
      : 0;

  return (
    <article className="relative flex flex-col w-28 sm:w-full shrink-0 group book-volume-card">
      <div className="relative">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(book.bookId);
          }}
          aria-label={
            book.favorite
              ? `Remove ${book.title} from favorites`
              : `Add ${book.title} to favorites`
          }
          aria-pressed={book.favorite}
          className="absolute top-2 right-2 z-20 inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#FFFFFF]/90 backdrop-blur-sm border border-[#E6E4E0] shadow-sm hover:bg-[#FFFFFF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/30"
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              book.favorite ? 'text-[#B83B5E] fill-[#B83B5E]' : 'text-[#595959]'
            }`}
            aria-hidden="true"
          />
        </button>

        {progressPct > 0 && (
          <span className="absolute top-2 left-2 z-20 rounded-full bg-[#171717]/85 text-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] tabular-nums pointer-events-none">
            {progressPct}%
          </span>
        )}

        {onOpenDetails ? (
          <button
            type="button"
            onClick={() => onOpenDetails(book)}
            className="block w-full text-left rounded-[6px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/30"
            aria-label={`Open details for ${book.title} by ${book.author}`}
          >
            <BookCover book={book} className="aspect-[2/3]" />
          </button>
        ) : (
          <Link
            to={`/reader/${book.bookId}`}
            className="block w-full rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/30"
            aria-label={`Read ${book.title} by ${book.author}`}
          >
            <BookCover book={book} className="aspect-[2/3]" />
          </Link>
        )}
      </div>
    </article>
  );
}
