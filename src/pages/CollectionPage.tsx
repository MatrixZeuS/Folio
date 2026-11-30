import React, { useMemo, useState } from 'react';
import { Heart, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BookCover } from '../components/bookshelf/BookCover';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { Modal } from '../components/common/Modal';
import { CoverCustomizer } from '../components/upload/CoverCustomizer';
import type { BookRecord, CoverColor } from '../types/book';
import { toRoman } from '../utils/libraryLogic';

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
    if (tab === 'pdf') return books.filter((b) => b.sourceType === 'pdf');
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
    <div className="flex flex-col gap-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E4E0] pb-6">
        <div className="flex flex-col gap-1">
          <span className="font-label text-xs font-medium text-[#B83B5E]">
            Private Vault · {books.length} Bound Volumes
          </span>
          <h1 className="font-headline text-3xl sm:text-4xl font-semibold text-[#171717]">
            Personal Collection
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Volumes' },
              { id: 'pdf', label: 'Uploaded PDFs' },
              { id: 'favorites', label: 'Favorites' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2 rounded-full font-label text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#171717] text-[#FFFFFF]'
                    : 'bg-[#F3F3F3] text-[#595959] hover:bg-[#EAE8E4] hover:text-[#171717]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171717] text-[#FFFFFF] font-label text-xs font-medium hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Books</span>
          </button>
        </div>
      </header>

      {loading ? (
        <LoadingState message="Opening private collection..." />
      ) : filteredBooks.length === 0 ? (
        <EmptyState
          title="No Volumes in This Collection View"
          description={
            tab === 'pdf'
              ? 'Upload your own PDF manuscript to curate your private collection.'
              : 'Mark favorite volumes with the heart button or upload a new manuscript.'
          }
          action={
            tab === 'pdf' ? (
              <button
                type="button"
                onClick={onOpenUpload}
                className="px-6 py-2.5 rounded-full bg-[#171717] text-[#FFFFFF] font-label text-sm font-medium hover:opacity-90 cursor-pointer"
              >
                Add New PDF
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredBooks.map((book) => {
            const pct =
              book.totalPages > 0
                ? Math.min(
                    100,
                    Math.round((book.highestPageReached / book.totalPages) * 100)
                  )
                : 0;

            return (
              <article
                key={book.bookId}
                className="flex flex-col justify-between gap-4 rounded-2xl bg-[#FFFFFF] border border-[#E6E4E0]/80 p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E6E] truncate">
                    {book.publicationYear || 'ARCH'} ·{' '}
                    {book.sourceType === 'pdf' ? 'PDF' : 'CURATED'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void onToggleFavorite(book.bookId)}
                    aria-label={
                      book.favorite
                        ? `Remove ${book.title} from favorites`
                        : `Favorite ${book.title}`
                    }
                    aria-pressed={book.favorite}
                    className="p-1.5 rounded-full bg-[#F3F3F3] hover:bg-[#EAE8E4] transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        book.favorite
                          ? 'text-[#B83B5E] fill-[#B83B5E]'
                          : 'text-[#595959]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <Link to={`/reader/${book.bookId}`} className="group flex flex-col gap-3">
                  <div className="w-32 mx-auto">
                    <BookCover book={book} className="aspect-[2/3]" />
                  </div>
                  <div className="text-center">
                    <h2 className="font-title text-base font-semibold text-[#171717] group-hover:text-[#B83B5E] transition-colors line-clamp-2">
                      {book.title}
                    </h2>
                    <p className="font-body text-xs text-[#595959] truncate mt-0.5">
                      {book.author}
                    </p>
                  </div>
                </Link>

                <div className="flex flex-col gap-2.5 pt-3 border-t border-[#E6E4E0]/70">
                  <div className="flex justify-between font-mono text-[11px] tabular-nums">
                    <span className="text-[#595959]">
                      Folio {toRoman(book.currentPage || 1)} / {toRoman(book.totalPages)}
                    </span>
                    <span className="text-[#B83B5E] font-medium">{pct}%</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(book)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-[#F3F3F3] text-[#171717] hover:bg-[#EAE8E4] font-label text-xs font-medium cursor-pointer transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit Details</span>
                    </button>

                    {book.sourceType === 'pdf' && (
                      <button
                        type="button"
                        onClick={() => setDeletingBook(book)}
                        aria-label={`Remove ${book.title}`}
                        title={`Remove ${book.title}`}
                        className="p-2 rounded-full bg-[#F3F3F3] text-[#595959] hover:bg-[#FFF0F0] hover:text-[#BA1A1A] cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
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
          <div className="flex justify-end gap-2.5 pt-4 border-t border-[#E6E4E0]">
            <button
              type="button"
              disabled={editSaving}
              onClick={() => setEditingBook(null)}
              className="px-5 py-2.5 rounded-full bg-[#F3F3F3] text-[#171717] font-label text-xs font-medium hover:bg-[#EAE8E4] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={editSaving || !editTitle.trim() || !editAuthor.trim()}
              className="px-6 py-2.5 rounded-full bg-[#171717] text-[#FFFFFF] font-label text-xs font-medium hover:opacity-90 cursor-pointer disabled:opacity-50"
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
        title="Delete Bound PDF?"
        subtitle={`This permanently removes "${deletingBook?.title}" and its cached PDF from your collection.`}
        maxWidthClass="max-w-md"
      >
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={deleteBusy}
            onClick={() => setDeletingBook(null)}
            className="px-5 py-2.5 rounded-full bg-[#F3F3F3] text-[#171717] font-label text-xs font-medium hover:bg-[#EAE8E4] cursor-pointer"
          >
            Keep Volume
          </button>
          <button
            type="button"
            disabled={deleteBusy}
            onClick={handleConfirmDelete}
            className="px-6 py-2.5 rounded-full bg-[#BA1A1A] text-[#FFFFFF] font-label text-xs font-medium hover:opacity-90 cursor-pointer disabled:opacity-50"
          >
            {deleteBusy ? 'Removing...' : 'Delete Volume'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
