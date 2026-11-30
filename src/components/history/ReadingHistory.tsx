import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { BookRecord } from '../../types/book';
import type { ReadingHistoryEntry, ReadingStatistics } from '../../types/reading';
import { toRoman } from '../../utils/libraryLogic';
import { BookCover } from '../bookshelf/BookCover';
import { EmptyState } from '../common/EmptyState';

interface ReadingHistoryProps {
  books: BookRecord[];
  history: ReadingHistoryEntry[];
  statistics: ReadingStatistics;
}

function formatSessionTimestamp(iso: string): string {
  if (!iso) return 'Recent Study';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent Study';

  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const time = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isSameDay) {
    return `Today · ${time}`;
  }

  const dayStr = date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });
  return `${dayStr} · ${time}`;
}

export function ReadingHistory({
  books,
  history,
  statistics,
}: ReadingHistoryProps) {
  const { user } = useAuth();
  const bookMap = new Map(books.map((b) => [b.bookId, b]));

  const sortedHistory = [...history].sort((a, b) =>
    (b.timestamp || '').localeCompare(a.timestamp || '')
  );

  return (
    <div className="flex flex-col gap-8 max-w-5xl w-full mx-auto">
      <header className="flex flex-col gap-1 border-b border-[#E6E4E0] pb-6">
        <span className="font-label text-xs font-medium text-[#B83B5E]">
          Scholar&apos;s Chronicle · {user?.displayName || 'Keeper'}
        </span>
        <h1 className="font-headline text-3xl sm:text-4xl font-semibold text-[#171717]">
          Your Literary Journey
        </h1>
        <p className="font-body text-sm sm:text-base text-[#595959]">
          A chronological log of every folio opened and read in your personal library.
        </p>
      </header>

      {/* Editorial Statistics Strip */}
      <section
        aria-label="Reading Ledger Summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0]/80 p-5 flex flex-col gap-1 shadow-sm">
          <span className="font-label text-xs font-medium text-[#595959]">
            Books Opened
          </span>
          <span className="font-headline text-3xl font-semibold text-[#171717] tabular-nums">
            {statistics.booksOpened}
          </span>
        </div>

        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0]/80 p-5 flex flex-col gap-1 shadow-sm">
          <span className="font-label text-xs font-medium text-[#595959]">
            Pages Read
          </span>
          <span className="font-headline text-3xl font-semibold text-[#171717] tabular-nums">
            {statistics.totalPagesRead}
          </span>
        </div>

        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0]/80 p-5 flex flex-col gap-1 shadow-sm">
          <span className="font-label text-xs font-medium text-[#595959]">
            Currently Reading
          </span>
          <span className="font-headline text-3xl font-semibold text-[#B83B5E] tabular-nums">
            {statistics.currentlyReading}
          </span>
        </div>

        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0]/80 p-5 flex flex-col gap-1 shadow-sm">
          <span className="font-label text-xs font-medium text-[#595959]">
            Completed Volumes
          </span>
          <span className="font-headline text-3xl font-semibold text-[#171717] tabular-nums">
            {statistics.booksCompleted}
          </span>
        </div>
      </section>

      {/* Chronological Reading Activity Timeline */}
      <section
        aria-label="Chronological Activity"
        className="rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0]/80 p-6 sm:p-8 flex flex-col gap-5 shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-[#E6E4E0] pb-3">
          <h2 className="font-title text-lg font-semibold text-[#171717]">
            Recent Reading Sessions
          </h2>
          <span className="font-label text-xs text-[#6E6E6E] tabular-nums">
            {sortedHistory.length}{' '}
            {sortedHistory.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {sortedHistory.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-6 h-6" aria-hidden="true" />}
            title="Your Reading Log is Empty"
            description="Open any volume on your bookshelf to start tracking your reading sessions."
            action={
              <Link
                to="/library"
                className="inline-flex items-center px-6 py-2.5 rounded-full bg-[#171717] text-[#FFFFFF] font-label text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Browse Bookshelf
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col divide-y divide-[#E6E4E0]/70">
            {sortedHistory.map((entry, idx) => {
              const linkedBook = bookMap.get(entry.bookId);
              const total = Math.max(
                1,
                linkedBook?.totalPages || entry.totalPages || 1
              );
              const highest = linkedBook?.highestPageReached || entry.pageNumber;
              const pct = Math.min(100, Math.round((highest / total) * 100));
              const completed = linkedBook?.completed || pct >= 100;

              return (
                <article
                  key={entry.historyId}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {linkedBook ? (
                      <div className="w-12 shrink-0">
                        <BookCover book={linkedBook} className="aspect-[2/3] shadow-sm" />
                      </div>
                    ) : (
                      <div className="w-12 h-[72px] shrink-0 rounded-[6px] bg-[#F3F3F3] border border-[#E6E4E0] flex items-center justify-center font-headline text-xs text-[#6E6E6E]">
                        Fol.
                      </div>
                    )}

                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-xs font-medium text-[#B83B5E]">
                        {formatSessionTimestamp(entry.timestamp)}
                      </span>
                      <h3 className="font-title text-base font-semibold text-[#171717] truncate">
                        {entry.bookTitle}
                      </h3>
                      <p className="font-body text-xs text-[#595959]">
                        {completed
                          ? `Completed · Folio ${toRoman(total)} of ${toRoman(total)}`
                          : `Last read: Folio ${toRoman(entry.pageNumber)} of ${toRoman(total)} (${entry.pageNumber} / ${total})`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:w-64 shrink-0">
                    <div className="flex-1 flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#6E6E6E]">Progress</span>
                        <span className="text-[#171717] font-medium tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#F3F3F3] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            completed ? 'bg-[#171717]' : 'bg-[#B83B5E]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {linkedBook ? (
                      <Link
                        to={`/reader/${linkedBook.bookId}`}
                        className={`px-4 py-2 rounded-full font-label text-xs font-medium transition-colors whitespace-nowrap ${
                          idx === 0
                            ? 'bg-[#171717] text-[#FFFFFF] hover:opacity-90'
                            : 'bg-[#F3F3F3] text-[#171717] hover:bg-[#EAE8E4]'
                        }`}
                      >
                        {completed ? 'Revisit' : idx === 0 ? 'Resume' : 'Open'}
                      </Link>
                    ) : (
                      <span className="font-label text-xs text-[#6E6E6E]">
                        Archived
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
