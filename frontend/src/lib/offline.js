// Tiny IndexedDB wrapper for offline cache of notes.
const DB_NAME = 'noteapp';
const STORE = 'notes';
const META = 'meta';

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(META)) db.createObjectStore(META);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function cacheNotes(notes) {
  try {
    const db = await open();
    const tx = db.transaction([STORE, META], 'readwrite');
    const s = tx.objectStore(STORE);
    s.clear();
    notes.forEach((n) => s.put(n));
    tx.objectStore(META).put(Date.now(), 'updated_at');
    return new Promise((r) => (tx.oncomplete = r));
  } catch {}
}

export async function getCachedNotes() {
  try {
    const db = await open();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } catch { return []; }
}
