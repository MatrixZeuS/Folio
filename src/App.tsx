/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { Login } from './components/auth/Login';
import { Register } from './components/auth/Register';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LoadingState } from './components/common/LoadingState';
import { AppLayout } from './components/layout/AppLayout';
import { UploadModal } from './components/upload/UploadModal';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { AmbientSettingsProvider } from './hooks/useAmbientSettings';
import { AppearanceProvider } from './hooks/useAppearance';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { useBooks } from './hooks/useBooks';
import { CollectionPage } from './pages/CollectionPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { LibraryPage } from './pages/LibraryPage';
import { ReaderPage } from './pages/ReaderPage';
import { SettingsPage } from './pages/SettingsPage';
import { testConnection } from './services/firebase';

function ArchiveShell() {
  const { user, authReady } = useAuth();
  const {
    books,
    loading,
    error,
    toggleFavorite,
    bindPdfBook,
    updateBook,
    deleteBook,
    patchLocalBook,
  } = useBooks();

  const [uploadOpen, setUploadOpen] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6">
        <LoadingState message="Opening the Antiquarian Archive..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Routes>
        <Route
          path="/library"
          element={
            <AppLayout onOpenUpload={() => setUploadOpen(true)}>
              <LibraryPage
                books={books}
                loading={loading}
                error={error}
                onToggleFavorite={toggleFavorite}
                onOpenUpload={() => setUploadOpen(true)}
              />
            </AppLayout>
          }
        />
        <Route
          path="/collection"
          element={
            <AppLayout onOpenUpload={() => setUploadOpen(true)}>
              <CollectionPage
                books={books}
                loading={loading}
                onToggleFavorite={toggleFavorite}
                onUpdateBook={updateBook}
                onDeleteBook={deleteBook}
                onOpenUpload={() => setUploadOpen(true)}
              />
            </AppLayout>
          }
        />
        <Route
          path="/history"
          element={
            <AppLayout onOpenUpload={() => setUploadOpen(true)}>
              <HistoryPage books={books} booksLoading={loading} />
            </AppLayout>
          }
        />
        <Route
          path="/settings"
          element={
            <AppLayout onOpenUpload={() => setUploadOpen(true)}>
              <SettingsPage />
            </AppLayout>
          }
        />
        <Route
          path="/reader/:bookId"
          element={
            <ReaderPage
              books={books}
              loading={loading}
              onToggleFavorite={toggleFavorite}
              onBookProgressPatched={patchLocalBook}
            />
          }
        />
        <Route path="*" element={<Navigate to="/library" replace />} />
      </Routes>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onBindBook={bindPdfBook}
      />
    </>
  );
}

function PublicAuthRoute({ children }: { children: React.ReactNode }) {
  const { user, authReady } = useAuth();
  if (!authReady) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6">
        <LoadingState message="Consulting scholar ledger..." />
      </div>
    );
  }
  if (user) {
    return <Navigate to="/library" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  useEffect(() => {
    void testConnection();
  }, []);

  return (
    <ErrorBoundary>
      <AppearanceProvider>
      <AuthProvider>
        <AmbientSettingsProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route
                path="/login"
                element={
                  <PublicAuthRoute>
                    <Login />
                  </PublicAuthRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicAuthRoute>
                    <Register />
                  </PublicAuthRoute>
                }
              />
              <Route path="/*" element={<ArchiveShell />} />
            </Routes>
          </BrowserRouter>
        </AmbientSettingsProvider>
      </AuthProvider>
      </AppearanceProvider>
    </ErrorBoundary>
  );
}
