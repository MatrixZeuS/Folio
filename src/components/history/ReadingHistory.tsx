import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { BookRecord } from '../../types/book';
import type { ReadingHistoryEntry, ReadingStatistics } from '../../types/reading';
import { consolidateHistoryByBook, formatBookDisplayTitle, toRoman } from '../../utils/libraryLogic';
import { BookCover } from '../bookshelf/BookCover';
import { PageHeader } from '../common/PageHeader';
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

  const consolidatedHistory = consolidateHistoryByBook(history, books);

  return (
    <div className="flex flex-col gap-8 w-full">
      <PageHeader
        kicker={`Reading log · ${user?.displayName || 'Scholar'}`}
        title="Your Reading Journey"
        description="Your latest reading spot and progress for every volume you've opened."
      />

      {/* Editorial Statistics Strip */}
      <section
        aria-label="Reading Ledger Summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        <div className="rounded-2xl bg-card border border-line/80 p-4 sm:p-5 flex flex-col gap-1 shadow-card">
          <span className="font-label text-xs font-medium text-ink-2">
            Books Opened
          </span>
          <span className="font-headline text-3xl font-semibold text-ink tabular-nums">
            {statistics.booksOpened}
          </span>
        </div>

        <div className="rounded-2xl bg-card border border-line/80 p-4 sm:p-5 flex flex-col gap-1 shadow-card">
          <span className="font-label text-xs font-medium text-ink-2">
            Pages Read
          </span>
          <span className="font-headline text-3xl font-semibold text-ink tabular-nums">
            {statistics.totalPagesRead}
          </span>
        </div>

        <div className="rounded-2xl bg-card border border-line/80 p-4 sm:p-5 flex flex-col gap-1 shadow-card">
          <span className="font-label text-xs font-medium text-ink-2">
            Currently Reading
          </span>
          <span className="font-headline text-3xl font-semibold text-accent tabular-nums">
            {statistics.currentlyReading}
          </span>
        </div>

        <div className="rounded-2xl bg-card border border-line/80 p-4 sm:p-5 flex flex-col gap-1 shadow-card">
          <span className="font-label text-xs font-medium text-ink-2">
            Completed Volumes
          </span>
          <span className="font-headline text-3xl font-semibold text-ink tabular-nums">
            {statistics.booksCompleted}
          </span>
        </div>
      </section>

      {/* Chronological Reading Activity Timeline */}
      <section
        aria-label="Chronological Activity"
        className="rounded-2xl bg-card border border-line/80 p-4 sm:p-8 flex flex-col gap-5 shadow-card"
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="font-title text-lg font-semibold text-ink">
            Recent Reading Sessions
          </h2>
          <span className="font-label text-xs text-ink-3 tabular-nums">
            {consolidatedHistory.length}{' '}
            {consolidatedHistory.length === 1 ? 'volume' : 'volumes'}
          </span>
        </div>

        {consolidatedHistory.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-6 h-6" aria-hidden="true" />}
            title="No sessions yet"
            description="Open any volume on your bookshelf to start tracking your reading sessions."
            action={
              <Link
                to="/library"
                className="inline-flex items-center px-6 py-2.5 rounded-full bg-ink text-on-ink font-label text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Open your bookshelf
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col divide-y divide-line/70">
            {consolidatedHistory.map((entry, idx) => {
              const linkedBook = bookMap.get(entry.bookId);
              const total = Math.max(
                1,
                linkedBook?.totalPages || entry.totalPages || 1
              );
              const highest = linkedBook?.highestPageReached || entry.pageNumber;
              const pct = Math.min(100, Math.round((highest / total) * 100));
              const completed = linkedBook?.completed || pct >= 100;
              const displayTitle = formatBookDisplayTitle(entry.bookTitle);

              return (
                <article
                  key={entry.bookId}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {linkedBook ? (
                      <div className="w-12 shrink-0">
                        <BookCover book={linkedBook} className="aspect-[2/3] shadow-card" />
                      </div>
                    ) : (
                      <div className="w-12 h-[72px] shrink-0 rounded-[6px] bg-chip border border-line flex items-center justify-center font-headline text-xs text-ink-3">
                        Fol.
                      </div>
                    )}

                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-xs font-medium text-accent">
                        {formatSessionTimestamp(entry.timestamp)}
                      </span>
                      <h3 className="font-title text-base font-semibold text-ink truncate" title={displayTitle}>
                        {displayTitle}
                      </h3>
                      <p className="font-body text-xs text-ink-2">
                        {completed
                          ? `Completed · Folio ${toRoman(total)} of ${toRoman(total)}`
                          : `Last read: Folio ${toRoman(entry.pageNumber)} of ${toRoman(total)} (${entry.pageNumber} / ${total})`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:w-64 shrink-0">
                    <div className="flex-1 flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-ink-3">Progress</span>
                        <span className="text-ink font-medium tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-chip overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            completed ? 'bg-ink' : 'bg-accent'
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
                            ? 'bg-ink text-on-ink hover:opacity-90'
                            : 'bg-chip text-ink hover:bg-chip-hover'
                        }`}
                      >
                        {completed ? 'Revisit' : idx === 0 ? 'Resume' : 'Open'}
                      </Link>
                    ) : (
                      <span className="font-label text-xs text-ink-3">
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
