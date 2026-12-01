import { Check } from 'lucide-react';
import type { TextureId, TextureOption } from '../../hooks/useAppearance';

interface TexturePickerProps {
  label: string;
  options: TextureOption[];
  value: TextureId;
  onChange: (id: TextureId) => void;
  intensity: number;
  onIntensityChange: (value: number) => void;
  columns?: 2 | 3;
  compact?: boolean;
}

/** Visual texture chooser with live swatches and an intensity slider. */
export function TexturePicker({
  label,
  options,
  value,
  onChange,
  intensity,
  onIntensityChange,
  columns = 3,
  compact = false,
}: TexturePickerProps) {
  return (
    <div className="flex flex-col gap-4">
      <div
        role="radiogroup"
        aria-label={label}
        className={`grid gap-2.5 ${
          columns === 3
            ? compact
              ? 'grid-cols-3'
              : 'grid-cols-2 sm:grid-cols-3'
            : 'grid-cols-2'
        }`}
      >
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.id)}
              className={`group text-left rounded-2xl p-1.5 transition-all cursor-pointer ${
                active ? 'bg-chip ring-2 ring-ink' : 'bg-chip/60 hover:bg-chip'
              }`}
            >
              <span
                className={`tex-swatch block w-full ${compact ? 'h-14' : 'h-20'} rounded-xl border border-black/5`}
                data-texture={opt.id}
                style={{ ['--swatch-opacity' as string]: String(Math.max(0.35, intensity / 100)) }}
              >
                {active && (
                  <span className="absolute top-1.5 right-1.5 z-10 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#171717] text-white">
                    <Check className="w-3 h-3" aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="block px-1 pt-1.5 pb-0.5">
                <span className="block font-label text-xs font-semibold text-ink truncate">{opt.label}</span>
                {!compact && (
                  <span className="block font-body text-[11px] text-ink-3 truncate">{opt.description}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <label className={`flex items-center gap-3 ${value === 'none' ? 'opacity-40 pointer-events-none' : ''}`}>
        <span className="font-label text-xs font-medium text-ink-2 w-16 shrink-0">Strength</span>
        <input
          type="range"
          min={10}
          max={100}
          step={5}
          value={intensity}
          disabled={value === 'none'}
          onChange={(e) => onIntensityChange(Number(e.target.value))}
          className="range flex-1"
          style={{ ['--range-pct' as string]: `${((intensity - 10) / 90) * 100}%` }}
          aria-label={`${label} strength`}
        />
        <span className="font-label text-xs tabular-nums text-ink-3 w-9 text-right">{intensity}%</span>
      </label>
    </div>
  );
}
