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
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full">
      <div className="relative flex-1">
        <Search
          className="w-4 h-4 text-[#6E6E6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Search library by title or author"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search title or author..."
          className="w-full pl-10 pr-9 py-2 rounded-full bg-[#FFFFFF] text-[#171717] placeholder:text-[#6E6E6E] font-body text-sm border border-[#E6E4E0] focus:border-[#171717] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Clear search query"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-[#6E6E6E] hover:text-[#171717] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <label className="flex items-center gap-2 shrink-0 px-3.5 py-2 rounded-full bg-[#FFFFFF] border border-[#E6E4E0]">
        <ArrowUpDown className="w-3.5 h-3.5 text-[#595959] shrink-0" aria-hidden="true" />
        <span className="sr-only">Sort volumes</span>
        <select
          aria-label="Sort volumes"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="bg-transparent text-[#171717] font-label text-xs font-medium focus:outline-none cursor-pointer"
        >
          <option value="recent-read">Recently Read</option>
          <option value="recent-added">Recently Added</option>
          <option value="alphabetical">Alphabetical</option>
        </select>
      </label>
    </div>
  );
}
