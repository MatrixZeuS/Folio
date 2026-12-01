import React, { useEffect, useState } from 'react';
import { Check, LogOut, Monitor, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAmbientSettings } from '../../hooks/useAmbientSettings';
import {
  APP_TEXTURES,
  PAGE_TEXTURES,
  useAppearance,
  type TextureId,
  type ThemeMode,
} from '../../hooks/useAppearance';
import { useAuth } from '../../hooks/useAuth';
import type { AmbientPreferences, CrestId, ReadingEnvironmentMode } from '../../types/user';
import { PageHeader } from '../common/PageHeader';
import { Avatar } from '../layout/AccountMenu';
import { TexturePicker } from './TexturePicker';

const THEMES: Array<{ id: ThemeMode; label: string; icon: typeof Sun; preview: [string, string, string] }> = [
  { id: 'light', label: 'Light', icon: Sun, preview: ['#FAF9F7', '#FFFFFF', '#171717'] },
  { id: 'dark', label: 'Dark', icon: Moon, preview: ['#121110', '#1C1B19', '#F2EFEA'] },
  { id: 'system', label: 'Auto', icon: Monitor, preview: ['#FAF9F7', '#1C1B19', '#8F8A83'] },
];

const ENVIRONMENTS: Array<{ id: ReadingEnvironmentMode; title: string; bg: string; page: string; fg: string }> = [
  { id: 'candlelit', title: 'Soft white', bg: '#FAF9F7', page: '#FFFFFF', fg: '#171717' },
  { id: 'conservatory', title: 'Bright white', bg: '#FFFFFF', page: '#FAF9F7', fg: '#171717' },
  { id: 'midnight', title: 'Night', bg: '#121212', page: '#272624', fg: '#FAF9F7' },
];

