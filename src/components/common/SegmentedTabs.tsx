interface SegmentedTabsProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  items: ReadonlyArray<{ id: T; label: string; count?: number }>;
}

/** Horizontally scrollable pill tabs (bleed to screen edge on mobile). */
export function SegmentedTabs<T extends string>({
  label,
  value,
  onChange,
  items,
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-row -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5"
    >
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-2 h-9 px-4 rounded-full font-label text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              active
                ? 'bg-ink text-on-ink'
                : 'bg-chip text-ink-2 hover:bg-chip-hover hover:text-ink'
            }`}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={`min-w-5 rounded-full px-1.5 text-[11px] leading-5 tabular-nums ${
                  active ? 'bg-on-ink/20 text-on-ink' : 'bg-card text-ink-3'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
