import React, { useState } from 'react';
import { BookOpen, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { BrandMark } from '../layout/NavigationBar';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { CrestId } from '../../types/user';
import { validatePasswordStrength } from '../../utils/libraryLogic';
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
  const { registerEmail } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [crestId, setCrestId] = useState<CrestId>('astrolabe');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!displayName.trim()) {
      setError('Please enter your name for your Ex-Libris profile.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    const pwdCheck = validatePasswordStrength(password);
    if (!pwdCheck.valid) {
      setError(pwdCheck.message || 'Password does not meet security requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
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
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-dvh w-full text-ink flex flex-col justify-between px-5 py-6 sm:px-8 sm:py-8">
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
          className="bg-card rounded-[28px] p-6 sm:p-8 shadow-xl border border-line/70 space-y-5"
        >
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-ink text-on-ink mb-1">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1
              id="register-heading"
              className="font-headline text-3xl font-semibold text-ink"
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

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger font-body text-xs sm:text-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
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
              className="w-full rounded-full bg-ink text-on-ink py-3 font-label text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <GuestAccess />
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
