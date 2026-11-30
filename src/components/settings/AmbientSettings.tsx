import React, { useState } from 'react';
import { CheckCircle2, Circle, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAmbientSettings } from '../../hooks/useAmbientSettings';
import { useAuth } from '../../hooks/useAuth';
import type { CrestId, ReadingEnvironmentMode } from '../../types/user';

const ENVIRONMENTS: Array<{
  id: ReadingEnvironmentMode;
  title: string;
  description: string;
  outerPreviewClass: string;
  folioPreviewClass: string;
  folioTextClass: string;
}> = [
  {
    id: 'candlelit',
    title: 'Soft White Paper',
    description: 'Warm archival paper with crisp ink for long sessions.',
    outerPreviewClass: 'bg-[#FAF9F7] border-[#E6E4E0]',
    folioPreviewClass: 'bg-[#FFFFFF] border-[#E6E4E0]',
    folioTextClass: 'text-[#171717]',
  },
  {
    id: 'conservatory',
    title: 'Morning Conservatory',
    description: 'Pure bright white surface with sunlit editorial contrast.',
    outerPreviewClass: 'bg-[#FFFFFF] border-[#E6E4E0]',
    folioPreviewClass: 'bg-[#FAF9F7] border-[#E6E4E0]',
    folioTextClass: 'text-[#171717]',
  },
  {
    id: 'midnight',
    title: 'Night Ink',
    description: 'Deep charcoal and obsidian background for low-light reading.',
    outerPreviewClass: 'bg-[#171717] border-[#383634]',
    folioPreviewClass: 'bg-[#272624] border-[#383634]',
    folioTextClass: 'text-[#FAF9F7]',
  },
];

const CRESTS: Array<{ id: CrestId; label: string }> = [
  { id: 'owl', label: 'Nocturnal Owl' },
  { id: 'astrolabe', label: 'Brass Astrolabe' },
  { id: 'quill', label: 'Archival Quill' },
  { id: 'botanical', label: 'Physic Herb' },
  { id: 'horology', label: 'Chronometer' },
  { id: 'raven', label: 'Gothic Raven' },
];

