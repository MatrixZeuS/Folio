import React, { useMemo, useState } from 'react';
import { ChevronRight, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { FolioMark } from '../common/FolioMark';
import { BrandMark } from '../layout/NavigationBar';
import { Link, useNavigate } from 'react-router-dom';
import { CURATED_BOOKS } from '../../data/curatedBooks';
import { useAuth } from '../../hooks/useAuth';
import { generateBookCoverDataUrl } from '../../utils/canvasBookGenerator';
import { extractAuthErrorCode } from '../../utils/libraryLogic';
import { AuthErrorAlert, type AuthUiError } from './AuthErrorAlert';
import { GuestAccess } from './GuestAccess';

const ONBOARDING_STEPS = [
  {
    eyebrow: 'Step 1 of 3',
    title: 'Discover Your Next Favourite Book.',
    copy: 'Explore curated literary editions, illustrated atlases, and quiet classics tailored to your curiosity.',
    bookIdx: 0,
  },
  {
    eyebrow: 'Step 2 of 3',
    title: 'Build Your Personal Bookshelf.',
    copy: 'Organise your volumes by discipline, mark favourites, and bind your own PDF editions.',
    bookIdx: 1,
  },
  {
    eyebrow: 'Step 3 of 3',
    title: 'Read in Distraction-Free Comfort.',
    copy: 'Experience realistic 3D page turns, warm paper grain, and tailored study themes.',
    bookIdx: 2,
  },
];

export function Login() {
  const { signInEmail, signInGoogle, sendPasswordReset, authError, clearAuthError } = useAuth();
  const navigate = useNavigate();

  const [stepIdx, setStepIdx] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<AuthUiError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const stepCovers = useMemo(
    () =>
      CURATED_BOOKS.slice(0, 3).map((b) =>
        generateBookCoverDataUrl({
          bookId: b.bookId,
          title: b.title,
          author: b.author,
          publicationYear: b.publicationYear,
          coverColor: b.coverColor,
          genre: b.genre,
        })
      ),
    []
  );

  const activeStep = ONBOARDING_STEPS[stepIdx];
  const activeError = error || authError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    clearAuthError();
    setNotice(null);

    if (!email.trim()) {
      setError({ message: 'Please enter your email address.' });
      return;
    }

    if (resetMode) {
      setSubmitting(true);
      try {
        await sendPasswordReset(email);
        setNotice(
          'If an account exists for that email, a password reset link has been sent.'
        );
      } catch (err) {
        setError({
          message: err instanceof Error ? err.message : 'Unable to send reset email.',
          code: extractAuthErrorCode(err),
        });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError({ message: 'Please enter your password.' });
      return;
    }

    setSubmitting(true);
    try {
      await signInEmail(email, password);
      navigate('/library');
    } catch (err) {
      setError({
        message: err instanceof Error ? err.message : 'Sign-in failed.',
        code: extractAuthErrorCode(err),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    clearAuthError();
    setNotice(null);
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

  return (
    <main className="min-h-dvh w-full text-ink flex flex-col justify-between px-4 py-5 sm:px-8 sm:py-8">
      {/* Top Bar */}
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

      {/* Main Split: Editorial Tour + Clean White Sign In Sheet */}
      <div className="max-w-5xl w-full mx-auto my-auto py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Onboarding Preview (Desktop) */}
        <section
          aria-label="Library overview"
          className="hidden lg:flex lg:col-span-6 flex-col items-center text-center gap-6 px-4"
        >
          <div className="w-full max-w-xs grid grid-cols-3 gap-1.5">
            {ONBOARDING_STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Onboarding step ${idx + 1}`}
                onClick={() => setStepIdx(idx)}
                className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                  idx <= stepIdx ? 'bg-ink' : 'bg-line'
                }`}
              />
            ))}
          </div>

          <div className="space-y-2 max-w-md">
            <span className="inline-block rounded-full bg-accent-soft text-on-accent-soft px-3.5 py-1 font-label text-xs font-medium">
              {activeStep.eyebrow}
            </span>
            <h2 className="font-headline text-4xl font-semibold text-ink leading-tight text-balance">
              {activeStep.title}
            </h2>
            <p className="font-body text-sm text-ink-2 text-pretty">
              {activeStep.copy}
            </p>
          </div>

          {/* Fanned Book Cover Composition */}
          <div className="relative w-56 h-64 flex items-center justify-center my-2">
            <div className="absolute w-36 h-52 rounded-2xl bg-accent-soft -rotate-12 -translate-x-5 shadow-md" />
            <div className="absolute w-36 h-52 rounded-2xl bg-success-soft rotate-12 translate-x-5 shadow-md" />
            {stepCovers[activeStep.bookIdx] && (
              <img
                src={stepCovers[activeStep.bookIdx]}
                alt={CURATED_BOOKS[activeStep.bookIdx].title}
                className="relative z-10 w-40 h-56 object-cover rounded-[6px] shadow-xl"
              />
            )}
          </div>

          <button
            type="button"
            onClick={() => setStepIdx((prev) => (prev + 1) % ONBOARDING_STEPS.length)}
            className="inline-flex items-center gap-1.5 rounded-full bg-card border border-line px-5 py-2 font-label text-xs font-medium text-ink hover:bg-chip transition-colors cursor-pointer"
          >
            <span>Next Highlight</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </section>

        {/* Right: Clean White Authentication Card */}
        <section
          aria-labelledby="auth-heading"
          className="lg:col-span-6 w-full max-w-md mx-auto bg-card rounded-[28px] p-5 sm:p-8 shadow-xl border border-line/70 space-y-5"
        >
          <div className="text-center space-y-1.5">
            <FolioMark className="h-11 sm:h-12 w-auto mx-auto text-ink mb-2" />
            <h1
              id="auth-heading"
              className="font-headline text-2xl sm:text-3xl font-semibold text-ink"
            >
              {resetMode ? 'Recover Your Folio' : 'Sign In to Your Folio'}
            </h1>
            <p className="font-body text-xs sm:text-sm text-ink-2">
              {resetMode
                ? 'Enter your email address to receive a password reset link.'
                : 'Sync your personal bookshelf, bookmarks, and reading notes.'}
            </p>
          </div>

          {!resetMode && (
            <div className="grid grid-cols-2 rounded-full bg-chip p-1">
              <span className="rounded-full bg-card text-ink py-1.5 font-label text-xs font-medium text-center shadow-sm">
                Sign In
              </span>
              <Link
                to="/register"
                className="rounded-full text-ink-2 hover:text-ink py-1.5 font-label text-xs font-medium text-center transition-colors"
              >
                Register
              </Link>
            </div>
          )}

          <AuthErrorAlert error={activeError} />

          {notice && (
            <div
              role="status"
              className="p-3 rounded-xl bg-success-soft border border-on-success-soft/20 text-on-success-soft font-body text-xs sm:text-sm"
            >
              {notice}
            </div>
          )}

          {!resetMode && (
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
                  {showEmailForm ? 'Hide email & password sign-in' : 'Use email & password instead'}
                </button>
              </div>
            </div>
          )}

          {(showEmailForm || resetMode) && (
            <form onSubmit={handleSubmit} className="space-y-3.5 pt-2 border-t border-line" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block font-label text-xs font-medium text-ink mb-1"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@antiquarianfolio.org"
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 font-body text-sm text-ink placeholder:text-ink-3/70 focus:border-ink focus:outline-none"
                />
              </div>

              {!resetMode && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="login-password"
                      className="block font-label text-xs font-medium text-ink"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetMode(true);
                        setError(null);
                        setNotice(null);
                      }}
                      className="font-label text-xs text-accent hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full rounded-xl border border-line bg-paper px-3.5 pr-10 py-2.5 font-body text-sm text-ink placeholder:text-ink-3/70 focus:border-ink focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-ink-2 hover:text-ink cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-chip text-ink border border-line py-2.5 font-label text-sm font-medium hover:bg-chip-hover transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? 'Signing in...'
                  : resetMode
                  ? 'Send Reset Email'
                  : 'Sign In with Email'}
              </button>

              {resetMode && (
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setError(null);
                    setNotice(null);
                  }}
                  className="w-full font-label text-xs text-ink-2 hover:text-ink py-1 cursor-pointer"
                >
                  Return to Sign In
                </button>
              )}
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
