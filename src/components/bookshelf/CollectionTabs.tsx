import type { CollectionFilter } from '../../types/book';
import { SegmentedTabs } from '../common/SegmentedTabs';

interface CollectionTabsProps {
  activeFilter: CollectionFilter;
  onSelectFilter: (filter: CollectionFilter) => void;
  counts: {
    all: number;
    curated: number;
    personal: number;
    favorites: number;
  };
}

export function CollectionTabs({ activeFilter, onSelectFilter, counts }: CollectionTabsProps) {
  return (
    <SegmentedTabs
      label="Library collections"
      value={activeFilter}
      onChange={onSelectFilter}
      items={[
        { id: 'all', label: 'All books', count: counts.all },
        { id: 'curated', label: 'Curated', count: counts.curated },
        { id: 'personal', label: 'My PDFs', count: counts.personal },
        { id: 'favorites', label: 'Favourites', count: counts.favorites },
      ]}
    />
  );
}
