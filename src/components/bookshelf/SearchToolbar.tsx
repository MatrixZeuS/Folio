import { ArrowUpDown, Search, X } from 'lucide-react';
import type { SortOption } from '../../types/book';

interface SearchToolbarProps {
  query: string;
  onQueryChange: (q: string) => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export function SearchToolbar({
  query,
  onQueryChange,
  sort,
  onSortChange,
}: SearchToolbarProps) {
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="relative flex-1 min-w-0">
        <Search
          className="w-4 h-4 text-ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Search library by title or author"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search title or author"
          className="w-full h-10 pl-10 pr-9 rounded-full bg-card text-ink placeholder:text-ink-3 font-body text-sm border border-line focus:border-ink-3 focus:outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Clear search query"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-ink-3 hover:text-ink cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <label className="relative flex items-center gap-2 shrink-0 h-10 px-3.5 rounded-full bg-card border border-line hover:border-ink-3 transition-colors">
        <ArrowUpDown className="w-3.5 h-3.5 text-ink-2 shrink-0" aria-hidden="true" />
        <span className="sr-only">Sort volumes</span>
        <select
          aria-label="Sort volumes"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="bg-transparent text-ink font-label text-[13px] font-medium focus:outline-none cursor-pointer max-w-[7.5rem] sm:max-w-none"
        >
          <option value="recent-read">Recent</option>
          <option value="recent-added">Newest</option>
          <option value="alphabetical">A–Z</option>
        </select>
      </label>
    </div>
  );
}
