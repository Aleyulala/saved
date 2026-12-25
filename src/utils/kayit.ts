import { CollectionItem, LinkItem, TagItem } from '../types';

/* Kayıtların tek denetim yeri: yedekten ya da eski sürümden eksik alanla gelen kayıt sayfayı düşürmez. */

const metin = (x: unknown): string => (typeof x === 'string' ? x : '');
const zaman = (x: unknown): number => {
  const n = typeof x === 'string' && !/^\d+$/.test(x) ? Date.parse(x) : Number(x);
  return Number.isFinite(n) && n > 0 ? n : Date.now();
};

/** Eksik alanları tamamlar; adresi olmayan kayıt null döner. Kaydı değiştirmez, gerekirse kopya verir. */
export function tamBaglanti(l: any): LinkItem | null {
  if (!l || typeof l !== 'object' || !metin(l.url).trim()) return null;
  const saglam = typeof l.title === 'string' && l.title && Array.isArray(l.tags) && l.tags.every((t: unknown) => typeof t === 'string')
    && typeof l.createdAt === 'number' && typeof l.updatedAt === 'number'
    && [l.description, l.notes, l.thumbnail, l.rss, l.authorName].every((x) => x == null || typeof x === 'string');
  if (saglam) return l as LinkItem;
  const k: any = { ...l };
  k.title = metin(l.title) || l.url;
  k.description = metin(l.description);
  k.tags = Array.isArray(l.tags) ? l.tags.filter((t: unknown) => typeof t === 'string' && t) : [];
  k.collectionId = typeof l.collectionId === 'number' ? l.collectionId : null;
  k.createdAt = zaman(l.createdAt);
  k.updatedAt = l.updatedAt == null ? k.createdAt : zaman(l.updatedAt);
  for (const a of ['isPinned', 'isArchived', 'isRead', 'isTrash']) k[a] = Boolean(l[a]);
  for (const a of ['notes', 'thumbnail', 'rss', 'authorName']) if (l[a] != null && typeof l[a] !== 'string') delete k[a];
  return k as LinkItem;
}
export const tamBaglantilar = (L: unknown): LinkItem[] => (Array.isArray(L) ? L : []).map(tamBaglanti).filter((l): l is LinkItem => !!l);

const adli = <T extends { name: string }>(L: unknown): T[] => (Array.isArray(L) ? L : []).filter((x) => x && typeof x.name === 'string' && x.name.trim());
export const tamKoleksiyonlar = (L: unknown): CollectionItem[] => adli<CollectionItem>(L);
export const tamEtiketler = (L: unknown): TagItem[] => adli<TagItem>(L);

/** Hazır kayıtların notunun başındaki renk satırını atar; kişinin kendi yazdığı not aynen kalır. */
export const ozNot = (n?: string | null): string => (n || '').replace(/^Özgün Renk: #[0-9a-f]{6}[ \t]*\r?\n?/i, '');
