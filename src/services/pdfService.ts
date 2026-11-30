import type { BookRecord } from '../types/book';
import { validatePdfFile } from '../utils/libraryLogic';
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
    'This PDF manuscript is not cached in the local vault on this device.'
  );
}
