/* Depolama yeri — Class › Ayarlar › Veri ve yedek › "Depolama yeri" ile aynı davranış.
   Chromium'da kullanıcının seçtiği klasöre (File System Access), diğer tarayıcılarda
   tarayıcının bu siteye ayırdığı dosya alanına (OPFS) yedek yazılır ve oradan okunur.
   Klasör tutamacı IndexedDB'de saklanır; hiçbir veri bir sunucuya gönderilmez. */

const DB_NAME = 'saved-storage';
const STORE = 'handles';
const KEY = 'root';
const MODE_KEY = 'saved-storage-mode';
export const BACKUP_NAME = 'saved-yedek.json';

export type StoreMode = 'none' | 'folder' | 'opfs';
export interface StoreStatus {
  mode: StoreMode;
  name: string;
  permission: string;
  persistent: boolean;
  canPick: boolean;
  canOpfs: boolean;
}

/* Tarayıcı türlerinde henüz yer almayan File System Access yöntemleri */
type DirHandle = {
  name?: string;
  kind?: string;
  queryPermission?: (o: { mode: string }) => Promise<string>;
  requestPermission?: (o: { mode: string }) => Promise<string>;
  getFileHandle: (n: string, o?: { create?: boolean }) => Promise<any>;
  getDirectoryHandle: (n: string, o?: { create?: boolean }) => Promise<DirHandle>;
};

export function safeName(name: string): string {
  return (
    String(name || 'saved.txt')
      .replace(/[^\p{L}\p{N}._ -]+/gu, '_')
      .replace(/^[._-]+/, '')
      .slice(0, 120) || 'saved.txt'
  );
}

function handles() {
  const open = () =>
    new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB yok.'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Depolama açılamadı.'));
    });
  const call = async <T,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> => {
    const db = await open();
    try {
      return await new Promise<T>((resolve, reject) => {
        const req = fn(db.transaction(STORE, mode).objectStore(STORE));
        req.onsuccess = () => resolve(req.result as T);
        req.onerror = () => reject(req.error || new Error('Depolama işlemi başarısız.'));
      });
    } finally {
      db.close();
    }
  };
  return {
    get: () => call<DirHandle | undefined>('readonly', (s) => s.get(KEY)),
    put: (h: DirHandle) => call<IDBValidKey>('readwrite', (s) => s.put(h, KEY)),
    del: () => call<undefined>('readwrite', (s) => s.delete(KEY))
  };
}

const kv = handles();
const getMode = (): string => {
  try { return localStorage.getItem(MODE_KEY) || ''; } catch { return ''; }
};
const setMode = (m: string) => {
  try { m ? localStorage.setItem(MODE_KEY, m) : localStorage.removeItem(MODE_KEY); } catch { /* yok say */ }
};
const pickFn = (): (() => Promise<DirHandle>) | null => {
  const f = (globalThis as any).showDirectoryPicker;
  return typeof f === 'function' ? () => f({ mode: 'readwrite' }) : null;
};
const opfsOk = () => typeof (navigator as any)?.storage?.getDirectory === 'function';

async function permission(h: DirHandle): Promise<string> {
  if (typeof h?.queryPermission !== 'function') return 'granted';
  const st = await h.queryPermission({ mode: 'readwrite' });
  if (st === 'prompt' && typeof h.requestPermission === 'function') return h.requestPermission({ mode: 'readwrite' });
  return st;
}

export const canPickFolder = () => !!pickFn();
export const canUseOpfs = opfsOk;

export async function requestPersistent(): Promise<boolean> {
  try { return Boolean(await navigator.storage?.persist?.()); } catch { return false; }
}

export async function storeStatus(): Promise<StoreStatus> {
  let persistent = false;
  try { persistent = Boolean(await navigator.storage?.persisted?.()); } catch { /* yok say */ }
  const out: StoreStatus = { mode: 'none', name: '', permission: '', persistent, canPick: canPickFolder(), canOpfs: opfsOk() };
  const mode = getMode();
  if (mode === 'folder') {
    const h = await kv.get().catch(() => undefined);
    if (h) {
      // queryPermission yalnızca durumu okur; izin istemi kullanıcı bir düğmeye bastığında çıkar
      const p = typeof h.queryPermission === 'function' ? await h.queryPermission({ mode: 'readwrite' }).catch(() => 'denied') : 'granted';
      return { ...out, mode: 'folder', name: h.name || 'Klasör', permission: p };
    }
    setMode('');
  }
  if (mode === 'opfs' && out.canOpfs) return { ...out, mode: 'opfs', name: 'Tarayıcı dosya alanı' };
  return out;
}

export async function pickFolder(): Promise<StoreStatus> {
  const pick = pickFn();
  if (!pick) throw new Error('Bu tarayıcı klasör seçmeyi desteklemiyor. “Tarayıcı dosya alanını kullan”ı dene.');
  const h = await pick();
  if (!h) throw new Error('Klasör seçilmedi.');
  if ((await permission(h)) !== 'granted') throw new Error('Seçilen klasör için yazma izni verilmedi.');
  await kv.put(h);
  setMode('folder');
  await requestPersistent();
  return storeStatus();
}

export async function useOpfs(): Promise<StoreStatus> {
  if (!opfsOk()) throw new Error('Bu tarayıcı tarayıcı dosya alanını (OPFS) desteklemiyor.');
  setMode('opfs');
  await requestPersistent();
  return storeStatus();
}

export async function clearFolder(): Promise<StoreStatus> {
  await kv.del().catch(() => undefined);
  setMode('');
  return storeStatus();
}

async function root(): Promise<DirHandle | null> {
  const mode = getMode();
  if (mode === 'folder') {
    const h = await kv.get().catch(() => undefined);
    if (h && (await permission(h).catch(() => 'denied')) === 'granted') return h;
    if (h) throw new Error('Klasöre erişim izni yok. “Klasör seç” ile yeniden izin ver.');
  }
  if (mode === 'opfs' && opfsOk()) {
    const r: DirHandle = await (navigator as any).storage.getDirectory();
    return r.getDirectoryHandle('saved', { create: true });
  }
  return null;
}

export async function writeFile(name: string, text: string): Promise<{ name: string; mode: string }> {
  const dir = await root();
  if (!dir) throw new Error('Önce bir depolama yeri seç (Klasör seç ya da Tarayıcı dosya alanı).');
  const file = await dir.getFileHandle(safeName(name), { create: true });
  const stream = await file.createWritable();
  try {
    await stream.write(String(text ?? ''));
  } finally {
    await stream.close().catch(() => undefined);
  }
  return { name: file.name || safeName(name), mode: getMode() };
}

export async function readFile(name: string): Promise<string> {
  const dir = await root();
  if (!dir) throw new Error('Önce bir depolama yeri seç (Klasör seç ya da Tarayıcı dosya alanı).');
  let file;
  try {
    file = await dir.getFileHandle(safeName(name));
  } catch {
    throw new Error(`Depolama yerinde ${safeName(name)} yok. Önce “Klasöre yedekle”.`);
  }
  return (await file.getFile()).text();
}
