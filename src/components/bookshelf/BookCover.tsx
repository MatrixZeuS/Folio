import { useMemo } from 'react';
import type { BookRecord, CoverColor } from '../../types/book';
import { generateBookCoverDataUrl } from '../../utils/canvasBookGenerator';
import { isUploadedBook } from '../../utils/libraryLogic';

interface BookCoverProps {
  book: BookRecord;
  className?: string;
}

const FALLBACK_BG: Record<CoverColor, string> = {
  navy: 'bg-[#1B2838]',
  forest: 'bg-[#304C3A]',
  oxblood: 'bg-[#6B252B]',
  espresso: 'bg-[#2B1B12]',
};

export function BookCover({ book, className = 'aspect-[2/3]' }: BookCoverProps) {
  const generatedCover = useMemo(() => {
    if (isUploadedBook(book) && book.coverImage) {
      return '';
    }
    return generateBookCoverDataUrl({
      bookId: book.bookId,
      title: book.title,
      author: book.author,
      publicationYear: book.publicationYear,
      coverColor: book.coverColor,
      genre: book.genre,
    });
  }, [
    book.bookId,
    book.title,
    book.author,
    book.publicationYear,
    book.coverColor,
    book.genre,
    book.sourceType,
    book.coverImage,
  ]);

  if (isUploadedBook(book) && book.coverImage) {
    return (
      <div
        className={`relative w-full ${className} rounded-[6px] bg-paper border border-line shadow-md overflow-hidden`}
      >
        <img
          src={book.coverImage}
          alt={`Cover preview of ${book.title}`}
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/20 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${className} rounded-[6px] overflow-hidden shadow-md bg-chip`}
    >
      {generatedCover ? (
        <img
          src={generatedCover}
          alt={`${book.title} cover`}
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className={`w-full h-full ${FALLBACK_BG[book.coverColor]} flex items-center justify-center p-4 text-center`}
        >
          <span className="font-headline italic text-lg text-paper">
            {book.title}
          </span>
        </div>
      )}
    </div>
  );
}
