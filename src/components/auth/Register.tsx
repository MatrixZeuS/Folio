import React, { useState } from 'react';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { FolioMark } from '../common/FolioMark';
import { BrandMark } from '../layout/NavigationBar';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { CrestId } from '../../types/user';
import { extractAuthErrorCode, validatePasswordStrength } from '../../utils/libraryLogic';
import { AuthErrorAlert, type AuthUiError } from './AuthErrorAlert';
import { GuestAccess } from './GuestAccess';

const CRESTS: Array<{ id: CrestId; label: string }> = [
  { id: 'owl', label: 'Owl' },
  { id: 'astrolabe', label: 'Astrolabe' },
  { id: 'quill', label: 'Quill' },
  { id: 'botanical', label: 'Botanical' },
  { id: 'horology', label: 'Horology' },
  { id: 'raven', label: 'Raven' },
];

export function Register() {
  const { registerEmail, signInGoogle, authError, clearAuthError } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [crestId, setCrestId] = useState<CrestId>('astrolabe');
  const [showPassword, setShowPassword] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<AuthUiError | null>(null);

  const activeError = error || authError;

  const handleGoogleSignIn = async () => {
    setError(null);
    clearAuthError();
    setSubmitting(true);
    try {
      await signInGoogle();
      navigate('/library');
    } catch (err) {
      setError({
        message: err instanceof Error ? err.message : 'Google sign-in failed.',
        code: extractAuthErrorCode(err),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    clearAuthError();

    if (!displayName.trim()) {
      setError({ message: 'Please enter your name for your Ex-Libris profile.' });
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError({ message: 'Please enter a valid email address.' });
      return;
    }
    const pwdCheck = validatePasswordStrength(password);
    if (!pwdCheck.valid) {
      setError({ message: pwdCheck.message || 'Password does not meet security requirements.' });
      return;
    }
    if (password !== confirmPassword) {
      setError({ message: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      await registerEmail({
        displayName: displayName.trim(),
        email: email.trim(),
        password,
        crestId,
      });
      navigate('/library');
    } catch (err) {
      setError({
        message: err instanceof Error ? err.message : 'Registration failed.',
        code: extractAuthErrorCode(err),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-dvh w-full text-ink flex flex-col justify-between px-4 py-5 sm:px-8 sm:py-8">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4">
        <BrandMark compactBelow="sm" />
        <Link
          to="/"
          className="inline-flex items-center gap-1 h-9 px-3 rounded-full font-label text-sm font-medium text-ink-2 hover:text-ink hover:bg-chip transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Home
        </Link>
      </header>

      <div className="w-full max-w-md mx-auto my-auto py-6">
        <section
          aria-labelledby="register-heading"
          className="bg-card rounded-[28px] p-5 sm:p-8 shadow-xl border border-line/70 space-y-5"
        >
          <div className="text-center space-y-1.5">
            <FolioMark className="h-11 sm:h-12 w-auto mx-auto text-ink mb-2" />
            <h1
              id="register-heading"
              className="font-headline text-2xl sm:text-3xl font-semibold text-ink"
            >
              Create Your Folio
            </h1>
            <p className="font-body text-xs sm:text-sm text-ink-2">
              Keep your personal bookshelf, uploaded PDFs, and reading progress synced.
            </p>
          </div>

          <div className="grid grid-cols-2 rounded-full bg-chip p-1">
            <Link
              to="/login"
              className="rounded-full text-ink-2 hover:text-ink py-1.5 font-label text-xs font-medium text-center transition-colors"
            >
              Sign In
            </Link>
            <span className="rounded-full bg-card text-ink py-1.5 font-label text-xs font-medium text-center shadow-sm">
              Register
            </span>
          </div>

          <AuthErrorAlert error={activeError} />

          <div className="space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-ink text-on-ink py-3 px-4 font-label text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 shadow-sm"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12S6.6 21.8 12 21.8c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"
                />
                <path
                  fill="#4285F4"
                  d="M21.5 13.2H12v-3h9.4c.1.5.2 1 .2 1.6 0 .5-.1 1-.1 1.4z"
                />
                <path
                  fill="#FBBC05"
                  d="M6.2 14.3l-.7 2.4-2.5.1C2.5 15.3 2.2 13.7 2.2 12s.3-3.3.8-4.8l2.5.1.7 2.4C6 10.4 5.9 11.2 5.9 12s.1 1.6.3 2.3z"
                />
                <path
                  fill="#34A853"
                  d="M12 21.8c2.6 0 4.8-.9 6.4-2.4l-3.1-2.4c-.8.6-1.9 1-3.3 1-2.5 0-4.7-1.7-5.5-4l-2.6 2c1.6 3.3 4.9 5.8 8.1 5.8z"
                />
              </svg>
              <span>{submitting ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            <GuestAccess />

            <div className="pt-1 text-center">
              <button
                type="button"
                aria-expanded={showEmailForm}
                onClick={() => {
                  setShowEmailForm((prev) => !prev);
                  setError(null);
                }}
                className="font-label text-xs font-medium text-ink-2 hover:text-ink underline underline-offset-4 cursor-pointer"
              >
                {showEmailForm ? 'Hide email registration' : 'Register with email & password instead'}
              </button>
            </div>
          </div>

          {showEmailForm && (
            <form onSubmit={handleSubmit} className="space-y-3.5 pt-2 border-t border-line" noValidate>
              <div>
                <label
                  htmlFor="reg-name"
                  className="block font-label text-xs font-medium text-ink mb-1"
                >
                  Reader name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Clara Vance"
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 font-body text-sm text-ink placeholder:text-ink-3/70 focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block font-label text-xs font-medium text-ink mb-1"
                >
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@antiquarianfolio.org"
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 font-body text-sm text-ink placeholder:text-ink-3/70 focus:border-ink focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="register-password"
                    className="block font-label text-xs font-medium text-ink mb-1"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="register-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="8+ chars, 1 digit"
                      className="w-full rounded-xl border border-line bg-paper px-3 pr-9 py-2.5 font-body text-sm text-ink placeholder:text-ink-3/70 focus:border-ink focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-ink-2 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="block font-label text-xs font-medium text-ink mb-1"
                  >
                    Confirm
                  </label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 font-body text-sm text-ink placeholder:text-ink-3/70 focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <fieldset className="space-y-1.5">
                <legend className="font-label text-xs font-medium text-ink">
                  Ex-Libris Seal
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  {CRESTS.map((crest) => {
                    const selected = crestId === crest.id;
                    return (
                      <button
                        key={crest.id}
                        type="button"
                        onClick={() => setCrestId(crest.id)}
                        aria-pressed={selected}
                        className={`px-3 py-1 rounded-full font-label text-xs transition-colors cursor-pointer ${
                          selected
                            ? 'bg-ink text-on-ink font-medium'
                            : 'bg-chip text-ink-2 hover:bg-chip-hover'
                        }`}
                      >
                        {crest.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-chip text-ink border border-line py-2.5 font-label text-sm font-medium hover:bg-chip-hover transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Creating Account...' : 'Create Account with Email'}
              </button>
            </form>
          )}
        </section>
      </div>

      <footer className="text-center">
        <p className="font-label text-xs text-ink-3">
          The Antiquarian Folio · Personal Reading Edition
        </p>
      </footer>
    </main>
  );
}