export function AmbientSettings() {
  const navigate = useNavigate();
  const { user, updateIdentity, signOut } = useAuth();
  const { preferences, savePreferences } = useAmbientSettings();

  const [env, setEnv] = useState<ReadingEnvironmentMode>(preferences.environment);
  const [soundEnabled, setSoundEnabled] = useState(preferences.soundEnabled);
  const [defaultZoom, setDefaultZoom] = useState<1 | 1.25 | 1.5>(
    preferences.defaultZoom
  );
  const [pageTurnPhysics, setPageTurnPhysics] = useState(
    preferences.pageTurnPhysics
  );

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [crestId, setCrestId] = useState<CrestId>(user?.crestId || 'owl');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await savePreferences({
        environment: env,
        soundEnabled,
        defaultZoom,
        pageTurnPhysics,
      });
      if (displayName.trim() && user) {
        await updateIdentity(displayName.trim(), crestId);
      }
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col gap-8 max-w-5xl w-full mx-auto"
    >
      <header className="flex flex-col gap-1 border-b border-[#E6E4E0] pb-6">
        <span className="font-label text-xs font-medium text-[#B83B5E]">
          Study Atmosphere &amp; Instruments
        </span>
        <h1 className="font-headline text-3xl sm:text-4xl font-semibold text-[#171717]">
          Reading Preferences
        </h1>
        <p className="font-body text-sm sm:text-base text-[#595959]">
          Calibrate your default reading theme, page-turn audio, and scholar identity.
        </p>
      </header>

      {/* Three Environment Previews */}
      <section aria-label="Reading Environment Themes" className="flex flex-col gap-4">
        <h2 className="font-title text-lg font-semibold text-[#171717]">
          Reader Surface Theme
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ENVIRONMENTS.map((item) => {
            const active = env === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setEnv(item.id);
                  setSavedNotice(false);
                }}
                className={`text-left rounded-2xl bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4 shadow-sm transition-all cursor-pointer ${
                  active
                    ? 'border-2 border-[#171717] shadow-md'
                    : 'border border-[#E6E4E0] hover:border-[#6E6E6E]'
                }`}
              >
                <div
                  className={`h-28 rounded-xl border p-4 flex items-center justify-center ${item.outerPreviewClass}`}
                >
                  <div
                    className={`w-24 h-16 rounded-lg border flex items-center justify-center shadow-sm ${item.folioPreviewClass}`}
                  >
                    <span className={`font-mono text-xs ${item.folioTextClass}`}>
                      Fol. XII
                    </span>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-title text-base font-semibold text-[#171717]">
                      {item.title}
                    </h3>
                    <p className="font-body text-xs text-[#595959] mt-0.5">
                      {item.description}
                    </p>
                  </div>
                  {active ? (
                    <CheckCircle2
                      className="w-5 h-5 text-[#B83B5E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="w-5 h-5 text-[#6E6E6E]/40 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Reading Preferences Card */}
      <section
        aria-label="Reading Preferences"
        className="rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0]/80 p-6 sm:p-8 flex flex-col gap-5 shadow-sm"
      >
        <h2 className="font-title text-lg font-semibold text-[#171717] border-b border-[#E6E4E0] pb-3">
          Audio &amp; Magnification
        </h2>

        <div className="flex flex-col divide-y divide-[#E6E4E0]/70">
          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-title text-sm font-semibold text-[#171717]">
                Page-Turn &amp; Paper Rustle Audio
              </h3>
              <p className="font-body text-xs text-[#595959] mt-0.5">
                Synthesized Web Audio cotton-rag page-turn sound cues.
              </p>
            </div>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => {
                setSoundEnabled(e.target.checked);
                setSavedNotice(false);
              }}
              aria-label="Toggle ambient audio"
              className="w-5 h-5 rounded border-[#E6E4E0] accent-[#171717] cursor-pointer shrink-0"
            />
          </div>

          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-title text-sm font-semibold text-[#171717]">
                Default Magnifying Scale
              </h3>
              <p className="font-body text-xs text-[#595959] mt-0.5">
                Initial optical magnification when opening a folio.
              </p>
            </div>
            <select
              aria-label="Default zoom level"
              value={defaultZoom}
              onChange={(e) => {
                setDefaultZoom(Number(e.target.value) as 1 | 1.25 | 1.5);
                setSavedNotice(false);
              }}
              className="px-4 py-2 rounded-xl bg-[#FAF9F7] text-[#171717] border border-[#E6E4E0] font-label text-xs font-medium focus:border-[#171717] focus:outline-none cursor-pointer"
            >
              <option value={1}>1.0x (Standard)</option>
              <option value={1.25}>1.25x (Comfortable)</option>
              <option value={1.5}>1.5x (Magnified)</option>
            </select>
          </div>

          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-title text-sm font-semibold text-[#171717]">
                3D Page-Turn Physics
              </h3>
              <p className="font-body text-xs text-[#595959] mt-0.5">
                Curved parchment fold animation when turning pages.
              </p>
            </div>
            <input
              type="checkbox"
              checked={pageTurnPhysics}
              onChange={(e) => {
                setPageTurnPhysics(e.target.checked);
                setSavedNotice(false);
              }}
              aria-label="Toggle 3D page-turn physics"
              className="w-5 h-5 rounded border-[#E6E4E0] accent-[#171717] cursor-pointer shrink-0"
            />
          </div>
        </div>
      </section>

      {/* Scholar Identity & Session */}
      <section
        aria-label="Scholar Identity"
        className="rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0]/80 p-6 sm:p-8 flex flex-col gap-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4E0] pb-3">
          <h2 className="font-title text-lg font-semibold text-[#171717]">
            Scholar Identity
          </h2>
          <span className="font-mono text-xs text-[#6E6E6E]">
            {user?.isGuest ? 'Local Guest Vault' : user?.email}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-[#171717]">
              Scholar Name
            </span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                setSavedNotice(false);
              }}
              maxLength={80}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F7] text-[#171717] font-body text-sm border border-[#E6E4E0] focus:border-[#171717] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-[#171717]">
              Ex-Libris Seal
            </span>
            <select
              value={crestId}
              onChange={(e) => {
                setCrestId(e.target.value as CrestId);
                setSavedNotice(false);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F7] text-[#171717] font-body text-sm border border-[#E6E4E0] focus:border-[#171717] focus:outline-none cursor-pointer"
            >
              {CRESTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {savedNotice && (
          <div
            role="status"
            className="rounded-xl bg-[#DFE9E1] text-[#1C2E21] px-4 py-2.5 font-body text-sm"
          >
            Your reading preferences and scholar seal have been saved.
          </div>
        )}

        <footer className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F3F3F3] text-[#171717] hover:bg-[#EAE8E4] font-label text-xs font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>
              {user?.isGuest ? 'Leave Visiting Desk' : 'Sign Out'}
            </span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-[#171717] text-[#FFFFFF] shadow-sm hover:opacity-90 font-label text-sm font-medium transition-opacity cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </footer>
      </section>
    </form>
  );
}
