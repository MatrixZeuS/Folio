export type CoverColor = 'navy' | 'forest' | 'oxblood' | 'espresso';

export type BookSourceType = 'curated' | 'pdf' | 'cbz';

/** File formats that can be uploaded. */
export type UploadFormat = 'pdf' | 'cbz';

export type CollectionFilter = 'all' | 'curated' | 'personal' | 'favorites';

export type SortOption = 'recent-read' | 'recent-added' | 'alphabetical';

export interface CuratedPageSection {
  chapterTitle?: string;
  subtitle?: string;
  bodyParagraphs: string[];
  marginalia?: string;
  illustrationType?:
    | 'celestial-sphere'
    | 'constellation-map'
    | 'astrolabe'
    | 'lunar-phases'
    | 'planetary-orbits'
    | 'botanical-belladonna'
    | 'botanical-fern'
    | 'botanical-foxglove'
    | 'botanical-mandrake'
    | 'apothecary-still'
    | 'clockwork-escapement'
    | 'gear-train'
    | 'pendulum-diagram'
    | 'automaton-blueprint'
    | 'raven-arch'
    | 'candle-skull'
    | 'manor-moon'
    | 'quill-parchment';
  illustrationCaption?: string;
}

export interface BookRecord {
  bookId: string;
  ownerId: string;
  title: string;
  author: string;
  description?: string;
  publicationYear?: string;
  genre?: string;
  sourceType: BookSourceType;
  coverColor: CoverColor;
  coverImage?: string;
  totalPages: number;
  currentPage: number;
  highestPageReached: number;
  favorite: boolean;
  completed: boolean;
  dateAdded: string;
  lastOpened: string;
  storagePath?: string;
  downloadUrl?: string;
  fileName?: string;
  fileSize?: number;
}

export interface PdfUploadMetadata {
  title: string;
  author: string;
  description: string;
  coverColor: CoverColor;
}
