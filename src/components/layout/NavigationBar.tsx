import { BookOpen, Plus } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { AccountMenu } from './AccountMenu';
import { NAV_ITEMS } from './navItems';

interface NavigationBarProps {
  onOpenUpload?: () => void;
}

export function BrandMark({ compactBelow = 'lg' }: { compactBelow?: 'sm' | 'lg' | 'never' }) {
  const full =
    compactBelow === 'never' ? 'inline' : compactBelow === 'sm' ? 'hidden sm:inline' : 'hidden lg:inline';
  const short =
    compactBelow === 'never' ? 'hidden' : compactBelow === 'sm' ? 'sm:hidden' : 'lg:hidden';
  return (
    <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink-0" aria-label="The Antiquarian Folio — home">
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-ink text-on-ink shrink-0">
        <BookOpen className="w-[18px] h-[18px]" aria-hidden="true" />
      </span>
      <span className="font-headline text-[22px] leading-none font-semibold text-ink whitespace-nowrap">
        <span className={full}>The Antiquarian Folio</span>
        <span className={short}>Folio</span>
      </span>
    </Link>
  );
}

export function NavigationBar({ onOpenUpload }: NavigationBarProps) {
  const { user } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-40 bg-paper/85 backdrop-blur-md border-b border-line/80 supports-[backdrop-filter]:bg-paper/70">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <BrandMark />

          {user && (
            <nav aria-label="Primary" className="hidden md:flex items-center gap-1 rounded-full bg-chip/70 p-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-full px-3.5 lg:px-4 py-1.5 font-label text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-card text-ink shadow-card'
                        : 'text-ink-2 hover:text-ink'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <>
                {onOpenUpload && (
                  <button
                    type="button"
                    onClick={onOpenUpload}
                    aria-label="Add books"
                    className="inline-flex items-center justify-center gap-1.5 h-9 w-9 sm:w-auto sm:px-4 rounded-full bg-ink text-on-ink font-label text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Add books</span>
                  </button>
                )}
                <AccountMenu />
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center h-9 px-4 rounded-full font-label text-sm font-medium text-ink hover:bg-chip transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="hidden sm:inline-flex items-center h-9 px-4 rounded-full bg-ink text-on-ink font-label text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {user && <MobileTabBar />}
    </>
  );
}

function MobileTabBar() {
  return (
    <nav
      aria-label="Primary"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card/90 backdrop-blur-md border-t border-line pb-safe"
    >
      <ul className="grid grid-cols-5 h-16 px-1">
        {NAV_ITEMS.map(({ to, shortLabel, icon: Icon, end }) => (
          <li key={to} className="flex">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `group flex-1 flex flex-col items-center justify-center gap-1 font-label text-[11px] font-medium transition-colors ${
                  isActive ? 'text-ink' : 'text-ink-3'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`inline-flex items-center justify-center w-12 h-7 rounded-full transition-colors ${
                      isActive ? 'bg-chip-hover' : 'group-active:bg-chip'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.4 : 2} aria-hidden="true" />
                  </span>
                  <span>{shortLabel}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
