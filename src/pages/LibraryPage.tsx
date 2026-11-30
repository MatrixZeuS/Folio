import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookCover } from '../components/bookshelf/BookCover';
import { BookDetailsModal } from '../components/bookshelf/BookDetailsModal';
import { Bookshelf } from '../components/bookshelf/Bookshelf';
import { CollectionTabs } from '../components/bookshelf/CollectionTabs';
import { SearchToolbar } from '../components/bookshelf/SearchToolbar';
import { LoadingState } from '../components/common/LoadingState';
import { useAuth } from '../hooks/useAuth';
import type { BookRecord, CollectionFilter, SortOption } from '../types/book';
import { filterAndSortBooks, toRoman } from '../utils/libraryLogic';

interface LibraryPageProps {
  books: BookRecord[];
  loading: boolean;
  error: string | null;
  onToggleFavorite: (bookId: string) => Promise<void>;
  onOpenUpload: () => void;
}

export function LibraryPage({
  books,
  loading,
  error,
  onToggleFavorite,
  onOpenUpload,
}: LibraryPageProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CollectionFilter>('all');
  const [sort, setSort] = useState<SortOption>('recent-read');
  const [selectedBook, setSelectedBook] = useState<BookRecord | null>(null);

  const counts = useMemo(
    () => ({
      all: books.length,
      curated: books.filter((b) => b.sourceType === 'curated').length,
      personal: books.filter((b) => b.sourceType === 'pdf').length,
      favorites: books.filter((b) => b.favorite).length,
    }),
    [books]
  );

  const continueReadingBooks = useMemo(() => {
    return books
      .filter((b) => b.highestPageReached > 0 || Boolean(b.lastOpened))
      .sort((a, b) => (b.lastOpened || '').localeCompare(a.lastOpened || ''))
      .slice(0, 3);
  }, [books]);

  const visibleBooks = useMemo(
    () => filterAndSortBooks(books, { query, filter, sort }),
    [books, query, filter, sort]
  );

  return (
    <div className="flex flex-col gap-9">
      {/* Centered Editorial Heading */}
      <header className="text-center space-y-1 pt-1">
        <p className="font-body text-sm text-[#595959]">
          Personal Library · {user?.displayName || 'Scholar'}
        </p>
        <h1 className="font-headline text-4xl sm:text-5xl uppercase tracking-wide font-semibold text-[#171717]">
          My Favourite Books
        </h1>
      </header>

      {/* Continue Reading Shelf */}
      {!loading && continueReadingBooks.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-lg sm:text-xl font-semibold text-[#171717]">
              Continue Reading
            </h2>
            <span className="font-label text-xs font-medium text-[#6E6E6E] tabular-nums">
              {continueReadingBooks.length} active{' '}
              {continueReadingBooks.length === 1 ? 'volume' : 'volumes'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {continueReadingBooks.map((book) => {
              const pct =
                book.totalPages > 0
                  ? Math.min(
                      100,
                      Math.round((book.highestPageReached / book.totalPages) * 100)
                    )
                  : 0;
              return (
                <Link
                  key={`continue-${book.bookId}`}
                  to={`/reader/${book.bookId}`}
                  className="rounded-2xl bg-[#FFFFFF] p-4 shadow-sm border border-[#E6E4E0]/70 flex items-center gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="w-16 shrink-0">
                    <BookCover book={book} className="aspect-[2/3] shadow-sm" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-title text-base font-semibold text-[#171717] line-clamp-1">
                      {book.title}
                    </h3>
                    <p className="font-body text-xs text-[#595959] truncate mb-1.5">
                      {book.author}
                    </p>
                    <p className="font-label text-xs font-medium text-[#B83B5E] tabular-nums">
                      Folio {toRoman(book.currentPage || 1)} · {pct}% read
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter Pills & Search */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <CollectionTabs
          activeFilter={filter}
          onSelectFilter={setFilter}
          counts={counts}
        />
        <div className="w-full xl:w-[440px] shrink-0">
          <SearchToolbar
            query={query}
            onQueryChange={setQuery}
            sort={sort}
            onSortChange={setSort}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FFF5F5] border border-[#E6E4E0] p-4 font-body text-sm text-[#BA1A1A]"
        >
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState message="Arranging your bookshelf..." />
      ) : (
        <Bookshelf
          books={visibleBooks}
          onToggleFavorite={(id) => void onToggleFavorite(id)}
          onOpenDetails={(book) => setSelectedBook(book)}
          emptyTitle={
            filter === 'personal'
              ? 'No Personal PDFs Uploaded Yet'
              : filter === 'favorites'
                ? 'No Favorite Books Marked'
                : 'No Volumes Match Your Search'
          }
          emptyDescription={
            filter === 'personal'
              ? 'Upload a PDF document to bind it into a digital folio with realistic page turning.'
              : 'Try clearing your search query or switching bookshelf filters.'
          }
          emptyAction={
            filter === 'personal' ? (
              <button
                type="button"
                onClick={onOpenUpload}
                className="px-6 py-2.5 rounded-full bg-[#171717] text-[#FFFFFF] font-label text-sm font-medium hover:opacity-90 cursor-pointer"
              >
                Add Your First PDF
              </button>
            ) : undefined
          }
        />
      )}

      <BookDetailsModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onStartReading={(book) => {
          setSelectedBook(null);
          navigate(`/reader/${book.bookId}`);
        }}
        onToggleFavorite={(id) => {
          void onToggleFavorite(id);
          setSelectedBook((prev) =>
            prev && prev.bookId === id ? { ...prev, favorite: !prev.favorite } : prev
          );
        }}
      />
    </div>
  );
}
