import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PAGE_TEXTURES, type TextureId } from '../../hooks/useAppearance';
import { TexturePicker } from '../settings/TexturePicker';
import { ReaderPanel } from './ReaderPanel';
import type { ReaderSurfaceTheme } from './ReadingEnvironment';

const SURFACES: Array<{ id: ReaderSurfaceTheme; label: string; bg: string; fg: string }> = [
  { id: 'pure-white', label: 'White', bg: '#FFFFFF', fg: '#171717' },
  { id: 'soft-white', label: 'Soft', bg: '#FAF9F7', fg: '#171717' },
  { id: 'warm-paper', label: 'Sepia', bg: '#F6E7D7', fg: '#3D2314' },
  { id: 'charcoal', label: 'Dusk', bg: '#272624', fg: '#FAF9F7' },
  { id: 'night-ink', label: 'Night', bg: '#121212', fg: '#F2EFEA' },
];

interface ReaderSettingsPanelProps {
  open: boolean;
  onClose: () => void;
  isNarrow: boolean;
  singlePage: boolean;
  onSetSinglePage: (v: boolean) => void;
  surfaceTheme: ReaderSurfaceTheme;
  onSelectSurface: (t: ReaderSurfaceTheme) => void;
  pageTexture: TextureId;
  onSelectTexture: (t: TextureId) => void;
  textureIntensity: number;
  onTextureIntensity: (v: number) => void;
  zoomed: boolean;
  onSetZoom: (v: boolean) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  pageTurnPhysics: boolean;
  onTogglePhysics: () => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 py-4 border-t border-line first:border-t-0 first:pt-1">
      <h3 className="font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-3">{title}</h3>
      {children}
    </section>
  );
}

function Segmented<T extends string | boolean>({
  value,
  onChange,
  items,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  items: Array<{ id: T; label: string }>;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-flow-col auto-cols-fr gap-1 rounded-full bg-chip p-1">
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={String(item.id)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(item.id)}
            className={`h-9 rounded-full font-label text-sm font-medium transition-colors cursor-pointer ${
              active ? 'bg-card text-ink shadow-card' : 'text-ink-2 hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

function ToggleRow({ label, hint, checked, onToggle }: { label: string; hint: string; checked: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="font-title text-sm font-medium text-ink">{label}</p>
        <p className="font-body text-xs text-ink-3">{hint}</p>
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onToggle} className="switch" />
    </div>
  );
}

export function ReaderSettingsPanel(props: ReaderSettingsPanelProps) {
  const {
    open, onClose, isNarrow, singlePage, onSetSinglePage, surfaceTheme, onSelectSurface,
    pageTexture, onSelectTexture, textureIntensity, onTextureIntensity, zoomed, onSetZoom,
    soundEnabled, onToggleSound, pageTurnPhysics, onTogglePhysics,
  } = props;

  const [lastTexture, setLastTexture] = useState<TextureId>(
    pageTexture !== 'none' ? pageTexture : 'vintage'
  );
  useEffect(() => {
    if (pageTexture !== 'none') setLastTexture(pageTexture);
  }, [pageTexture]);

  const textureEnabled = pageTexture !== 'none';

  return (
    <ReaderPanel open={open} onClose={onClose} title="Reading settings">
      <Section title="Background">
        <div role="radiogroup" aria-label="Reader background" className="grid grid-cols-5 gap-2">
          {SURFACES.map((s) => {
            const active = s.id === surfaceTheme;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectSurface(s.id)}
                className="flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <span
                  className={`w-full aspect-square max-w-12 rounded-2xl flex items-center justify-center font-headline text-lg font-semibold transition-shadow ${
                    active ? 'ring-2 ring-accent ring-offset-2 ring-offset-card' : 'ring-1 ring-black/10'
                  }`}
                  style={{ background: s.bg, color: s.fg }}
                >
                  Aa
                </span>
                <span className={`font-label text-[11px] ${active ? 'text-ink font-semibold' : 'text-ink-3'}`}>{s.label}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Page texture">
        <ToggleRow
          label="Paper texture overlay"
          hint="Optional grain, linen, laid, or vintage finish"
          checked={textureEnabled}
          onToggle={() => onSelectTexture(textureEnabled ? 'none' : lastTexture)}
        />
        <TexturePicker
          label="Page texture"
          options={PAGE_TEXTURES}
          value={pageTexture}
          onChange={(t) => {
            if (t !== 'none') setLastTexture(t);
            onSelectTexture(t);
          }}
          intensity={textureIntensity}
          onIntensityChange={onTextureIntensity}
          compact
        />
      </Section>

      <Section title="Layout">
        {isNarrow ? (
          <p className="font-body text-xs text-ink-3">Phones show one page at a time. Rotate or use a larger screen for two-page spreads.</p>
        ) : (
          <Segmented
            label="Page layout"
            value={singlePage}
            onChange={onSetSinglePage}
            items={[
              { id: true, label: 'Single page' },
              { id: false, label: 'Two-page spread' },
            ]}
          />
        )}
        <Segmented
          label="Page size"
          value={zoomed}
          onChange={onSetZoom}
          items={[
            { id: false, label: 'Fit' },
            { id: true, label: 'Enlarged' },
          ]}
        />
      </Section>

      <Section title="Feel">
        <ToggleRow label="Page-turn sound" hint="Soft paper rustle on each turn" checked={soundEnabled} onToggle={onToggleSound} />
        <ToggleRow label="3D page curl" hint="Realistic folding animation" checked={pageTurnPhysics} onToggle={onTogglePhysics} />
      </Section>

      <Link to="/settings" onClick={onClose} className="block pt-2 text-center font-label text-xs font-medium text-ink-2 hover:text-ink underline underline-offset-4">
        All preferences
      </Link>
    </ReaderPanel>
  );
}
