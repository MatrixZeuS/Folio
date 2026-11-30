import { BookOpen, Clock, FolderHeart, Home, Library, Plus, Settings } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { UserLedger } from './UserLedger';

interface NavigationBarProps {
  onOpenUpload?: () => void;
  onOpenMobileMenu?: () => void;
  variant?: 'white' | 'surface';
}

export function NavigationBar({
  onOpenUpload,
  variant = 'surface',
}: NavigationBarProps) {
  const { user } = useAuth();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `font-label text-sm font-medium pb-0.5 border-b-2 whitespace-nowrap shrink-0 transition-colors duration-150 ${
      isActive
        ? 'text-[#171717] border-[#171717]'
        : 'text-[#595959] border-transparent hover:text-[#171717]'
    }`;

  const headerBg =
    variant === 'white' ? 'bg-[#FFFFFF]/95' : 'bg-[#FAF9F7]/95';

  return (
    <>
      <header
        className={`sticky top-0 z-30 ${headerBg} backdrop-blur-sm border-b border-[#E6E4E0]/70`}
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-8 py-3.5 flex items-center justify-between gap-2.5 sm:gap-8">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F3F3F3] text-[#171717] shrink-0">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-lg sm:text-2xl font-semibold text-[#171717] truncate">
              The Antiquarian Folio
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/library" className={navLinkClass}>
              My Bookshelf
            </NavLink>
            <NavLink to="/collection" className={navLinkClass}>
              Collection
            </NavLink>
            <NavLink to="/history" className={navLinkClass}>
              History
            </NavLink>
            <NavLink to="/settings" className={navLinkClass}>
              Settings
            </NavLink>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenUpload ? (
              <button
                type="button"
                onClick={onOpenUpload}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#171717] text-[#FFFFFF] px-3.5 sm:px-5 py-2 font-label text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/30"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Books</span>
              </button>
            ) : (
              <Link
                to="/library"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#171717] text-[#FFFFFF] px-3.5 sm:px-5 py-2 font-label text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Enter My Library</span>
                <span className="sm:hidden">Library</span>
              </Link>
            )}

            {user ? (
              <UserLedger compact />
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E6E4E0] px-4 py-2 font-label text-xs font-medium text-[#171717] hover:bg-[#F3F3F3] transition-colors whitespace-nowrap shrink-0"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-sm border-t border-[#E6E4E0] px-2 py-1.5"
      >
        <ul className="grid grid-cols-5 items-center text-center">
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-1 text-[11px] font-label font-medium ${
                  isActive ? 'text-[#171717]' : 'text-[#6E6E6E]'
                }`
              }
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Home</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/library"
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-1 text-[11px] font-label font-medium ${
                  isActive ? 'text-[#171717]' : 'text-[#6E6E6E]'
                }`
              }
            >
              <Library className="w-4 h-4" aria-hidden="true" />
              <span>Bookshelf</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/collection"
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-1 text-[11px] font-label font-medium ${
                  isActive ? 'text-[#171717]' : 'text-[#6E6E6E]'
                }`
              }
            >
              <FolderHeart className="w-4 h-4" aria-hidden="true" />
              <span>Collection</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/history"
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-1 text-[11px] font-label font-medium ${
                  isActive ? 'text-[#171717]' : 'text-[#6E6E6E]'
                }`
              }
            >
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>History</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-1 text-[11px] font-label font-medium ${
                  isActive ? 'text-[#171717]' : 'text-[#6E6E6E]'
                }`
              }
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
              <span>Settings</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </>
  );
}
