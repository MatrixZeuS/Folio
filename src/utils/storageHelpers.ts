const DB_NAME = 'antiquarian-folio-pdf-cache';
const DB_VERSION = 1;
const STORE_NAME = 'pdfs';

interface StoredPdfEntry {
  storageKey: string;
  ownerId: string;
  bookId: string;
  bytes: ArrayBuffer;
  updatedAt: number;
}

function openPdfDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'storageKey' });
        store.createIndex('ownerId', 'ownerId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

function buildKey(ownerId: string, bookId: string): string {
  return `${ownerId}::${bookId}`;
}

export async function savePdfToIndexedDb(
  ownerId: string,
  bookId: string,
  bytes: ArrayBuffer
): Promise<void> {
  const db = await openPdfDb();
  const cloned = bytes.slice(0);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const entry: StoredPdfEntry = {
      storageKey: buildKey(ownerId, bookId),
      ownerId,
      bookId,
      bytes: cloned,
      updatedAt: Date.now(),
    };
    store.put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed'));
  });
  db.close();
}

export async function loadPdfFromIndexedDb(
  ownerId: string,
  bookId: string
): Promise<Uint8Array | null> {
  const db = await openPdfDb();
  const entry = await new Promise<StoredPdfEntry | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(buildKey(ownerId, bookId));
    req.onsuccess = () => resolve(req.result as StoredPdfEntry | undefined);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed'));
  });
  db.close();
  if (!entry?.bytes) return null;
  return new Uint8Array(entry.bytes.slice(0));
}

export async function deletePdfFromIndexedDb(
  ownerId: string,
  bookId: string
): Promise<void> {
  try {
    const db = await openPdfDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(buildKey(ownerId, bookId));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete failed'));
    });
    db.close();
  } catch {
    // Non-fatal if IndexedDB is unavailable
  }
}

export function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage<T>(key: string, value: T): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors on lightweight metadata
  }
}

export function removeStorageKey(key: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}
