import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { firebaseProjectId } from '../../services/firebase';
import { buildFirebaseConsoleAuthUrl } from '../../utils/libraryLogic';

export interface AuthUiError {
  message: string;
  code?: string;
}

interface AuthErrorAlertProps {
  error: AuthUiError | string | null;
}

export function AuthErrorAlert({ error }: AuthErrorAlertProps) {
  const [copied, setCopied] = useState(false);

  if (!error) return null;

  const message = typeof error === 'string' ? error : error.message;
  const code = typeof error === 'string' ? undefined : error.code;
  const hostname =
    typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : '';

  const isUnauthorizedDomain = code === 'auth/unauthorized-domain';
  const isOperationNotAllowed = code === 'auth/operation-not-allowed';
  const consoleUrl = isUnauthorizedDomain
    ? buildFirebaseConsoleAuthUrl(firebaseProjectId, 'settings')
    : isOperationNotAllowed
    ? buildFirebaseConsoleAuthUrl(firebaseProjectId, 'providers')
    : null;

  const handleCopyDomain = async () => {
    if (!hostname) return;
    try {
      await navigator.clipboard.writeText(hostname);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="alert"
      className="p-3.5 rounded-2xl bg-danger/10 border border-danger/30 text-danger font-body text-xs sm:text-sm space-y-2.5"
    >
      <p className="leading-relaxed">{message}</p>

      {isUnauthorizedDomain && hostname && (
        <div className="rounded-xl bg-paper/90 border border-danger/25 p-2.5 space-y-2 text-ink">
          <div className="flex items-center justify-between gap-2">
            <code className="font-mono text-[11px] sm:text-xs text-ink break-all select-all">
              {hostname}
            </code>
            <button
              type="button"
              onClick={handleCopyDomain}
              aria-label="Copy current domain"
              className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-chip hover:bg-chip-hover border border-line px-2 py-1 font-label text-[11px] font-medium text-ink transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-success" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>Copy domain</span>
                </>
              )}
            </button>
          </div>
          <p className="font-body text-[11px] leading-relaxed text-ink-2">
            Project owners: add this domain in Firebase Console → Authentication → Settings →
            Authorized domains.
          </p>
          {consoleUrl && (
            <a
              href={consoleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-label text-[11px] font-medium text-accent hover:underline"
            >
              <span>Open Firebase Auth Settings</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
        </div>
      )}

      {isOperationNotAllowed && consoleUrl && (
        <a
          href={consoleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-label text-xs font-medium text-ink underline underline-offset-2 hover:opacity-80"
        >
          <span>Open Firebase Sign-in Providers</span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
