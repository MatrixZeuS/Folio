import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFirebaseConsoleAuthUrl,
  computeLazyPageWindow,
  computeReaderPageGeometry,
  computeReadingProgressUpdate,
  consolidateHistoryByBook,
  deriveReadingStatistics,
  extractAuthErrorCode,
  filterAndSortBooks,
  formatBookDisplayTitle,
  getInitials,
  orderPagesFromCenter,
  toRoman,
  validateBookMetadata,
  validatePasswordStrength,
  validatePdfFile,
  validateUploadFile,
} from './libraryLogic';
import type { BookRecord } from '../types/book';

const sampleBooks: BookRecord[] = [
  {
    bookId: 'celestial-cartography-1884',
    ownerId: 'u1',
    title: 'Compendium of Celestial Cartography',
    author: 'Prof. Arthur Pendelton',
    genre: 'Astronomy',
    publicationYear: '1884',
    sourceType: 'curated',
    coverColor: 'navy',
    totalPages: 14,
    currentPage: 4,
    highestPageReached: 6,
    favorite: true,
    completed: false,
    dateAdded: '2026-01-01T00:00:00.000Z',
    lastOpened: '2026-02-01T10:00:00.000Z',
  },
  {
    bookId: 'botanicals-old-world',
    ownerId: 'u1',
    title: 'Botanicals of the Old World',
    author: 'Dr. Clara Hawthorne',
    genre: 'Botany',
    publicationYear: '1872',
    sourceType: 'curated',
    coverColor: 'forest',
    totalPages: 14,
    currentPage: 14,
    highestPageReached: 14,
    favorite: false,
    completed: true,
    dateAdded: '2026-01-02T00:00:00.000Z',
    lastOpened: '2026-02-05T10:00:00.000Z',
  },
  {
    bookId: 'pdf-custom-1',
    ownerId: 'u1',
    title: 'Alchemical Notes',
    author: 'V. Sterling',
    genre: 'Manuscript',
    sourceType: 'pdf',
    coverColor: 'oxblood',
    totalPages: 40,
    currentPage: 0,
    highestPageReached: 0,
    favorite: true,
    completed: false,
    dateAdded: '2026-02-10T00:00:00.000Z',
    lastOpened: '',
  },
];

test('toRoman converts folio numbers accurately', () => {
  assert.equal(toRoman(1), 'I');
  assert.equal(toRoman(12), 'XII');
  assert.equal(toRoman(44), 'XLIV');
  assert.equal(toRoman(124), 'CXXIV');
  assert.equal(toRoman(1884), 'MDCCCLXXXIV');
});

test('getInitials generates scholar monogram', () => {
  assert.equal(getInitials('Alistair Vance'), 'A.V.');
  assert.equal(getInitials('Guest'), 'G.');
  assert.equal(getInitials('   '), 'V.S.');
});

test('filterAndSortBooks filters by collection tab, search query, and sort order', () => {
  const favorites = filterAndSortBooks(sampleBooks, {
    query: '',
    filter: 'favorites',
    sort: 'alphabetical',
  });
  assert.equal(favorites.length, 2);
  assert.equal(favorites[0].title, 'Alchemical Notes');

  const personal = filterAndSortBooks(sampleBooks, {
    query: 'Sterling',
    filter: 'personal',
    sort: 'recent-added',
  });
  assert.equal(personal.length, 1);
  assert.equal(personal[0].bookId, 'pdf-custom-1');
});

test('computeReadingProgressUpdate deduplicates already visited pages', () => {
  const firstVisit = computeReadingProgressUpdate({
    currentPage: 1,
    highestPageReached: 1,
    visitedPages: [1],
    newPagesViewed: [2, 3],
    totalPages: 14,
  });
  assert.equal(firstVisit.newlyReadDelta, 2);
  assert.equal(firstVisit.nextHighestPage, 3);
  assert.equal(firstVisit.completed, false);

  const revisit = computeReadingProgressUpdate({
    currentPage: 3,
    highestPageReached: 3,
    visitedPages: firstVisit.nextVisitedPages,
    newPagesViewed: [2, 3],
    totalPages: 14,
  });
  assert.equal(revisit.newlyReadDelta, 0);
  assert.equal(revisit.nextHighestPage, 3);

  const finish = computeReadingProgressUpdate({
    currentPage: 3,
    highestPageReached: 3,
    visitedPages: revisit.nextVisitedPages,
    newPagesViewed: [14],
    totalPages: 14,
  });
  assert.equal(finish.newlyReadDelta, 1);
  assert.equal(finish.completed, true);
});

