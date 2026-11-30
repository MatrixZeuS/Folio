import type { CollectionFilter } from '../../types/book';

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

export function CollectionTabs({
  activeFilter,
  onSelectFilter,
  counts,
}: CollectionTabsProps) {
  const tabs: Array<{ id: CollectionFilter; label: string; count: number }> = [
    { id: 'all', label: 'For You', count: counts.all },
    { id: 'curated', label: 'Curated Classics', count: counts.curated },
    { id: 'personal', label: 'Personal PDFs', count: counts.personal },
    { id: 'favorites', label: 'Favorites', count: counts.favorites },
  ];

  return (
    <div
      role="tablist"
      aria-label="Library Collections"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
    >
      {tabs.map((tab) => {
        const active = activeFilter === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onSelectFilter(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-label text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/25 ${
              active
                ? 'bg-[#171717] text-[#FFFFFF]'
                : 'bg-[#F3F3F3] text-[#595959] hover:bg-[#EAE8E4] hover:text-[#171717]'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                active ? 'bg-[#FFFFFF]/20 text-[#FFFFFF]' : 'text-[#6E6E6E]'
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
