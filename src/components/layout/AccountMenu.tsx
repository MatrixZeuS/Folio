import { useEffect, useRef, useState } from 'react';
import { LogOut, Monitor, Moon, Settings, Sun } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppearance, type ThemeMode } from '../../hooks/useAppearance';
import { useAuth } from '../../hooks/useAuth';
import { getInitials } from '../../utils/libraryLogic';

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'Auto', icon: Monitor },
];

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = getInitials(name).replace(/\./g, '').slice(0, 2);
  return (
    <span
      className="inline-flex items-center justify-center rounded-full bg-ink text-on-ink font-label font-semibold shrink-0 select-none"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function AccountMenu() {
  const { user, signOut } = useAuth();
  const { appearance, update } = useAppearance();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;

  const handleSignOut = async () => {
    setOpen(false);
    await signOut();
    navigate('/login');
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${user.displayName}`}
        className="flex items-center gap-2 rounded-full p-0.5 lg:pr-3 hover:bg-chip transition-colors cursor-pointer"
      >
        <Avatar name={user.displayName} />
        <span className="hidden lg:block font-label text-sm font-medium text-ink max-w-[120px] truncate">
          {user.displayName}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] w-72 max-w-[calc(100vw-24px)] rounded-2xl bg-card border border-line shadow-pop p-2 z-50 animate-pop-in origin-top-right"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar name={user.displayName} size={40} />
            <div className="min-w-0">
              <p className="font-title text-sm font-semibold text-ink truncate">
                {user.displayName}
              </p>
              <p className="font-body text-xs text-ink-3 truncate">
                {user.isGuest ? 'Guest · saved on this device' : user.email}
              </p>
            </div>
          </div>

          <div className="px-3 pt-1 pb-3">
            <p className="font-label text-[11px] font-medium uppercase tracking-wider text-ink-3 mb-2">
              Theme
            </p>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-chip p-1" role="radiogroup" aria-label="Colour theme">
              {THEME_OPTIONS.map(({ id, label, icon: Icon }) => {
                const active = appearance.theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => update({ theme: id })}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-label text-xs font-medium transition-colors cursor-pointer ${
                      active ? 'bg-card text-ink shadow-card' : 'text-ink-2 hover:text-ink'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-line pt-1 mt-1">
            <Link
              to="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-label text-sm text-ink hover:bg-chip transition-colors"
            >
              <Settings className="w-4 h-4 text-ink-2" aria-hidden="true" />
              Settings &amp; appearance
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => void handleSignOut()}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 font-label text-sm text-danger hover:bg-danger-soft transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              {user.isGuest ? 'Leave guest session' : 'Sign out'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
