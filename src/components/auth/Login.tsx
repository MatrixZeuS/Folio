import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CURATED_BOOKS } from '../../data/curatedBooks';
import { useAuth } from '../../hooks/useAuth';
import { generateBookCoverDataUrl } from '../../utils/canvasBookGenerator';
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
  const { signInEmail, signInGoogle, sendPasswordReset } = useAuth();
  const navigate = useNavigate();

  const [stepIdx, setStepIdx] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!email.trim()) {
      setError('Please enter your email address.');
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
        setError(err instanceof Error ? err.message : 'Unable to send reset email.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInEmail(email, password);
      navigate('/library');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await signInGoogle();
      navigate('/library');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#FAF9F7] text-[#171717] flex flex-col justify-between px-5 py-6 sm:px-8 sm:py-8">
      {/* Top Bar */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F3F3F3] text-[#171717]">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-headline text-2xl font-semibold text-[#171717]">
            The Antiquarian Folio
          </span>
        </Link>
        <Link
          to="/"
          className="font-label text-xs font-medium text-[#595959] hover:text-[#171717] transition-colors"
        >
          Browse Home
        </Link>
      </header>

      {/* Main Split: Editorial Tour + Clean White Sign In Sheet */}
      <div className="max-w-5xl w-full mx-auto my-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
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
                  idx <= stepIdx ? 'bg-[#171717]' : 'bg-[#E6E4E0]'
                }`}
              />
            ))}
          </div>

          <div className="space-y-2 max-w-md">
            <span className="inline-block rounded-full bg-[#F4DDE4] text-[#3B1C26] px-3.5 py-1 font-label text-xs font-medium">
              {activeStep.eyebrow}
            </span>
            <h2 className="font-headline text-4xl font-semibold text-[#171717] leading-tight text-balance">
              {activeStep.title}
            </h2>
            <p className="font-body text-sm text-[#595959] text-pretty">
              {activeStep.copy}
            </p>
          </div>

          {/* Fanned Book Cover Composition */}
          <div className="relative w-56 h-64 flex items-center justify-center my-2">
            <div className="absolute w-36 h-52 rounded-2xl bg-[#F4DDE4] -rotate-12 -translate-x-5 shadow-md" />
            <div className="absolute w-36 h-52 rounded-2xl bg-[#DFE9E1] rotate-12 translate-x-5 shadow-md" />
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
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] border border-[#E6E4E0] px-5 py-2 font-label text-xs font-medium text-[#171717] hover:bg-[#F3F3F3] transition-colors cursor-pointer"
          >
            <span>Next Highlight</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </section>

        {/* Right: Clean White Authentication Card */}
        <section
          aria-labelledby="auth-heading"
          className="lg:col-span-6 w-full max-w-md mx-auto bg-[#FFFFFF] rounded-[28px] p-6 sm:p-8 shadow-xl border border-[#E6E4E0]/70 space-y-5"
        >
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#171717] text-[#FFFFFF] mb-1">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1
              id="auth-heading"
              className="font-headline text-3xl font-semibold text-[#171717]"
            >
              {resetMode ? 'Recover Your Folio' : 'Sign In to Your Folio'}
            </h1>
            <p className="font-body text-xs sm:text-sm text-[#595959]">
              {resetMode
                ? 'Enter your email address to receive a password reset link.'
                : 'Sync your personal bookshelf, bookmarks, and reading notes.'}
            </p>
          </div>

          {!resetMode && (
            <div className="grid grid-cols-2 rounded-full bg-[#F3F3F3] p-1">
              <span className="rounded-full bg-[#FFFFFF] text-[#171717] py-1.5 font-label text-xs font-medium text-center shadow-sm">
                Sign In
              </span>
              <Link
                to="/register"
                className="rounded-full text-[#595959] hover:text-[#171717] py-1.5 font-label text-xs font-medium text-center transition-colors"
              >
                Register
              </Link>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#BA1A1A]/10 border border-[#BA1A1A]/30 text-[#BA1A1A] font-body text-xs sm:text-sm"
            >
              {error}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="p-3 rounded-xl bg-[#DFE9E1] border border-[#1C2E21]/20 text-[#1C2E21] font-body text-xs sm:text-sm"
            >
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block font-label text-xs font-medium text-[#171717] mb-1"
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
                className="w-full rounded-xl border border-[#E6E4E0] bg-[#FAF9F7] px-3.5 py-2.5 font-body text-sm text-[#171717] placeholder:text-[#6E6E6E]/70 focus:border-[#171717] focus:outline-none"
              />
            </div>

            {!resetMode && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="login-password"
                    className="block font-label text-xs font-medium text-[#171717]"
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
                    className="font-label text-xs text-[#B83B5E] hover:underline cursor-pointer"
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
                    className="w-full rounded-xl border border-[#E6E4E0] bg-[#FAF9F7] px-3.5 pr-10 py-2.5 font-body text-sm text-[#171717] placeholder:text-[#6E6E6E]/70 focus:border-[#171717] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-[#595959] hover:text-[#171717] cursor-pointer"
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
              className="w-full rounded-full bg-[#171717] text-[#FFFFFF] py-3 font-label text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? 'Signing in...'
                : resetMode
                ? 'Send Reset Email'
                : 'Sign In'}
            </button>

            {resetMode && (
              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setError(null);
                  setNotice(null);
                }}
                className="w-full font-label text-xs text-[#595959] hover:text-[#171717] py-1 cursor-pointer"
              >
                Return to Sign In
              </button>
            )}
          </form>

          {!resetMode && (
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="w-full rounded-full bg-[#FFFFFF] text-[#171717] border border-[#E6E4E0] py-2.5 px-4 font-label text-xs font-medium hover:bg-[#FAF9F7] transition-colors cursor-pointer disabled:opacity-50"
            >
              Continue with Google
            </button>
          )}

          <GuestAccess />
        </section>
      </div>

      <footer className="text-center">
        <p className="font-label text-xs text-[#6E6E6E]">
          The Antiquarian Folio · Personal Reading Edition
        </p>
      </footer>
    </main>
  );
}