const CRESTS: Array<{ id: CrestId; label: string }> = [
  { id: 'owl', label: 'Nocturnal Owl' },
  { id: 'astrolabe', label: 'Brass Astrolabe' },
  { id: 'quill', label: 'Archival Quill' },
  { id: 'botanical', label: 'Physic Herb' },
  { id: 'horology', label: 'Chronometer' },
  { id: 'raven', label: 'Gothic Raven' },
];

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl bg-card border border-line/80 shadow-card p-5 sm:p-7 flex flex-col gap-5">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-title text-base sm:text-lg font-semibold text-ink">{title}</h2>
        {description && <p className="font-body text-sm text-ink-2">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Row({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <h3 className="font-title text-sm font-medium text-ink">{title}</h3>
        {hint && <p className="font-body text-xs text-ink-3 mt-0.5">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="switch"
    />
  );
}

export function AmbientSettings() {
  const navigate = useNavigate();
  const { user, updateIdentity, signOut } = useAuth();
  const { preferences, savePreferences } = useAmbientSettings();
  const { appearance, update } = useAppearance();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [crestId, setCrestId] = useState<CrestId>(user?.crestId || 'owl');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [lastPageTexture, setLastPageTexture] = useState<TextureId>(
    appearance.pageTexture !== 'none' ? appearance.pageTexture : 'vintage'
  );

  useEffect(() => {
    if (appearance.pageTexture !== 'none') {
      setLastPageTexture(appearance.pageTexture);
    }
  }, [appearance.pageTexture]);

  const profileDirty =
    displayName.trim() !== (user?.displayName || '') || crestId !== (user?.crestId || 'owl');

  const patchPrefs = (patch: Partial<AmbientPreferences>) => {
    void savePreferences({ ...preferences, ...patch });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !user) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      await updateIdentity(displayName.trim(), crestId);
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const fieldClass =
    'w-full h-11 px-3.5 rounded-xl bg-paper text-ink font-body text-sm border border-line focus:border-ink-3 focus:outline-none transition-colors';

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full max-w-4xl">
      <PageHeader
        kicker="Preferences"
        title="Settings"
        description="Changes apply instantly. Appearance settings are saved on this device."
      />

      <Card title="Appearance" description="Colour theme and the texture behind the app.">
        <div role="radiogroup" aria-label="Colour theme" className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {THEMES.map(({ id, label, icon: Icon, preview }) => {
            const active = appearance.theme === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => update({ theme: id })}
                className={`text-left rounded-2xl p-1.5 sm:p-2 transition-all cursor-pointer ${
                  active ? 'bg-chip ring-2 ring-ink' : 'bg-chip/60 hover:bg-chip'
                }`}
              >
                <span
                  className="relative block h-16 sm:h-24 rounded-xl overflow-hidden border border-black/5"
                  style={{
                    background:
                      id === 'system'
                        ? `linear-gradient(135deg, ${preview[0]} 50%, ${preview[1]} 50%)`
                        : preview[0],
                  }}
                >
                  <span
                    className="absolute left-2.5 right-6 top-2.5 sm:top-3.5 h-2 rounded-full opacity-80"
                    style={{ background: preview[2] }}
                  />
                  <span
                    className="absolute left-2.5 right-10 top-6 sm:top-8 h-2 rounded-full opacity-40"
                    style={{ background: preview[2] }}
                  />
                  <span
                    className="absolute left-2.5 bottom-2.5 w-8 sm:w-10 h-4 sm:h-5 rounded-md"
                    style={{ background: '#B83B5E' }}
                  />
                  {active && (
                    <span className="absolute top-1.5 right-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#171717] text-white">
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="flex items-center gap-1.5 px-1 pt-2 pb-0.5 font-label text-xs sm:text-sm font-medium text-ink">
                  <Icon className="w-3.5 h-3.5 text-ink-2 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 pt-2 border-t border-line">
          <h3 className="font-title text-sm font-medium text-ink pt-3">Background texture</h3>
          <TexturePicker
            label="Background texture"
            options={APP_TEXTURES}
            value={appearance.appTexture}
            onChange={(id) => update({ appTexture: id })}
            intensity={appearance.appTextureIntensity}
            onIntensityChange={(v) => update({ appTextureIntensity: v })}
            columns={3}
          />
        </div>
      </Card>

      <Card
        title="Reading"
        description="How pages look and feel when you open a book. You can also change these from inside the reader."
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-title text-sm font-medium text-ink">Page texture</h3>
              <p className="font-body text-xs text-ink-3 mt-0.5">
                Optional tactile paper finish applied over reading pages.
              </p>
            </div>
            <Switch
              label="Optional page texture"
              checked={appearance.pageTexture !== 'none'}
              onChange={(enabled) =>
                update({ pageTexture: enabled ? lastPageTexture : 'none' })
              }
            />
          </div>
          <TexturePicker
            label="Page texture"
            options={PAGE_TEXTURES}
            value={appearance.pageTexture}
            onChange={(id) => {
              if (id !== 'none') setLastPageTexture(id);
              update({ pageTexture: id });
            }}
            intensity={appearance.pageTextureIntensity}
            onIntensityChange={(v) => update({ pageTextureIntensity: v })}
          />
        </div>

        <div className="flex flex-col gap-3 pt-5 border-t border-line">
          <h3 className="font-title text-sm font-medium text-ink">Default reader background</h3>
          <div role="radiogroup" aria-label="Default reader background" className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {ENVIRONMENTS.map((env) => {
              const active = preferences.environment === env.id;
              return (
                <button
                  key={env.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => patchPrefs({ environment: env.id })}
                  className={`rounded-2xl p-1.5 sm:p-2 text-left transition-all cursor-pointer ${
                    active ? 'bg-chip ring-2 ring-ink' : 'bg-chip/60 hover:bg-chip'
                  }`}
                >
                  <span
                    className="flex items-center justify-center h-16 sm:h-20 rounded-xl border border-black/5"
                    style={{ background: env.bg }}
                  >
                    <span
                      className="w-14 sm:w-20 h-9 sm:h-12 rounded-md shadow-sm flex items-center justify-center font-headline text-sm sm:text-base font-semibold"
                      style={{ background: env.page, color: env.fg }}
                    >
                      Aa
                    </span>
                  </span>
                  <span className="block px-1 pt-2 pb-0.5 font-label text-xs sm:text-sm font-medium text-ink truncate">
                    {env.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col divide-y divide-line border-t border-line pt-5">
          <Row title="Page-turn sound" hint="A soft paper rustle on every turn">
            <Switch
              label="Page-turn sound"
              checked={preferences.soundEnabled}
              onChange={(v) => patchPrefs({ soundEnabled: v })}
            />
          </Row>
          <Row title="3D page curl" hint="Realistic folding animation when turning">
            <Switch
              label="3D page curl"
              checked={preferences.pageTurnPhysics}
              onChange={(v) => patchPrefs({ pageTurnPhysics: v })}
            />
          </Row>
          <Row title="Default page size" hint="Initial magnification when opening a book">
            <select
              aria-label="Default page size"
              value={preferences.defaultZoom}
              onChange={(e) => patchPrefs({ defaultZoom: Number(e.target.value) as 1 | 1.25 | 1.5 })}
              className="h-10 px-3 rounded-xl bg-paper text-ink border border-line font-label text-sm focus:border-ink-3 focus:outline-none cursor-pointer"
            >
              <option value={1}>Fit</option>
              <option value={1.25}>Comfortable</option>
              <option value={1.5}>Large</option>
            </select>
          </Row>
        </div>
      </Card>

      <form onSubmit={handleSaveProfile}>
        <Card title="Profile">
          <div className="flex items-center gap-4">
            <Avatar name={displayName || user?.displayName || 'Scholar'} size={52} />
            <div className="min-w-0">
              <p className="font-title text-base font-semibold text-ink truncate">
                {displayName || user?.displayName}
              </p>
              <p className="font-body text-xs text-ink-3 truncate">
                {user?.isGuest ? 'Guest — your library is saved in this browser' : user?.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-medium text-ink-2">Display name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  setSavedNotice(false);
                }}
                maxLength={80}
                className={fieldClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-medium text-ink-2">Ex-libris seal</span>
              <select
                value={crestId}
                onChange={(e) => {
                  setCrestId(e.target.value as CrestId);
                  setSavedNotice(false);
                }}
                className={`${fieldClass} cursor-pointer`}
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
            <div role="status" className="rounded-xl bg-success-soft text-on-success-soft px-4 py-2.5 font-body text-sm">
              Profile saved.
            </div>
          )}

          <footer className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full text-danger hover:bg-danger-soft font-label text-sm font-medium transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              {user?.isGuest ? 'Leave guest session' : 'Sign out'}
            </button>
            <button
              type="submit"
              disabled={saving || !profileDirty || !displayName.trim()}
              className="h-11 px-6 rounded-full bg-ink text-on-ink font-label text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving…' : 'Save profile'}
            </button>
          </footer>
        </Card>
      </form>
    </div>
  );
}
