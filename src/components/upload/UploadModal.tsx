import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { inspectUploadedFile } from '../../services/pdfService';
import type { BookRecord, CoverColor, PdfUploadMetadata } from '../../types/book';
import { Modal } from '../common/Modal';
import { CoverCustomizer } from './CoverCustomizer';
import { DropZone } from './DropZone';

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onBindBook: (params: {
    file: File;
    bytes: Uint8Array;
    pageCount: number;
    previewDataUrl: string;
    metadata: PdfUploadMetadata;
    format?: 'pdf' | 'cbz';
    onProgress?: (pct: number) => void;
  }) => Promise<BookRecord>;
}

export function UploadModal({ open, onClose, onBindBook }: UploadModalProps) {
  const navigate = useNavigate();

  const [stagedFile, setStagedFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [format, setFormat] = useState<'pdf' | 'cbz'>('pdf');
  const [previewDataUrl, setPreviewDataUrl] = useState('');
  const [inspecting, setInspecting] = useState(false);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [coverColor, setCoverColor] = useState<CoverColor>('oxblood');

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetState = () => {
    setStagedFile(null);
    setPdfBytes(null);
    setPageCount(null);
    setPreviewDataUrl('');
    setInspecting(false);
    setTitle('');
    setAuthor('');
    setDescription('');
    setCoverColor('oxblood');
    setUploadProgress(null);
    setSubmitting(false);
    setError(null);
  };

  const handleClose = () => {
    if (submitting) return;
    resetState();
    onClose();
  };

  const handleFileSelected = async (file: File) => {
    setError(null);
    setInspecting(true);
    try {
      const result = await inspectUploadedFile(file);
      setStagedFile(file);
      setFormat(result.format);
      setPdfBytes(result.bytes);
      setPageCount(result.pageCount);
      setPreviewDataUrl(result.previewDataUrl);

      if (!title.trim()) {
        const cleanTitle = file.name.replace(/\.(pdf|cbz)$/i, '').replace(/[_-]+/g, ' ');
        setTitle(cleanTitle);
      }
      if (!author.trim()) {
        setAuthor('Private Archivist');
      }
    } catch (err) {
      setStagedFile(null);
      setPdfBytes(null);
      setPageCount(null);
      setPreviewDataUrl('');
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to read the selected file.'
      );
    } finally {
      setInspecting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!stagedFile || !pdfBytes || !pageCount) {
      setError('Please choose a PDF or CBZ file first.');
      return;
    }

    setSubmitting(true);
    setUploadProgress(5);
    try {
      const bound = await onBindBook({
        file: stagedFile,
        bytes: pdfBytes,
        pageCount,
        previewDataUrl,
        metadata: {
          title,
          author,
          description,
          coverColor,
        },
        format,
        onProgress: (pct) => setUploadProgress(pct),
      });
      resetState();
      onClose();
      navigate(`/reader/${bound.bookId}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to bind manuscript volume.'
      );
      setSubmitting(false);
      setUploadProgress(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add Books"
      subtitle="Upload a PDF or a comic (.cbz) to your shelf"
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <DropZone
          onFileSelected={handleFileSelected}
          stagedFile={stagedFile}
          pageCount={pageCount}
          previewDataUrl={previewDataUrl}
          inspecting={inspecting}
          error={error}
        />

        <CoverCustomizer
          title={title}
          onTitleChange={setTitle}
          author={author}
          onAuthorChange={setAuthor}
          description={description}
          onDescriptionChange={setDescription}
          coverColor={coverColor}
          onCoverColorChange={setCoverColor}
          previewDataUrl={previewDataUrl}
        />

        {uploadProgress !== null && (
          <div className="flex flex-col gap-1.5" role="status" aria-live="polite">
            <div className="flex justify-between font-mono text-xs text-ink-2 tabular-nums">
              <span>Preparing edition for your bookshelf...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-chip overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <footer className="pt-1 flex items-center gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={handleClose}
            className="px-5 py-3 rounded-full bg-chip text-ink hover:bg-chip-hover font-label text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || inspecting || !stagedFile}
            className="flex-1 inline-flex items-center justify-center rounded-full bg-ink text-on-ink py-3 font-label text-sm font-medium shadow-md hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Adding to Bookshelf...' : 'Add to Bookshelf'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
