import { Clock, FolderHeart, Home, Library, Settings, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', shortLabel: 'Home', icon: Home, end: true },
  { to: '/library', label: 'Bookshelf', shortLabel: 'Shelf', icon: Library },
  { to: '/collection', label: 'Collection', shortLabel: 'Collection', icon: FolderHeart },
  { to: '/history', label: 'History', shortLabel: 'History', icon: Clock },
  { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];
