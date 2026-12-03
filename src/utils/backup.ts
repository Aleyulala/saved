import { db } from '../db';
import { downloadFile, exportDatabaseToJson, importDatabaseFromJson } from './exportImport';
import { generateNetscapeBookmarks, parseNetscapeBookmarks } from './bookmarkParser';

/* Yedek işlemleri: Ayarlar › Veri ve yedek ile #İçe/Dışa Aktar penceresi ortak kullanır.
   Hepsi yalnızca bu tarayıcıda çalışır; hiçbir veri bir sunucuya gönderilmez. */

const today = () => new Date().toISOString().split('T')[0];

/** Tüm bağlantılar, koleksiyonlar ve etiketler → .json indir */
export async function downloadJsonBackup(): Promise<void> {
  downloadFile(await exportDatabaseToJson(), `saved-yedek-${today()}.json`, 'application/json');
}

/** .json yedeği geri yükle; overwrite=true ise önce bu cihazdaki veriler silinir */
export async function restoreJsonBackup(file: File, overwrite: boolean) {
  return importDatabaseFromJson(await file.text(), overwrite);
}

/** Netscape HTML yer imleri (Chrome, Firefox, Safari, Linkwarden uyumlu) → indir */
export async function downloadHtmlBookmarks(): Promise<void> {
  const links = await db.links.toArray();
  const collections = await db.collections.toArray();
  downloadFile(generateNetscapeBookmarks(links, collections), `saved-yer-imleri-${today()}.html`, 'text/html');
}

/** HTML yer imlerini içe aktar: klasörler koleksiyona, etiketler etikete dönüşür. Eklenen bağlantı sayısını döndürür. */
export async function importHtmlBookmarks(file: File): Promise<number> {
  const bookmarks = parseNetscapeBookmarks(await file.text());
  if (bookmarks.length === 0) throw new Error('Dosyada geçerli yer imi bulunamadı.');

  let imported = 0;
  await db.transaction('rw', db.links, db.collections, db.tags, async () => {
    const colNameMap = new Map<string, number>();
    (await db.collections.toArray()).forEach((c) => {
      if (c.id) colNameMap.set(c.name.toLowerCase(), c.id);
    });

    for (const bm of bookmarks) {
      let collectionId: number | null = null;
      if (bm.collectionName) {
        const key = bm.collectionName.toLowerCase();
        if (colNameMap.has(key)) {
          collectionId = colNameMap.get(key)!;
        } else {
          const id = (await db.collections.add({ name: bm.collectionName, color: '#38bdf8', createdAt: Date.now() })) as number;
          colNameMap.set(key, id);
          collectionId = id;
        }
      }
      for (const tag of bm.tags || []) {
        if (!(await db.tags.where('name').equalsIgnoreCase(tag).first())) await db.tags.add({ name: tag.toLowerCase() });
      }
      await db.links.add({
        url: bm.url,
        title: bm.title,
        description: '',
        collectionId,
        tags: bm.tags || [],
        isPinned: false,
        isArchived: false,
        isRead: false,
        isTrash: false,
        createdAt: bm.dateAdded || Date.now(),
        updatedAt: Date.now()
      });
      imported++;
    }
  });
  return imported;
}

/** Depolama kullanımı (tarayıcının tahmini) ve kalıcılık durumu */
export async function storageStatus(): Promise<{ used: number; quota: number; persisted: boolean | null }> {
  let used = 0, quota = 0, persisted: boolean | null = null;
  try {
    const e = await navigator.storage?.estimate?.();
    used = e?.usage || 0;
    quota = e?.quota || 0;
  } catch { /* bilinmiyor */ }
  try {
    persisted = (await navigator.storage?.persisted?.()) ?? null;
  } catch { /* bilinmiyor */ }
  return { used, quota, persisted };
}

/** Tarayıcıdan verileri silmemesini iste (izin tarayıcıya bağlı) */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    return !!(await navigator.storage?.persist?.());
  } catch {
    return false;
  }
}

/** Bu cihazdaki kayıt sayıları */
export async function recordCounts(): Promise<{ links: number; collections: number; tags: number }> {
  const [links, collections, tags] = await Promise.all([db.links.count(), db.collections.count(), db.tags.count()]);
  return { links, collections, tags };
}
