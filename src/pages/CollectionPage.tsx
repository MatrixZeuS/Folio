import React, { useMemo, useState } from 'react';
import { Heart, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BookCover } from '../components/bookshelf/BookCover';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { Modal } from '../components/common/Modal';
import { PageHeader } from '../components/common/PageHeader';
import { SegmentedTabs } from '../components/common/SegmentedTabs';
import { bookProgress } from '../components/bookshelf/BookCard';
import { CoverCustomizer } from '../components/upload/CoverCustomizer';
import type { BookRecord, CoverColor } from '../types/book';
import { isUploadedBook } from '../utils/libraryLogic';

interface CollectionPageProps {
  books: BookRecord[];
  loading: boolean;
  onToggleFavorite: (bookId: string) => Promise<void>;
  onUpdateBook: (
    bookId: string,
    updates: {
      title: string;
      author: string;
      description: string;
      coverColor: CoverColor;
    }
  ) => Promise<void>;
  onDeleteBook: (book: BookRecord) => Promise<void>;
  onOpenUpload: () => void;
}

type VaultTab = 'all' | 'pdf' | 'favorites';

export function CollectionPage({
  books,
  loading,
  onToggleFavorite,
  onUpdateBook,
  onDeleteBook,
  onOpenUpload,
}: CollectionPageProps) {
  const [tab, setTab] = useState<VaultTab>('all');
  const [editingBook, setEditingBook] = useState<BookRecord | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editColor, setEditColor] = useState<CoverColor>('oxblood');
  const [editSaving, setEditSaving] = useState(false);

  const [deletingBook, setDeletingBook] = useState<BookRecord | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const filteredBooks = useMemo(() => {
    if (tab === 'pdf') return books.filter(isUploadedBook);
    if (tab === 'favorites') return books.filter((b) => b.favorite);
    return books;
  }, [books, tab]);

  const openEditModal = (book: BookRecord) => {
    setEditingBook(book);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditDescription(book.description || '');
    setEditColor(book.coverColor);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook || !editTitle.trim() || !editAuthor.trim()) return;
    setEditSaving(true);
    try {
      await onUpdateBook(editingBook.bookId, {
        title: editTitle.trim(),
        author: editAuthor.trim(),
        description: editDescription.trim(),
        coverColor: editColor,
      });
      setEditingBook(null);
    } finally {
      setEditSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBook) return;
    setDeleteBusy(true);
    try {
      await onDeleteBook(deletingBook);
      setDeletingBook(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PageHeader
        kicker={`Private vault · ${books.length} ${books.length === 1 ? 'volume' : 'volumes'}`}
        title="Collection"
        description="Manage titles, covers and uploads. Edit details or remove PDFs you no longer need."
        actions={
          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-ink text-on-ink font-label text-sm font-medium hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add books</span>
          </button>
        }
      />

      <SegmentedTabs
        label="Collection filter"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'all', label: 'All volumes', count: books.length },
          { id: 'pdf', label: 'Uploads', count: books.filter(isUploadedBook).length },
          { id: 'favorites', label: 'Favourites', count: books.filter((b) => b.favorite).length },
        ]}
      />

      {loading ? (
        <LoadingState message="Opening private collection..." />
      ) : filteredBooks.length === 0 ? (
        <EmptyState
          title="Nothing here yet"
          description={
            tab === 'pdf'
              ? 'Upload a PDF or a comic (.cbz) to start your private collection.'
              : 'Mark favorite volumes with the heart button or upload a new manuscript.'
          }
          action={
            tab === 'pdf' ? (
              <button
                type="button"
                onClick={onOpenUpload}
                className="px-6 py-2.5 rounded-full bg-ink text-on-ink font-label text-sm font-medium hover:opacity-90 cursor-pointer"
              >
                Upload a file
              </button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {filteredBooks.map((book) => {
            const pct = bookProgress(book);
            return (
              <li
                key={book.bookId}
                className="group flex gap-4 rounded-2xl bg-card border border-line/80 p-3.5 sm:p-4 shadow-card hover:border-ink-3/40 transition-colors"
              >
                <Link to={`/reader/${book.bookId}`} className="w-[76px] sm:w-[88px] shrink-0" aria-label={`Read ${book.title}`}>
                  <BookCover book={book} className="aspect-[2/3]" />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-medium uppercase tracking-wider text-ink-3">
                        {book.sourceType === 'cbz' ? 'Comic' : book.sourceType === 'pdf' ? 'PDF' : 'Curated'}
                        {book.publicationYear ? ` · ${book.publicationYear}` : ''}
                      </span>
                      <Link to={`/reader/${book.bookId}`}>
                        <h2 className="font-title text-[15px] font-semibold text-ink leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                          {book.title}
                        </h2>
                      </Link>
                      <p className="font-body text-xs text-ink-2 truncate mt-0.5">{book.author}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onToggleFavorite(book.bookId)}
                      aria-label={book.favorite ? `Remove ${book.title} from favourites` : `Favourite ${book.title}`}
                      aria-pressed={book.favorite}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-chip transition-colors cursor-pointer shrink-0 -mr-1 -mt-1"
                    >
                      <Heart
                        className={`w-4 h-4 ${book.favorite ? 'text-accent fill-accent' : 'text-ink-3'}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-col gap-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1 flex-1 rounded-full bg-chip-hover overflow-hidden">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="font-label text-[11px] tabular-nums text-ink-3 whitespace-nowrap">
                        {book.currentPage || 1}/{book.totalPages} · {pct}%
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(book)}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-chip text-ink hover:bg-chip-hover font-label text-xs font-medium cursor-pointer transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      {isUploadedBook(book) && (
                        <button
                          type="button"
                          onClick={() => setDeletingBook(book)}
                          aria-label={`Remove ${book.title}`}
                          title={`Remove ${book.title}`}
                          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-ink-2 hover:bg-danger-soft hover:text-danger font-label text-xs font-medium cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Edit Volume Details Modal */}
      <Modal
        open={Boolean(editingBook)}
        onClose={() => !editSaving && setEditingBook(null)}
        kicker="Archival Binding"
        title="Edit Volume Details"
        subtitle="Update title, attribution, notes, or cover binding hue."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-5">
          <CoverCustomizer
            title={editTitle}
            onTitleChange={setEditTitle}
            author={editAuthor}
            onAuthorChange={setEditAuthor}
            description={editDescription}
            onDescriptionChange={setEditDescription}
            coverColor={editColor}
            onCoverColorChange={setEditColor}
          />
          <div className="flex justify-end gap-2.5 pt-4 border-t border-line">
            <button
              type="button"
              disabled={editSaving}
              onClick={() => setEditingBook(null)}
              className="px-5 py-2.5 rounded-full bg-chip text-ink font-label text-xs font-medium hover:bg-chip-hover cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={editSaving || !editTitle.trim() || !editAuthor.trim()}
              className="px-6 py-2.5 rounded-full bg-ink text-on-ink font-label text-xs font-medium hover:opacity-90 cursor-pointer disabled:opacity-50"
            >
              {editSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Uploaded PDF Confirmation Modal */}
      <Modal
        open={Boolean(deletingBook)}
        onClose={() => !deleteBusy && setDeletingBook(null)}
        kicker="Remove Manuscript"
        title="Remove this upload?"
        subtitle={`This permanently removes "${deletingBook?.title}" and its stored file from your collection.`}
        maxWidthClass="max-w-md"
      >
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={deleteBusy}
            onClick={() => setDeletingBook(null)}
            className="px-5 py-2.5 rounded-full bg-chip text-ink font-label text-xs font-medium hover:bg-chip-hover cursor-pointer"
          >
            Keep Volume
          </button>
          <button
            type="button"
            disabled={deleteBusy}
            onClick={handleConfirmDelete}
            className="px-6 py-2.5 rounded-full bg-danger text-white font-label text-xs font-medium hover:opacity-90 cursor-pointer disabled:opacity-50"
          >
            {deleteBusy ? 'Removing...' : 'Delete Volume'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
