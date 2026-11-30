const DB_NAME = 'bakeaholic_media_v2';
const DB_VERSION = 1;
const STORE_NAME = 'media_blobs';

export const IDB_PREFIX = 'idb://';
const MAX_DIMENSION = 1400;
const MAX_FILE_BYTES = 6 * 1024 * 1024; // 6 MB input cap

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function isIdbRef(src?: string): boolean {
  return Boolean(src && src.startsWith(IDB_PREFIX));
}

export function extractIdbId(src: string): string {
  return src.slice(IDB_PREFIX.length);
}

export async function compressImageFile(file: File): Promise<{
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
}> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload a valid image file (PNG, JPG, WebP).');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Image exceeds the 6 MB demonstration upload limit.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to encode compressed image.'));
              return;
            }
            resolve({
              blob,
              mimeType: 'image/webp',
              sizeBytes: blob.size,
            });
          },
          'image/webp',
          0.84
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function saveMediaBlob(id: string, blob: Blob): Promise<string> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({ id, blob, updatedAt: new Date().toISOString() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  return `${IDB_PREFIX}${id}`;
}

export async function getMediaBlobUrl(idOrRef: string): Promise<string | null> {
  const id = isIdbRef(idOrRef) ? extractIdbId(idOrRef) : idOrRef;
  try {
    const db = await openDb();
    const record = await new Promise<{ id: string; blob: Blob } | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as { id: string; blob: Blob } | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!record?.blob) return null;
    return URL.createObjectURL(record.blob);
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(idOrRef: string): Promise<void> {
  const id = isIdbRef(idOrRef) ? extractIdbId(idOrRef) : idOrRef;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function clearAllMediaBlobs(): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}
