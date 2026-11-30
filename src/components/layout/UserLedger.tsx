import { LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getInitials } from '../../utils/libraryLogic';

interface UserLedgerProps {
  compact?: boolean;
  onAction?: () => void;
}

export function UserLedger({ compact = false, onAction }: UserLedgerProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const initials = getInitials(user.displayName);

  const handleSignOut = async () => {
    await signOut();
    onAction?.();
    navigate('/login');
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <span
          title={`${user.displayName}${user.isGuest ? ' (Visiting Scholar)' : ''}`}
          className="hidden lg:inline-flex items-center gap-1.5 font-label text-xs text-[#595959] truncate max-w-[130px]"
        >
          <User className="w-3.5 h-3.5 text-[#171717] shrink-0" aria-hidden="true" />
          <span className="truncate">{user.displayName}</span>
        </span>
        <button
          type="button"
          onClick={handleSignOut}
          aria-label="Sign out of library"
          title="Sign out"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FFFFFF] text-[#171717] border border-[#E6E4E0] hover:bg-[#F3F3F3] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/30"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E6E4E0]">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-full bg-[#171717] text-[#FFFFFF] flex items-center justify-center shrink-0">
          <span className="font-headline text-sm font-semibold">{initials}</span>
        </div>
        <div className="min-w-0">
          <p className="font-title text-sm font-semibold text-[#171717] truncate">
            {user.displayName}
          </p>
          <p className="font-body text-xs text-[#6E6E6E] truncate">
            {user.isGuest ? 'Visiting Scholar · Browser Vault' : user.email}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleSignOut}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3F3F3] text-[#171717] hover:bg-[#EAE8E4] font-label text-xs font-medium cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Sign out</span>
      </button>
    </div>
  );
}