test('deriveReadingStatistics derives counts from actual records', () => {
  const stats = deriveReadingStatistics(sampleBooks, []);
  assert.equal(stats.booksOpened, 2);
  assert.equal(stats.booksCompleted, 1);
  assert.equal(stats.currentlyReading, 1);
  assert.equal(stats.totalPagesRead, 20);
});

test('validatePdfFile enforces PDF type and 50MB limit', () => {
  assert.equal(validatePdfFile({ name: 'folio.pdf', type: 'application/pdf', size: 1024 }).valid, true);
  assert.equal(validatePdfFile({ name: 'notes.txt', type: 'text/plain', size: 1024 }).valid, false);
  assert.equal(validatePdfFile({ name: 'empty.pdf', type: 'application/pdf', size: 0 }).valid, false);
  assert.equal(
    validatePdfFile({ name: 'huge.pdf', type: 'application/pdf', size: 60 * 1024 * 1024 }).valid,
    false
  );
});

test('validateBookMetadata trims and validates required fields', () => {
  const ok = validateBookMetadata({
    title: '  Star Atlas  ',
    author: '  E. Halley ',
    description: '  Old charts ',
    coverColor: 'navy',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized.title, 'Star Atlas');

  const bad = validateBookMetadata({
    title: '   ',
    author: 'Author',
    description: '',
    coverColor: 'navy',
  });
  assert.equal(bad.valid, false);
});

test('computeLazyPageWindow bounds page buffer cleanly', () => {
  assert.deepEqual(computeLazyPageWindow(1, 300, 3), [1, 2, 3, 4]);
  assert.deepEqual(computeLazyPageWindow(10, 300, 3), [7, 8, 9, 10, 11, 12, 13]);
  assert.deepEqual(computeLazyPageWindow(300, 300, 3), [297, 298, 299, 300]);
});

test('validatePasswordStrength enforces 8+ chars with letters and numerals', () => {
  assert.equal(validatePasswordStrength('short1').valid, false);
  assert.equal(validatePasswordStrength('onlyletters').valid, false);
  assert.equal(validatePasswordStrength('Scholar1884').valid, true);
});

test('computeReaderPageGeometry computes high-readability single-page and spread sizes', () => {
  const letterSingle = computeReaderPageGeometry({
    aspectRatio: 612 / 792,
    singlePage: true,
  });
  assert.equal(letterSingle.width, 660);
  assert.equal(letterSingle.height, 854);
  assert.ok(letterSingle.minWidth >= 480);
  assert.ok(letterSingle.maxWidth >= 1100);

  const wideSingle = computeReaderPageGeometry({
    aspectRatio: 1.35,
    singlePage: true,
    fitWidth: 1050,
  });
  assert.equal(wideSingle.width, 660);
  assert.equal(wideSingle.height, Math.round(660 / 1.35));
  assert.ok(wideSingle.maxWidth >= 1100);
  assert.ok(wideSingle.minWidth > 1050 / 2 && wideSingle.minWidth < 1050);

  const clampedNarrow = computeReaderPageGeometry({
    aspectRatio: 0.2,
    singlePage: true,
  });
  assert.equal(clampedNarrow.height, Math.round(660 / 0.65));

  const spread = computeReaderPageGeometry({
    aspectRatio: 0.77,
    singlePage: false,
  });
  assert.equal(spread.width, 520);
  assert.equal(spread.height, Math.round(520 / 0.77));
});

test('validateUploadFile accepts PDF and CBZ archives cleanly', () => {
  assert.equal(
    validateUploadFile({ name: 'atlas.pdf', type: 'application/pdf', size: 2048 }).format,
    'pdf'
  );
  assert.equal(
    validateUploadFile({ name: 'issue1.cbz', type: 'application/vnd.comicbook+zip', size: 4096 }).format,
    'cbz'
  );
  assert.equal(
    validateUploadFile({ name: 'bad.epub', type: 'application/epub+zip', size: 1024 }).valid,
    false
  );
});

test('formatBookDisplayTitle title-cases raw lowercase filenames while preserving curated casing', () => {
  assert.equal(
    formatBookDisplayTitle('the journey to the west volume 1'),
    'The Journey to the West Volume 1'
  );
  assert.equal(
    formatBookDisplayTitle('Compendium of Celestial Cartography'),
    'Compendium of Celestial Cartography'
  );
});

test('buildFirebaseConsoleAuthUrl builds valid settings and providers links', () => {
  assert.equal(
    buildFirebaseConsoleAuthUrl('gen-lang-client-0796767968', 'settings'),
    'https://console.firebase.google.com/project/gen-lang-client-0796767968/authentication/settings'
  );
  assert.equal(
    buildFirebaseConsoleAuthUrl('gen-lang-client-0796767968', 'providers'),
    'https://console.firebase.google.com/project/gen-lang-client-0796767968/authentication/providers'
  );
  assert.equal(buildFirebaseConsoleAuthUrl('remixed-project-id'), null);
  assert.equal(buildFirebaseConsoleAuthUrl('invalid project!'), null);
});

test('extractAuthErrorCode safely extracts Firebase auth error codes', () => {
  assert.equal(extractAuthErrorCode({ code: 'auth/unauthorized-domain' }), 'auth/unauthorized-domain');
  assert.equal(extractAuthErrorCode(new Error('plain')), undefined);
  assert.equal(extractAuthErrorCode(null), undefined);
});

test('orderPagesFromCenter prioritizes center page then forward neighbors', () => {
  assert.deepEqual(orderPagesFromCenter([7, 8, 9, 10, 11, 12, 13], 10), [10, 11, 9, 12, 8, 13, 7]);
});

test('consolidateHistoryByBook collapses multiple page logs into one entry per book', () => {
  const logs = [
    {
      historyId: 'h1',
      ownerId: 'u1',
      bookId: 'celestial-cartography-1884',
      bookTitle: 'Compendium of Celestial Cartography',
      pageNumber: 1,
      pagesRead: 1,
      totalPages: 14,
      timestamp: '2026-02-01T10:00:00.000Z',
    },
    {
      historyId: 'h2',
      ownerId: 'u1',
      bookId: 'celestial-cartography-1884',
      bookTitle: 'Compendium of Celestial Cartography',
      pageNumber: 3,
      pagesRead: 2,
      totalPages: 14,
      timestamp: '2026-02-01T10:01:00.000Z',
    },
    {
      historyId: 'h3',
      ownerId: 'u1',
      bookId: 'botanicals-old-world',
      bookTitle: 'Botanicals of the Old World',
      pageNumber: 14,
      pagesRead: 14,
      totalPages: 14,
      timestamp: '2026-02-05T10:00:00.000Z',
    },
    {
      historyId: 'h4',
      ownerId: 'u1',
      bookId: 'deleted-book',
      bookTitle: 'Lost Treatise',
      pageNumber: 5,
      pagesRead: 5,
      totalPages: 20,
      timestamp: '2026-01-15T09:00:00.000Z',
    },
    {
      historyId: 'h5',
      ownerId: 'u1',
      bookId: 'deleted-book',
      bookTitle: 'Lost Treatise',
      pageNumber: 8,
      pagesRead: 3,
      totalPages: 20,
      timestamp: '2026-01-15T09:00:00.000Z',
    },
  ];

  const consolidated = consolidateHistoryByBook(logs, sampleBooks);
  assert.equal(consolidated.length, 3);
  assert.equal(consolidated[0].bookId, 'botanicals-old-world');
  assert.equal(consolidated[1].bookId, 'celestial-cartography-1884');
  // Reflects linked book's latest currentPage (4) and accumulated pagesRead (3)
  assert.equal(consolidated[1].pageNumber, 4);
  assert.equal(consolidated[1].pagesRead, 3);
  assert.equal(consolidated[2].bookId, 'deleted-book');
  assert.equal(consolidated[2].pageNumber, 8);
});

