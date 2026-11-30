export interface BookmarkRecord {
  bookmarkId: string;
  ownerId: string;
  bookId: string;
  pageNumber: number;
  label?: string;
  createdAt: string;
}

export interface ReadingHistoryEntry {
  historyId: string;
  ownerId: string;
  bookId: string;
  bookTitle: string;
  pageNumber: number;
  pagesRead: number;
  totalPages: number;
  timestamp: string;
}

export interface ReadingStatistics {
  totalPagesRead: number;
  booksOpened: number;
  booksCompleted: number;
  currentlyReading: number;
}
