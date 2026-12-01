import { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BookCover } from '../components/bookshelf/BookCover';
import { BookDetailsModal } from '../components/bookshelf/BookDetailsModal';
import { AppLayout } from '../components/layout/AppLayout';
import { SegmentedTabs } from '../components/common/SegmentedTabs';
import { UploadModal } from '../components/upload/UploadModal';
import { buildDefaultCuratedBookRecords } from '../data/curatedBooks';
import { useAuth } from '../hooks/useAuth';
import { useBooks } from '../hooks/useBooks';
import type { BookRecord } from '../types/book';
import { isUploadedBook } from '../utils/libraryLogic';

type DiscoveryTab = 'for-you' | 'popular' | 'curated' | 'pdfs';

export function DashboardPage() {
  const { user, enterGuest } = useAuth();
  const { books: userBooks, toggleFavorite, bindPdfBook } = useBooks();
  const navigate = useNavigate();

  const [tab, setTab] = useState<DiscoveryTab>('for-you');
  const [selectedBook, setSelectedBook] = useState<BookRecord | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const previewBooks = useMemo(
    () => buildDefaultCuratedBookRecords('guest-preview'),
    []
  );

  const books = user && userBooks.length > 0 ? userBooks : previewBooks;

  const curatedBooks = useMemo(
    () => books.filter((b) => b.sourceType === 'curated'),
    [books]
  );

  const personalPdfs = useMemo(
    () => books.filter(isUploadedBook),
    [books]
  );

  const popularBooks = useMemo(
    () =>
      [...books].sort(
        (a, b) =>
          (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0) ||
          b.highestPageReached - a.highestPageReached
      ),
    [books]
  );

  const displayedBooks = useMemo(() => {
    if (tab === 'popular') return popularBooks;
    if (tab === 'curated') return curatedBooks;
    if (tab === 'pdfs') return personalPdfs;
    return books;
  }, [tab, books, popularBooks, curatedBooks, personalPdfs]);

  const handleStartReading = async (book: BookRecord) => {
    if (!user) {
      await enterGuest();
    }
    setSelectedBook(null);
    navigate(`/reader/${book.bookId}`);
  };

  const heroStack = books.slice(0, 4);
  const pickPrimary = books[0];
  const pickSecondary = books[1] ?? books[0];
  const umberFirst = books[2] ?? books[0];
  const umberSecond = books[3] ?? books[0];

  return (
    <AppLayout
      surface="white"
      onOpenUpload={user ? () => setUploadOpen(true) : undefined}
    >
      {/* Welcome Editorial Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 pb-2">
        <div className="lg:col-span-7 space-y-3">
          <p className="font-label text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            Read less, discover more.
          </p>
          <h1 className="font-headline text-[40px] sm:text-6xl font-semibold text-ink leading-[1.02] tracking-tight text-balance">
            Open a Book. Open Your Mind.
          </h1>
          <p className="font-body text-sm sm:text-base text-ink-2 max-w-prose text-pretty">
            Discover classic illuminated folios, bind your own PDF manuscripts, and enjoy tactile page-turning in a calm reading sanctuary.
          </p>
          <div className="pt-3 flex flex-col min-[420px]:flex-row min-[420px]:flex-wrap items-stretch min-[420px]:items-center gap-3">
            <Link
              to={user ? '/library' : '/login'}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-ink text-on-ink px-6 h-12 font-label text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Enter My Library</span>
            </Link>
            {!user && (
              <button
                type="button"
                onClick={async () => {
                  await enterGuest();
                  navigate('/library');
                }}
                className="inline-flex items-center justify-center rounded-full bg-chip text-ink px-6 h-12 font-label text-sm font-medium hover:bg-chip-hover transition-colors cursor-pointer"
              >
                Try it as a guest
              </button>
            )}
          </div>
        </div>

        {/* Fanned Book Covers */}
        <div
          className="lg:col-span-5 hidden sm:flex items-center justify-center lg:justify-end gap-3 pt-2"
          aria-hidden="true"
        >
          {heroStack.map((book, index) => {
            const tilts = [
              '-rotate-6 translate-y-2',
              '-rotate-2',
              'rotate-3 -translate-y-1',
              'rotate-6 translate-y-2',
            ];
            return (
              <div
                key={book.bookId}
                className={`w-24 shrink-0 ${tilts[index % tilts.length]}`}
              >
                <BookCover book={book} className="aspect-[2/3] shadow-lg" />
              </div>
            );
          })}
        </div>
      </section>

      {/* Discovery Filter Pills */}
      <SegmentedTabs
        label="Book discovery filters"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'for-you', label: 'For you', count: books.length },
          { id: 'popular', label: 'Popular', count: popularBooks.length },
          { id: 'curated', label: 'Curated classics', count: curatedBooks.length },
          { id: 'pdfs', label: 'My uploads', count: personalPdfs.length },
        ]}
      />

      {/* Featured Editorial Collection Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6" aria-label="Featured collections">
        {pickPrimary && (
          <button
            type="button"
            onClick={() => setSelectedBook(pickPrimary)}
            className="text-left relative rounded-3xl bg-[#F3D24F] text-[#171717] p-5 sm:p-7 min-h-[156px] sm:min-h-[172px] overflow-hidden shadow-sm hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <div className="relative z-10 max-w-[64%] sm:max-w-[58%] pr-2">
              <p className="font-label text-xs font-medium opacity-85 mb-1">
                Editor&apos;s Picks
              </p>
              <h2 className="font-headline text-2xl sm:text-4xl font-semibold leading-tight mb-1 text-balance">
                Best Books for You
              </h2>
              <p className="font-body text-xs sm:text-sm opacity-90">
                {curatedBooks.length} curated editions to explore
              </p>
            </div>
            <div
              className="absolute right-3.5 sm:right-5 bottom-3 flex items-end pointer-events-none"
              aria-hidden="true"
            >
              <div className="w-14 sm:w-20 -rotate-6 -mr-3 sm:-mr-4">
                <BookCover book={pickPrimary} className="aspect-[2/3] shadow-md" />
              </div>
              <div className="w-14 sm:w-20 rotate-6 z-10">
                <BookCover book={pickSecondary} className="aspect-[2/3] shadow-lg" />
              </div>
            </div>
          </button>
        )}

        {umberFirst && (
          <button
            type="button"
            onClick={() => setSelectedBook(umberFirst)}
            className="text-left relative rounded-3xl bg-[#633D26] text-white p-5 sm:p-7 min-h-[156px] sm:min-h-[176px] overflow-hidden shadow-sm hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <div className="relative z-10 max-w-[64%] sm:max-w-[58%] pr-2">
              <p className="font-label text-xs font-medium opacity-85 mb-1">
                Ideas that stay with you
              </p>
              <h2 className="font-headline text-2xl sm:text-4xl font-semibold leading-tight mb-1 text-balance">
                Worth Reading
              </h2>
              <p className="font-body text-xs sm:text-sm opacity-90">
                {books.length} archive volumes available
              </p>
            </div>
            <div
              className="absolute right-3.5 sm:right-5 bottom-3 flex items-end pointer-events-none"
              aria-hidden="true"
            >
              <div className="w-14 sm:w-20 -rotate-6 -mr-3 sm:-mr-4">
                <BookCover book={umberFirst} className="aspect-[2/3] shadow-md" />
              </div>
              <div className="w-14 sm:w-20 rotate-3 z-10">
                <BookCover book={umberSecond} className="aspect-[2/3] shadow-lg" />
              </div>
            </div>
          </button>
        )}
      </section>

      {/* Filtered Archive Shelf */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-title text-xl font-semibold text-ink">
              {tab === 'for-you'
                ? 'Archive Editions'
                : tab === 'popular'
                  ? 'Popular This Week'
                  : tab === 'curated'
                    ? 'Curated Classics'
                    : 'Your Bound Manuscripts'}
            </h2>
            <span className="font-label text-xs font-medium text-ink-3 tabular-nums">
              {displayedBooks.length} {displayedBooks.length === 1 ? 'book' : 'books'}
            </span>
          </div>
          <Link
            to="/library"
            className="font-label text-xs font-medium text-ink-2 hover:text-ink transition-colors"
          >
            View All
          </Link>
        </div>

        {displayedBooks.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line p-8 text-center space-y-3">
            <p className="font-body text-sm text-ink-2">
              Nothing uploaded yet.
            </p>
            <button
              type="button"
              onClick={() => {
                if (user) {
                  setUploadOpen(true);
                } else {
                  navigate('/login');
                }
              }}
              className="inline-flex items-center justify-center rounded-full bg-ink text-on-ink px-5 py-2.5 font-label text-xs font-medium hover:opacity-90 cursor-pointer"
            >
              {user ? 'Upload a PDF or comic' : 'Sign in to upload'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 min-[480px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-7 sm:gap-6">
            {displayedBooks.map((book) => (
              <button
                key={book.bookId}
                type="button"
                onClick={() => setSelectedBook(book)}
                className="text-left group flex flex-col self-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25 rounded-lg"
              >
                <div className="mb-3 group-hover:-translate-y-1.5 transition-transform duration-200">
                  <BookCover book={book} className="aspect-[2/3]" />
                </div>
                <p className="font-title text-sm font-semibold text-ink leading-snug line-clamp-2">
                  {book.title}
                </p>
                <p className="font-body text-xs text-ink-2 truncate">
                  {book.author}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      <BookDetailsModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onStartReading={(book) => void handleStartReading(book)}
        onToggleFavorite={
          user
            ? (bookId) => {
                void toggleFavorite(bookId);
                setSelectedBook((prev) =>
                  prev && prev.bookId === bookId
                    ? { ...prev, favorite: !prev.favorite }
                    : prev
                );
              }
            : undefined
        }
      />

      {user && (
        <UploadModal
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
          onBindBook={bindPdfBook}
        />
      )}
    </AppLayout>
  );
}
