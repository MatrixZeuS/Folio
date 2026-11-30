import { X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { UserLedger } from './UserLedger';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onOpenUpload: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/library', label: 'My Bookshelf' },
  { to: '/collection', label: 'Collection' },
  { to: '/history', label: 'Reading History' },
  { to: '/settings', label: 'Settings' },
];

export function Sidebar({ open, onClose, onOpenUpload }: SidebarProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 md:hidden bg-[#171717]/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation"
    >
      <aside
        className="w-72 max-w-[85vw] h-full bg-[#FFFFFF] border-r border-[#E6E4E0] p-6 flex flex-col justify-between shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-[#E6E4E0] pb-4">
            <span className="font-headline text-xl font-semibold text-[#171717]">
              The Antiquarian Folio
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="w-9 h-9 rounded-full bg-[#171717] text-[#FFFFFF] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile Archive Navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 rounded-xl font-label text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#171717] text-[#FFFFFF]'
                      : 'text-[#595959] hover:bg-[#FAF9F7] hover:text-[#171717]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenUpload();
            }}
            className="w-full py-2.5 px-4 rounded-full bg-[#171717] text-[#FFFFFF] font-label font-medium text-sm cursor-pointer"
          >
            + Add Books
          </button>
        </div>

        <UserLedger onAction={onClose} />
      </aside>
    </div>
  );
}
