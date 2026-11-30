import type { BookRecord } from '../types/book';
import { CURATED_BOOK_CONTENT } from './sampleContent';

export interface CuratedBookDefinition {
  bookId: string;
  title: string;
  author: string;
  publicationYear: string;
  genre: string;
  description: string;
  coverColor: 'navy' | 'forest' | 'oxblood' | 'espresso';
  totalPages: number;
}

export const CURATED_BOOKS: CuratedBookDefinition[] = [
  {
    bookId: 'celestial-cartography-1884',
    title: 'Compendium of Celestial Cartography',
    author: 'Prof. Arthur Pendelton',
    publicationYear: '1884',
    genre: 'Astronomy & Star Charts',
    description:
      'Copperplate projections of the celestial sphere, circumpolar asterisms, lunar terminator observations, and navigational astrolabes.',
    coverColor: 'navy',
    totalPages: CURATED_BOOK_CONTENT['celestial-cartography-1884'].length,
  },
  {
    bookId: 'botanicals-old-world',
    title: 'Botanicals of the Old World',
    author: 'Dr. Clara Hawthorne',
    publicationYear: '1872',
    genre: 'Botany & Herbalism',
    description:
      'Pressed European simples, cloister physic gardens, flower cross-sections, rootlore, and copper-alembic apothecary distillations.',
    coverColor: 'forest',
    totalPages: CURATED_BOOK_CONTENT['botanicals-old-world'].length,
  },
  {
    bookId: 'clockwork-and-brass',
    title: 'Chronicles of Clockwork & Brass',
    author: 'Master Horologist H. Whitmore',
    publicationYear: '1891',
    genre: 'Engineering & Horology',
    description:
      'Treatise on Graham deadbeat escapements, epicycloidal gear trains, compensated pendulums, marine chronometers, and brass automata.',
    coverColor: 'oxblood',
    totalPages: CURATED_BOOK_CONTENT['clockwork-and-brass'].length,
  },
  {
    bookId: 'raven-and-tales',
    title: 'The Raven & Other Tales',
    author: 'Edgar Allan Poe & Archival Compilers',
    publicationYear: '1845',
    genre: 'Gothic Literature',
    description:
      'Candlelit nocturnal verse, original Victorian gothic chronicles, and meditations from the midnight archive.',
    coverColor: 'espresso',
    totalPages: CURATED_BOOK_CONTENT['raven-and-tales'].length,
  },
];

export function buildDefaultCuratedBookRecords(ownerId: string): BookRecord[] {
  const baseDate = '2026-01-15T12:00:00.000Z';
  return CURATED_BOOKS.map((def) => ({
    bookId: def.bookId,
    ownerId,
    title: def.title,
    author: def.author,
    description: def.description,
    publicationYear: def.publicationYear,
    genre: def.genre,
    sourceType: 'curated',
    coverColor: def.coverColor,
    totalPages: def.totalPages,
    currentPage: 0,
    highestPageReached: 0,
    favorite: def.bookId === 'celestial-cartography-1884',
    completed: false,
    dateAdded: baseDate,
    lastOpened: '',
  }));
}
