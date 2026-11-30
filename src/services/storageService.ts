import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { storage } from './firebase';

export interface StorageUploadResult {
  storagePath: string;
  downloadUrl: string;
  uploadedToCloud: boolean;
}

export async function uploadPdfToStorage(params: {
  uid: string;
  bookId: string;
  file: File;
  format?: 'pdf' | 'cbz';
  onProgress?: (percent: number) => void;
}): Promise<StorageUploadResult> {
  const ext = params.format === 'cbz' ? 'cbz' : 'pdf';
  const storagePath = `users/${params.uid}/pdfs/${params.bookId}.${ext}`;
  if (!storage) {
    return { storagePath: '', downloadUrl: '', uploadedToCloud: false };
  }

  const fileRef = ref(storage, storagePath);

  try {
    const downloadUrl = await new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(fileRef, params.file, {
        contentType: ext === 'cbz' ? 'application/vnd.comicbook+zip' : 'application/pdf',
      });

      // Guard against indefinite hang if storage bucket is unprovisioned/CORS-blocked
      const timeoutId = window.setTimeout(() => {
        try {
          task.cancel();
        } catch {
          // Ignore
        }
        reject(new Error('Cloud storage upload timed out'));
      }, 15000);

      task.on(
        'state_changed',
        (snapshot) => {
          if (snapshot.totalBytes > 0 && params.onProgress) {
            const pct = Math.round(
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100
            );
            params.onProgress(pct);
          }
        },
        (err) => {
          window.clearTimeout(timeoutId);
          reject(err);
        },
        async () => {
          window.clearTimeout(timeoutId);
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            resolve(url);
          } catch (urlErr) {
            reject(urlErr);
          }
        }
      );
    });

    return {
      storagePath,
      downloadUrl,
      uploadedToCloud: true,
    };
  } catch (err) {
    console.warn(
      'Firebase Storage upload fell back to local IndexedDB vault:',
      err instanceof Error ? err.message : err
    );
    return {
      storagePath: '',
      downloadUrl: '',
      uploadedToCloud: false,
    };
  }
}

export async function deletePdfFromStorage(storagePath?: string): Promise<void> {
  if (!storage || !storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch {
    // Non-fatal if object does not exist in cloud storage
  }
}
