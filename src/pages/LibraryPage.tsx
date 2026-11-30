import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookCover } from '../components/bookshelf/BookCover';
import { BookDetailsModal } from '../components/bookshelf/BookDetailsModal';
import { Bookshelf } from '../components/bookshelf/Bookshelf';
import { CollectionTabs } from '../components/bookshelf/CollectionTabs';
import { SearchToolbar } from '../components/bookshelf/SearchToolbar';
import { LoadingState } from '../components/common/LoadingState';
import { PageHeader } from '../components/common/PageHeader';
import { bookProgress } from '../components/bookshelf/BookCard';
import { Play } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import type { BookRecord, CollectionFilter, SortOption } from '../types/book';
import { filterAndSortBooks, isUploadedBook } from '../utils/libraryLogic';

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
      personal: books.filter(isUploadedBook).length,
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
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={`${user?.displayName || 'Scholar'}'s library`}
        title="Your Bookshelf"
        description="Every volume you've collected — curated editions and your own bound PDFs."
      />

      {/* Continue Reading */}
      {!loading && continueReadingBooks.length > 0 && (
        <section aria-labelledby="continue-heading" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="continue-heading" className="font-title text-lg font-semibold text-ink">
              Continue reading
            </h2>
            <span className="font-label text-xs text-ink-3 tabular-nums">
              {continueReadingBooks.length} in progress
            </span>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar scroll-row -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
            {continueReadingBooks.map((book) => {
              const pct = bookProgress(book);
              return (
                <Link
                  key={`continue-${book.bookId}`}
                  to={`/reader/${book.bookId}`}
                  className="group w-[78%] min-[480px]:w-[60%] sm:w-auto shrink-0 rounded-2xl bg-card p-3.5 shadow-card border border-line/70 flex items-center gap-4 hover:border-ink-3/40 transition-colors"
                >
                  <div className="w-14 shrink-0">
                    <BookCover book={book} className="aspect-[2/3]" />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <h3 className="font-title text-sm font-semibold text-ink line-clamp-1 group-hover:text-accent transition-colors">
                      {book.title}
                    </h3>
                    <p className="font-body text-xs text-ink-2 truncate">{book.author}</p>
                    <div className="flex items-center gap-2 pt-1.5">
                      <div className="h-1 flex-1 rounded-full bg-chip-hover overflow-hidden">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="font-label text-[11px] tabular-nums text-ink-3">
                        p.{book.currentPage || 1}
                      </span>
                    </div>
                  </div>
                  <span className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-chip text-ink group-hover:bg-ink group-hover:text-on-ink transition-colors shrink-0">
                    <Play className="w-3.5 h-3.5 translate-x-px" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sticky top-16 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 py-3 bg-paper/85 backdrop-blur-md lg:static lg:bg-transparent lg:backdrop-blur-none lg:py-0">
        <CollectionTabs activeFilter={filter} onSelectFilter={setFilter} counts={counts} />
        <div className="w-full lg:w-[400px] shrink-0">
          <SearchToolbar query={query} onQueryChange={setQuery} sort={sort} onSortChange={setSort} />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-danger-soft p-4 font-body text-sm text-danger"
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
              ? 'No uploads yet'
              : filter === 'favorites'
                ? 'No favourites yet'
                : 'Nothing matches your search'
          }
          emptyDescription={
            filter === 'personal'
              ? 'Upload a PDF or a comic (.cbz) to read it with realistic page turning.'
              : filter === 'favorites' ? 'Tap the heart on any book to keep it here.' : 'Try a different search or switch filters.'
          }
          emptyAction={
            filter === 'personal' ? (
              <button
                type="button"
                onClick={onOpenUpload}
                className="px-6 py-2.5 rounded-full bg-ink text-on-ink font-label text-sm font-medium hover:opacity-90 cursor-pointer"
              >
                Upload a file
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
