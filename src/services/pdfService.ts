import type { BookRecord } from '../types/book';
import { validatePdfFile, validateUploadFile } from '../utils/libraryLogic';
import { inspectCbzBytes } from '../utils/cbzReader';
import { inspectPdfBytes, type InspectedPdfResult } from '../utils/pdfRenderer';
import { loadPdfFromIndexedDb, savePdfToIndexedDb } from '../utils/storageHelpers';

export async function inspectUploadedPdf(file: File): Promise<InspectedPdfResult & { bytes: Uint8Array }> {
  const validation = validatePdfFile({
    name: file.name,
    type: file.type,
    size: file.size,
  });
  if (!validation.valid) {
    throw new Error(validation.error || 'Invalid PDF file.');
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const inspected = await inspectPdfBytes(bytes);

  return {
    ...inspected,
    bytes,
  };
}

/** Inspect an uploaded PDF or CBZ: page count, cover thumbnail and raw bytes. */
export async function inspectUploadedFile(
  file: File
): Promise<InspectedPdfResult & { bytes: Uint8Array; format: 'pdf' | 'cbz' }> {
  const validation = validateUploadFile({ name: file.name, type: file.type, size: file.size });
  if (!validation.valid || !validation.format) {
    throw new Error(validation.error || 'Unsupported file.');
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const inspected =
    validation.format === 'cbz' ? await inspectCbzBytes(bytes) : await inspectPdfBytes(bytes);
  return { ...inspected, bytes, format: validation.format };
}

export async function resolvePdfBytesForBook(
  book: BookRecord,
  ownerId: string
): Promise<Uint8Array> {
  const cached = await loadPdfFromIndexedDb(ownerId, book.bookId);
  if (cached && cached.byteLength > 0) {
    return cached;
  }

  if (book.downloadUrl) {
    const response = await fetch(book.downloadUrl);
    if (!response.ok) {
      throw new Error('Unable to retrieve manuscript from cloud archive.');
    }
    const buf = await response.arrayBuffer();
    await savePdfToIndexedDb(ownerId, book.bookId, buf);
    return new Uint8Array(buf);
  }

  throw new Error(
    'This file is not stored on this device. Upload it again to read it here.'
  );
}
