import { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BookCover } from '../components/bookshelf/BookCover';
import { BookDetailsModal } from '../components/bookshelf/BookDetailsModal';
import { AppLayout } from '../components/layout/AppLayout';
import { UploadModal } from '../components/upload/UploadModal';
import { buildDefaultCuratedBookRecords } from '../data/curatedBooks';
import { useAuth } from '../hooks/useAuth';
import { useBooks } from '../hooks/useBooks';
import type { BookRecord } from '../types/book';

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
    () => books.filter((b) => b.sourceType === 'pdf'),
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
          <p className="font-label text-xs font-medium text-[#B83B5E]">
            Read less, discover more.
          </p>
          <h1 className="font-headline text-4xl sm:text-5xl font-semibold text-[#171717] leading-[1.1] tracking-tight text-balance">
            Open a Book. Open Your Mind.
          </h1>
          <p className="font-body text-sm sm:text-base text-[#595959] max-w-prose text-pretty">
            Discover classic illuminated folios, bind your own PDF manuscripts, and enjoy tactile page-turning in a calm reading sanctuary.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to={user ? '/library' : '/login'}
              className="inline-flex items-center gap-2 rounded-full bg-[#171717] text-[#FFFFFF] px-6 py-3 font-label text-sm font-medium hover:opacity-90 transition-opacity"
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
                className="inline-flex items-center rounded-full bg-[#F3F3F3] text-[#171717] px-5 py-3 font-label text-sm font-medium hover:bg-[#EAE8E4] transition-colors cursor-pointer"
              >
                Browse as Visiting Scholar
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
      <section
        id="discovery-tabs"
        className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar py-1"
      >
        <div role="tablist" aria-label="Book discovery filters" className="flex items-center gap-2">
          {(
            [
              { id: 'for-you', label: 'For You', count: books.length },
              { id: 'popular', label: 'Popular', count: popularBooks.length },
              { id: 'curated', label: 'Curated Classics', count: curatedBooks.length },
              { id: 'pdfs', label: 'Personal PDFs', count: personalPdfs.length },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-label text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#171717] text-[#FFFFFF]'
                    : 'bg-[#F3F3F3] text-[#595959] hover:bg-[#EAE8E4] hover:text-[#171717]'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                    active ? 'bg-[#FFFFFF]/20 text-[#FFFFFF]' : 'text-[#6E6E6E]'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Editorial Collection Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-label="Featured collections">
        {pickPrimary && (
          <button
            type="button"
            onClick={() => setSelectedBook(pickPrimary)}
            className="text-left relative rounded-3xl bg-[#F3D24F] text-[#171717] p-6 sm:p-7 min-h-[176px] overflow-hidden shadow-sm hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <div className="relative z-10 max-w-[58%] pr-2">
              <p className="font-label text-xs font-medium opacity-85 mb-1">
                Editor&apos;s Picks
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl font-semibold leading-tight mb-1">
                Best Books for You
              </h2>
              <p className="font-body text-sm opacity-90">
                {curatedBooks.length} curated editions to explore
              </p>
            </div>
            <div
              className="absolute right-5 bottom-3 flex items-end pointer-events-none"
              aria-hidden="true"
            >
              <div className="w-16 sm:w-20 -rotate-6 -mr-4">
                <BookCover book={pickPrimary} className="aspect-[2/3] shadow-md" />
              </div>
              <div className="w-16 sm:w-20 rotate-6 z-10">
                <BookCover book={pickSecondary} className="aspect-[2/3] shadow-lg" />
              </div>
            </div>
          </button>
        )}

        {umberFirst && (
          <button
            type="button"
            onClick={() => setSelectedBook(umberFirst)}
            className="text-left relative rounded-3xl bg-[#633D26] text-[#FFFFFF] p-6 sm:p-7 min-h-[176px] overflow-hidden shadow-sm hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <div className="relative z-10 max-w-[58%] pr-2">
              <p className="font-label text-xs font-medium opacity-85 mb-1">
                Ideas that stay with you
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl font-semibold leading-tight mb-1">
                Worth Reading
              </h2>
              <p className="font-body text-sm opacity-90">
                {books.length} archive volumes available
              </p>
            </div>
            <div
              className="absolute right-5 bottom-3 flex items-end pointer-events-none"
              aria-hidden="true"
            >
              <div className="w-16 sm:w-20 -rotate-6 -mr-4">
                <BookCover book={umberFirst} className="aspect-[2/3] shadow-md" />
              </div>
              <div className="w-16 sm:w-20 rotate-3 z-10">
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
            <h2 className="font-title text-xl font-semibold text-[#171717]">
              {tab === 'for-you'
                ? 'Archive Editions'
                : tab === 'popular'
                  ? 'Popular This Week'
                  : tab === 'curated'
                    ? 'Curated Classics'
                    : 'Your Bound Manuscripts'}
            </h2>
            <span className="font-label text-xs font-medium text-[#6E6E6E] tabular-nums">
              {displayedBooks.length} {displayedBooks.length === 1 ? 'book' : 'books'}
            </span>
          </div>
          <Link
            to="/library"
            className="font-label text-xs font-medium text-[#595959] hover:text-[#171717] transition-colors"
          >
            View All
          </Link>
        </div>

        {displayedBooks.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF9F7] border border-[#E6E4E0] p-8 text-center space-y-3">
            <p className="font-body text-sm text-[#595959]">
              No personal PDF manuscripts uploaded yet.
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
              className="inline-flex items-center justify-center rounded-full bg-[#171717] text-[#FFFFFF] px-5 py-2.5 font-label text-xs font-medium hover:opacity-90 cursor-pointer"
            >
              {user ? 'Add Your First PDF' : 'Sign In to Upload PDFs'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 sm:gap-6">
            {displayedBooks.map((book) => (
              <button
                key={book.bookId}
                type="button"
                onClick={() => setSelectedBook(book)}
                className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/25 rounded-lg"
              >
                <div className="mb-2.5 group-hover:-translate-y-1 transition-transform">
                  <BookCover book={book} className="aspect-[2/3]" />
                </div>
                <p className="font-title text-sm font-semibold text-[#171717] leading-snug line-clamp-1">
                  {book.title}
                </p>
                <p className="font-body text-xs text-[#595959] truncate">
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
