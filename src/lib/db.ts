import type {
  CounterSession,
  CounterState,
  DhikrItem,
  QiblaLocation,
  QuranBookmark,
  QuranSurahData,
  ReaderSettings,
  ReadingProgress,
  SettingsState,
} from '../types';

const DB_NAME = 'tasbih_online_db';
const DB_VERSION = 1;

const STORES = [
  'kv',
  'customDhikr',
  'history',
  'bookmarks',
  'quranCache',
] as const;

type StoreName = (typeof STORES)[number];

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const store of STORES) {
        if (!db.objectStoreNames.contains(store)) {
          if (store === 'kv') db.createObjectStore(store);
          else if (store === 'quranCache') db.createObjectStore(store);
          else db.createObjectStore(store, { keyPath: 'id' });
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function kvGet<T>(key: string): Promise<T | undefined> {
  try {
    const db = await openDB();
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction('kv', 'readonly');
      const req = tx.objectStore('kv').get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`tasbih_fb_${key}`);
      return raw ? (JSON.parse(raw) as T) : undefined;
    } catch {
      return undefined;
    }
  }
}

async function kvSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      localStorage.setItem(`tasbih_fb_${key}`, JSON.stringify(value));
    } catch {}
  }
}

async function listAll<T>(store: StoreName): Promise<T[]> {
  try {
    const db = await openDB();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).getAll();
      req.onsuccess = () => resolve(req.result as T[]);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function putOne<T>(store: StoreName, value: T): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteOne(store: StoreName, id: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function replaceAll<T>(store: StoreName, items: T[]): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const os = tx.objectStore(store);
    os.clear();
    for (const item of items) os.put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export const db = {
  getCounter: () => kvGet<CounterState>('counter'),
  setCounter: (v: CounterState) => kvSet('counter', v),

  getSettings: () => kvGet<SettingsState>('settings'),
  setSettings: (v: SettingsState) => kvSet('settings', v),

  getReaderSettings: () => kvGet<ReaderSettings>('readerSettings'),
  setReaderSettings: (v: ReaderSettings) => kvSet('readerSettings', v),

  getReadingProgress: () => kvGet<ReadingProgress | null>('readingProgress'),
  setReadingProgress: (v: ReadingProgress | null) => kvSet('readingProgress', v),

  getQiblaLocation: () => kvGet<QiblaLocation | null>('qiblaLocation'),
  setQiblaLocation: (v: QiblaLocation | null) => kvSet('qiblaLocation', v),

  getCustomDhikr: () => listAll<DhikrItem>('customDhikr'),
  saveCustomDhikr: (item: DhikrItem) => putOne('customDhikr', item),
  deleteCustomDhikr: (id: string) => deleteOne('customDhikr', id),
  replaceCustomDhikr: (items: DhikrItem[]) => replaceAll('customDhikr', items),

  getHistory: () => listAll<CounterSession>('history'),
  saveSession: (s: CounterSession) => putOne('history', s),
  deleteSession: (id: string) => deleteOne('history', id),
  replaceHistory: (items: CounterSession[]) => replaceAll('history', items),

  getBookmarks: () => listAll<QuranBookmark>('bookmarks'),
  saveBookmark: (b: QuranBookmark) => putOne('bookmarks', b),
  deleteBookmark: (id: string) => deleteOne('bookmarks', id),
  replaceBookmarks: (items: QuranBookmark[]) => replaceAll('bookmarks', items),

  async getCachedSurah(surahNumber: number, edition: string): Promise<QuranSurahData | undefined> {
    try {
      const idb = await openDB();
      return await new Promise<QuranSurahData | undefined>((resolve, reject) => {
        const tx = idb.transaction('quranCache', 'readonly');
        const req = tx.objectStore('quranCache').get(`${surahNumber}:${edition}`);
        req.onsuccess = () => resolve(req.result as QuranSurahData | undefined);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return undefined;
    }
  },
  async setCachedSurah(data: QuranSurahData): Promise<void> {
    try {
      const idb = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = idb.transaction('quranCache', 'readwrite');
        tx.objectStore('quranCache').put(data, `${data.surahNumber}:${data.edition}`);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {}
  },
};
