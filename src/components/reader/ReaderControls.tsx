import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ReaderSurfaceTheme } from './ReadingEnvironment';

interface ReaderControlsProps {
  currentPage: number;
  totalPages: number;
  canPrev: boolean;
  canNext: boolean;
  zoomed: boolean;
  singlePage: boolean;
  paperTexture: boolean;
  showPaperTextureToggle: boolean;
  soundEnabled: boolean;
  surfaceTheme: ReaderSurfaceTheme;
  settingsOpen: boolean;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSetZoom: (zoomed: boolean) => void;
  onSetSinglePage: (single: boolean) => void;
  onTogglePaperTexture: () => void;
  onSelectSurfaceTheme: (theme: ReaderSurfaceTheme) => void;
  onToggleSound: () => void;
}

const THEME_SWATCHES: Array<{
  id: ReaderSurfaceTheme;
  label: string;
  bgClass: string;
}> = [
  { id: 'night-ink', label: 'Night ink theme', bgClass: 'bg-[#171717]' },
  { id: 'charcoal', label: 'Charcoal theme', bgClass: 'bg-[#272624]' },
  { id: 'warm-paper', label: 'Warm paper theme', bgClass: 'bg-[#FBE5D6]' },
  { id: 'soft-white', label: 'Soft warm white theme', bgClass: 'bg-[#FAF9F7]' },
  { id: 'pure-white', label: 'Pure white theme', bgClass: 'bg-[#FFFFFF]' },
];

export function ReaderControls({
  currentPage,
  totalPages,
  canPrev,
  canNext,
  zoomed,
  singlePage,
  paperTexture,
  showPaperTextureToggle,
  soundEnabled,
  surfaceTheme,
  settingsOpen,
  onToggleSettings,
  onCloseSettings,
  onPrev,
  onNext,
  onSetZoom,
  onSetSinglePage,
  onTogglePaperTexture,
  onSelectSurfaceTheme,
  onToggleSound,
}: ReaderControlsProps) {
  return (
    <>
      {/* Floating Bottom Control Pill Dock */}
      <nav
        aria-label="Reading Desk Controls"
        className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 max-w-[calc(100vw-20px)]"
      >
        {/* Compact Page Counter & Prev/Next Pill */}
        <div className="inline-flex items-center gap-1 rounded-full bg-[#171717] text-[#FFFFFF] px-2 py-1.5 shadow-xl">
          <button
            type="button"
            onClick={onPrev}
            disabled={!canPrev}
            aria-label="Previous Folio"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-[#FFFFFF]/15 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="font-label text-xs font-medium tabular-nums px-1.5 whitespace-nowrap">
            {currentPage} / {Math.max(1, totalPages)}
          </span>
          <button
            type="button"
            onClick={onNext}
            disabled={!canNext}
            aria-label="Next Folio"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-[#FFFFFF]/15 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Segmented Single Page / Spread Switcher */}
        <div
          role="tablist"
          aria-label="Reading layout"
          className="inline-flex items-center rounded-full bg-[#171717] p-1 gap-0.5 shadow-xl"
        >
          <button
            role="tab"
            type="button"
            aria-selected={singlePage}
            onClick={() => onSetSinglePage(true)}
            className={`rounded-full px-3 sm:px-3.5 py-1 font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              singlePage
                ? 'bg-[#FFFFFF] text-[#171717]'
                : 'text-[#FFFFFF]/80 hover:text-[#FFFFFF]'
            }`}
          >
            Single Page
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={!singlePage}
            onClick={() => onSetSinglePage(false)}
            className={`rounded-full px-3 sm:px-3.5 py-1 font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              !singlePage
                ? 'bg-[#FFFFFF] text-[#171717]'
                : 'text-[#FFFFFF]/80 hover:text-[#FFFFFF]'
            }`}
          >
            Spread
          </button>
        </div>

        {/* Paper Texture Toggle (PDFs) */}
        {showPaperTextureToggle && (
          <button
            type="button"
            onClick={onTogglePaperTexture}
            aria-label={
              paperTexture
                ? 'Disable paper grain overlay'
                : 'Enable paper grain overlay'
            }
            aria-pressed={paperTexture}
            title={paperTexture ? 'Paper Grain: On' : 'Paper Grain: Off'}
            className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full shadow-xl font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              paperTexture
                ? 'bg-[#B83B5E] text-[#FFFFFF]'
                : 'bg-[#171717] text-[#FFFFFF]/80 hover:text-[#FFFFFF]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Paper Grain</span>
          </button>
        )}

        {/* Theme & Typography Settings Button */}
        <button
          type="button"
          onClick={onToggleSettings}
          aria-label="Themes and settings"
          aria-expanded={settingsOpen}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#171717] text-[#FFFFFF] shadow-xl font-headline text-sm font-semibold hover:opacity-90 cursor-pointer shrink-0"
        >
          TT
        </button>
      </nav>

      {/* Floating Themes & Settings Sheet */}
      {settingsOpen && (
        <section
          role="dialog"
          aria-label="Themes and settings"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-sm z-40 rounded-2xl bg-[#FFFFFF] text-[#171717] p-5 shadow-2xl border border-[#E6E4E0] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-2xl font-semibold text-[#171717]">
              Themes and settings
            </h2>
            <button
              type="button"
              onClick={onCloseSettings}
              aria-label="Close themes and settings"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-[#F3F3F3] text-[#171717] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scale, Sound & Brightness Row */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => onSetZoom(false)}
              aria-pressed={!zoomed}
              className={`rounded-lg py-2 font-body text-xs font-medium transition-colors cursor-pointer ${
                !zoomed
                  ? 'bg-[#171717] text-[#FFFFFF]'
                  : 'bg-[#F3F3F3] text-[#171717] hover:bg-[#EAE8E4]'
              }`}
            >
              A- (1x)
            </button>
            <button
              type="button"
              onClick={() => onSetZoom(true)}
              aria-pressed={zoomed}
              className={`rounded-lg py-2 font-body text-sm font-medium transition-colors cursor-pointer ${
                zoomed
                  ? 'bg-[#171717] text-[#FFFFFF]'
                  : 'bg-[#F3F3F3] text-[#171717] hover:bg-[#EAE8E4]'
              }`}
            >
              A+ (1.5x)
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute page turn sound' : 'Enable page turn sound'}
              className={`rounded-lg py-2 flex items-center justify-center gap-1 font-label text-xs font-medium transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-[#171717] text-[#FFFFFF]'
                  : 'bg-[#F3F3F3] text-[#595959] hover:bg-[#EAE8E4]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Audio</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onSelectSurfaceTheme(
                  surfaceTheme === 'pure-white' ? 'soft-white' : 'pure-white'
                )
              }
              aria-label="Toggle bright daylight paper"
              className="rounded-lg bg-[#F3F3F3] text-[#171717] hover:bg-[#EAE8E4] py-2 flex items-center justify-center cursor-pointer"
            >
              <Sun className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* 5 Background Theme Swatches */}
          <div className="space-y-2">
            <p className="font-label text-xs font-medium text-[#595959]">
              Reading Surface
            </p>
            <div className="flex items-center justify-between pt-0.5">
              {THEME_SWATCHES.map((swatch) => {
                const active = surfaceTheme === swatch.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => onSelectSurfaceTheme(swatch.id)}
                    aria-label={swatch.label}
                    aria-pressed={active}
                    className={`w-9 h-9 rounded-full ${swatch.bgClass} transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#171717] ring-offset-2 scale-105'
                        : 'border border-[#E6E4E0] hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
