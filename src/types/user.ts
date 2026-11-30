export type CrestId = 'owl' | 'astrolabe' | 'quill' | 'botanical' | 'horology' | 'raven';

export type ReadingEnvironmentMode = 'candlelit' | 'conservatory' | 'midnight';

export interface AmbientPreferences {
  environment: ReadingEnvironmentMode;
  soundEnabled: boolean;
  defaultZoom: 1 | 1.25 | 1.5;
  pageTurnPhysics: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  crestId: CrestId;
  dateJoined: string;
  lastActiveAt: string;
  totalPagesRead: number;
  booksCompleted: number;
  isGuest: boolean;
  preferences: AmbientPreferences;
}
