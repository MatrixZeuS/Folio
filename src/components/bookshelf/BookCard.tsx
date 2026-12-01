import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BookRecord } from '../../types/book';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: BookRecord;
  onToggleFavorite?: (bookId: string) => void;
  onOpenDetails?: (book: BookRecord) => void;
}

export function bookProgress(book: BookRecord): number {
  return book.totalPages > 0
    ? Math.min(100, Math.round((book.highestPageReached / book.totalPages) * 100))
    : 0;
}

export function BookCard({ book, onToggleFavorite, onOpenDetails }: BookCardProps) {
  const progressPct = bookProgress(book);

  const cover = <BookCover book={book} className="aspect-[2/3]" />;
  const coverClass =
    'block w-full text-left rounded-[6px] cursor-pointer transition-transform duration-200 ease-out group-hover:-translate-y-1.5 group-hover:[&>div]:shadow-xl';

  return (
    <article className="group relative isolate flex flex-col gap-3 min-w-0">
      <div className="relative">
        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(book.bookId);
            }}
            aria-label={book.favorite ? `Remove ${book.title} from favourites` : `Add ${book.title} to favourites`}
            aria-pressed={book.favorite}
            className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/85 backdrop-blur-sm shadow-sm hover:bg-white transition-all cursor-pointer ${
              book.favorite ? 'opacity-100' : 'opacity-90 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${book.favorite ? 'text-[#B83B5E] fill-[#B83B5E]' : 'text-[#595959]'}`}
              aria-hidden="true"
            />
          </button>
        )}

        {onOpenDetails ? (
          <button
            type="button"
            onClick={() => onOpenDetails(book)}
            className={coverClass}
            aria-label={`Open details for ${book.title} by ${book.author}`}
          >
            {cover}
          </button>
        ) : (
          <Link to={`/reader/${book.bookId}`} className={coverClass} aria-label={`Read ${book.title} by ${book.author}`}>
            {cover}
          </Link>
        )}
      </div>

      <div className="min-w-0 flex flex-col gap-1">
        <Link
          to={`/reader/${book.bookId}`}
          className="font-title text-sm font-semibold text-ink leading-snug line-clamp-2 hover:text-accent transition-colors"
          title={book.title}
        >
          {book.title}
        </Link>
        <p className="font-body text-xs text-ink-2 truncate">{book.author}</p>
        {progressPct > 0 && (
          <div className="flex items-center gap-2 pt-1" aria-label={`${progressPct}% read`}>
            <div className="h-1 flex-1 rounded-full bg-chip-hover overflow-hidden">
              <div className="h-full rounded-full bg-accent" style={{ width: `${progressPct}%` }} />
            </div>
            <span className="font-label text-[11px] tabular-nums text-ink-3">{progressPct}%</span>
          </div>
        )}
      </div>
    </article>
  );
}
