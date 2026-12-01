import { CheckCircle2, Heart } from 'lucide-react';
import type { BookRecord } from '../../types/book';
import { toRoman } from '../../utils/libraryLogic';
import { Modal } from '../common/Modal';
import { BookCover } from './BookCover';

interface BookDetailsModalProps {
  book: BookRecord | null;
  onClose: () => void;
  onStartReading: (book: BookRecord) => void;
  onToggleFavorite?: (bookId: string) => void;
}

function splitAccentTitle(title: string): { leading: string; accent: string } {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) {
    return { leading: '', accent: title };
  }
  const accent = words[words.length - 1];
  const leading = words.slice(0, -1).join(' ');
  return { leading, accent };
}

function buildHighlights(book: BookRecord): string[] {
  const genreLabel = book.genre || (book.sourceType === 'cbz' ? 'Comic' : book.sourceType === 'pdf' ? 'Uploaded Manuscript' : 'Classic Folio');
  const yearInfo = book.publicationYear ? `Edition dated ${book.publicationYear}` : 'Private archival binding';
  const folioInfo =
    book.highestPageReached > 0
      ? `Currently at Folio ${toRoman(book.currentPage || 1)} of ${toRoman(book.totalPages)} (${book.totalPages} pages).`
      : `${book.totalPages} total ${book.sourceType === 'cbz' ? 'comic pages' : book.sourceType === 'pdf' ? 'rendered PDF pages' : 'illuminated folios'} ready for interactive reading.`;

  return [
    `${genreLabel} curated for focused, distraction-free reading.`,
    `${yearInfo} by ${book.author}.`,
    folioInfo,
  ];
}

export function BookDetailsModal({
  book,
  onClose,
  onStartReading,
  onToggleFavorite,
}: BookDetailsModalProps) {
  if (!book) return null;

  const { leading, accent } = splitAccentTitle(book.title);
  const highlights = buildHighlights(book);

  return (
    <Modal
      open={Boolean(book)}
      onClose={onClose}
      title="Book Details"
      subtitle={`By ${book.author}`}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-6">
        <section className="flex items-start justify-between gap-3.5 sm:gap-5">
          <div className="space-y-3 flex-1 min-w-0">
            <h3 className="font-headline text-2xl sm:text-4xl font-semibold text-ink leading-tight text-balance">
              {leading ? `${leading} ` : ''}
              <span className="text-accent">{accent}</span>
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-accent-soft text-on-accent-soft px-3.5 py-1 font-label text-xs font-medium">
                {book.genre || (book.sourceType === 'cbz' ? 'Comic (CBZ)' : book.sourceType === 'pdf' ? 'Personal PDF' : 'Curated Folio')}
              </span>
              {book.publicationYear && (
                <span className="inline-flex items-center rounded-full bg-chip text-ink-2 px-3 py-1 font-mono text-xs tabular-nums">
                  {book.publicationYear}
                </span>
              )}
            </div>
          </div>
          <div className="w-20 sm:w-32 shrink-0 -mt-1 rotate-3">
            <BookCover book={book} className="aspect-[2/3] shadow-xl" />
          </div>
        </section>

        <section className="space-y-1.5">
          <h4 className="font-title text-base font-semibold text-ink">
            About This Book
          </h4>
          <p className="font-body text-sm text-ink-2 leading-relaxed text-pretty">
            {book.description ||
              'A bound digital edition prepared for interactive page-turning and personal bookmarking.'}
          </p>
        </section>

        <section className="space-y-2.5">
          <h4 className="font-title text-base font-semibold text-ink">
            Volume Highlights
          </h4>
          <ul className="space-y-2">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-4 h-4 text-accent shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span className="font-body text-sm text-ink-2">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="pt-2 flex flex-wrap items-center justify-center gap-3">
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(book.bookId)}
              aria-pressed={book.favorite}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-chip text-ink px-5 py-3 font-label text-sm font-medium hover:bg-chip-hover transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  book.favorite ? 'text-accent fill-accent' : 'text-ink-2'
                }`}
                aria-hidden="true"
              />
              <span>{book.favorite ? 'Favorited' : 'Favorite'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onStartReading(book)}
            className="inline-flex items-center justify-center rounded-full bg-ink text-on-ink px-10 py-3 font-label text-sm font-medium shadow-md hover:opacity-90 transition-opacity cursor-pointer"
          >
            Start Reading
          </button>
        </footer>
      </div>
    </Modal>
  );
}
