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
            ? 'border-[#171717] bg-[#F3F3F3]'
            : 'border-[#6E6E6E]/60 bg-[#FAF9F7]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          aria-label="Choose PDF manuscript file"
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#FFFFFF] shadow-sm text-[#171717] border border-[#E6E4E0]">
          <FileUp className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <p className="font-title text-sm font-semibold text-[#171717]">
            {inspecting ? 'Inspecting PDF...' : 'Upload PDF'}
          </p>
          <p className="font-body text-xs text-[#595959] truncate px-2 tabular-nums">
            {stagedFile
              ? `${stagedFile.name} · ${formatFileSize(stagedFile.size)}${
                  pageCount !== null ? ` · ${pageCount} pages` : ''
                }`
              : 'Drop a PDF file here (up to 50 MB)'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E6E4E0] px-4 py-1.5 font-label text-xs font-medium text-[#171717] cursor-pointer hover:bg-[#F3F3F3] transition-colors"
        >
          Browse files
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-[#FFF5F5] border border-[#E6E4E0] text-[#BA1A1A] font-body text-xs"
        >
          {error}
        </div>
      )}
    </div>
  );
}
