import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface GuestAccessProps {
  redirectTo?: string;
}

export function GuestAccess({ redirectTo = '/library' }: GuestAccessProps) {
  const { enterGuest } = useAuth();
  const navigate = useNavigate();

  const handleEnterGuest = () => {
    enterGuest();
    navigate(redirectTo);
  };

  return (
    <div className="pt-4 border-t border-[#E6E4E0] flex flex-col gap-2">
      <button
        type="button"
        onClick={handleEnterGuest}
        className="inline-flex items-center justify-center w-full rounded-full bg-[#F3F3F3] text-[#171717] py-2.5 px-4 font-label text-xs font-medium hover:bg-[#EAE8E4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]/30"
      >
        Continue as Visiting Scholar
      </button>
      <p className="font-body text-xs text-center text-[#6E6E6E]">
        Explore curated editions, upload local PDFs, and save bookmarks in browser storage.
      </p>
    </div>
  );
}
