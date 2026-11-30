import React, { useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import { formatFileSize } from '../../utils/libraryLogic';

interface DropZoneProps {
  onFileSelected: (file: File) => void;
  stagedFile: File | null;
  pageCount: number | null;
  previewDataUrl: string;
  inspecting: boolean;
  error: string | null;
}

export function DropZone({
  onFileSelected,
  stagedFile,
  pageCount,
  inspecting,
  error,
}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFileSelected(files[0]);
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border border-dashed p-5 text-center space-y-2.5 transition-colors ${
          dragging
            ? 'border-ink bg-chip'
            : 'border-ink-3/60 bg-paper'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.cbz,application/pdf,application/vnd.comicbook+zip,application/x-cbz"
          aria-label="Choose a PDF or CBZ file"
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-card shadow-sm text-ink border border-line">
          <FileUp className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <p className="font-title text-sm font-semibold text-ink">
            {inspecting ? 'Reading file…' : 'Upload a PDF or comic'}
          </p>
          <p className="font-body text-xs text-ink-2 truncate px-2 tabular-nums">
            {stagedFile
              ? `${stagedFile.name} · ${formatFileSize(stagedFile.size)}${
                  pageCount !== null ? ` · ${pageCount} pages` : ''
                }`
              : 'Drop a .pdf (up to 50 MB) or .cbz (up to 300 MB)'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center rounded-full bg-card border border-line px-4 py-1.5 font-label text-xs font-medium text-ink cursor-pointer hover:bg-chip transition-colors"
        >
          Browse files
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-danger-soft border border-line text-danger font-body text-xs"
        >
          {error}
        </div>
      )}
    </div>
  );
}
