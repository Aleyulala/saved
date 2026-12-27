/* Ana sayfanın dışarıdan okunan iki listesi: blog yazıları (kanallar, sahne, "Yazılar", "Konu dışı") ve "Forum" (Saved tartışmaları).
   Yazılar site sahibinin kendi okuyucusundan (Google Apps Script), forum GitHub'ın herkese açık listesinden okunur;
   hiçbir şey gönderilmez. Gelen her şey güvenilmez veridir: düz yazı olarak basılır, yalnız https adresleri açılır.
   Liste bir saat saklanır; internet yoksa saklanan liste, o da yoksa yalnız sabit bağlantılar durur. */
import { useEffect, useState } from 'react';
import { APPS_SCRIPT_URL } from '../config';
import { DISI, ilk, kucuk } from './tv.js';

export const FEED = 'https://script.google.com/macros/s/AKfycbyaUSFxtkX8oUuB5OksKBqPIarPwpV_DRiCvpyElHYUG3m-l1Rv1vw_GTsIjYt4vJ5V/exec';
export const FEED_SAYFA = FEED + '?source=ali';
export const TARTISMA = 'https://github.com/Aleyulala/saved/discussions';
const KONU = 'https://api.github.com/repos/Aleyulala/saved/discussions?per_page=10';
/* Class aynı adreste (aleyulala.github.io) durur ve "class-akis" kullanır; anahtarlar karışmasın */
const KEY = 'saved-akis';
const SAAT = 36e5;
/* saklanan listenin biçimi: 3'ten beri tek listedir (24 yazı, resim ve etiketle); eski kayıt gösterilir ama hemen yenilenir */
const BICIM = 3;

export interface AkisOge { ad: string; alt?: string; ozet?: string; href: string; t?: number; cz?: string; dolu?: boolean; burada?: boolean; et?: string; r?: string; /** 1: "Konu dışı" */ d?: 0 | 1 }

export const SITELER: AkisOge[] = [
  { ad: 'NSONE', alt: 'negronshow.blogspot.com', cz: 'kol', href: 'https://negronshow.blogspot.com/' },
  { ad: 'ALİ YILDIZ', alt: 'aleyulala.blogspot.com', cz: 'yildiz', href: 'https://aleyulala.blogspot.com/' },
  { ad: 'Saved', cz: 'bayrak', href: 'https://aleyulala.github.io/saved/', burada: true },
  { ad: 'Class', cz: 'kitap', href: 'https://aleyulala.github.io/class/' },
  { ad: 'Feed', cz: 'gazete', href: FEED_SAYFA },
  { ad: 'Chat', cz: 'sohbet', href: APPS_SCRIPT_URL }
];
export const SABIT: AkisOge[] = [
  { ad: 'Yeni konu aç', alt: 'Forum', cz: 'arti', href: TARTISMA + '/new/choose', dolu: true },
  { ad: 'İstekler', alt: 'Forum', cz: 'hedef', href: TARTISMA + '/?pli=1' },
  { ad: 'Topluluk', alt: 'Matrix odası', cz: 'kulaklik', href: 'https://matrix.to/#/#negronn-show:matrix.org' },
  { ad: 'Muhabbet', alt: 'NSONE', cz: 'sohbet', href: 'https://negronshow.blogspot.com/p/muhabbet.html' },
  { ad: 'Hakkında', alt: 'NSONE', cz: 'kitap', href: 'https://negronshow.blogspot.com/p/hakknda.html' }
];

const yaz = (s: unknown, n: number) =>
  typeof s === 'string' ? s.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
export const guvenli = (u: unknown): string => {
  try { const x = new URL(String(u)); return x.protocol === 'https:' && !x.username && !x.password ? x.href : ''; } catch { return ''; }
};
/* kapak yalnız Blogger'ın resim sunucusundan gelir; kırpılmamış hâli istenir (küçük ve bütün) */
const RESIM = 'https://blogger.googleusercontent.com/img/';
export const kapak = (u: unknown): string => {
  const h = guvenli(u);
  return h.startsWith(RESIM) ? h.replace(/\/(?:w|h|s)\d+[\w-]*\/([^/]*)$/, '/w640-rw/$1') : '';
};
/** Resmin en küçük kopyası: sayfanın tepesindeki kapak ışığı bunu bulandırır (büyüğü boşuna indirilmez) */
export const minik = (u: unknown): string => guvenli(u).replace(/\\/g, '%5C')
  .replace(/^(https:\/\/images\.unsplash\.com\/.*[?&]w=)\d+/, '$124')
  .replace(/^(https:\/\/(?:i|img)\.(?:ytimg|youtube)\.com\/vi\/[\w-]+\/)\w+\.jpg/, '$1default.jpg')
  .replace(/^(https:\/\/blogger\.googleusercontent\.com\/img\/.*\/)(?:w|h|s)\d+[\w-]*(\/[^/]*)$/, '$1s64$2');
const etiketler = (y: any): string[] => (Array.isArray(y?.etiketler) ? y.etiketler.map((e: unknown) => yaz(e, 30)).filter(Boolean) : []);
/** Okuyucunun yanıtı → en yeni 24 yazı; adresi ya da başlığı bozuk olan atılır. d: 1 → "Konu dışı" (etiketi "öneri" olan) */
export function yazilar(j: any): AkisOge[] {
  return (Array.isArray(j?.blogYazilari) ? j.blogYazilari : [])
    .map((y: any) => ({ et: etiketler(y)[0] || '', d: etiketler(y).some((e) => kucuk(e) === DISI) ? 1 : 0, r: kapak(y?.resim), ad: yaz(y?.baslik, 120), alt: y?.blogId === 'ali' ? 'ALİ YILDIZ' : y?.blogId === 'negron' ? 'NSONE' : yaz(y?.blogAd, 30), ozet: yaz(y?.ozet, 160), href: guvenli(y?.link), t: Number(y?.tarih) || 0 }))
    .filter((y: AkisOge) => y.ad && y.href)
    .sort((a: AkisOge, b: AkisOge) => (b.t || 0) - (a.t || 0))
    .slice(0, 24);
}
/** Sahneye çıkan altı yazı: kapağı olanlardan, önce NSONE blogu, her etiketten bir tane; yetmezse en yenilerle dolar */
export function secme(L: AkisOge[]): AkisOge[] {
  const kapakli = L.filter((y) => y.r), sira = [...kapakli.filter((y) => y.alt === 'NSONE'), ...kapakli.filter((y) => y.alt !== 'NSONE')], s: AkisOge[] = [], g = new Set<string>();
  for (const y of sira) if (!g.has(kucuk(y.et))) { g.add(kucuk(y.et)); s.push(y); }
  for (const y of sira) if (!s.includes(y)) s.push(y);
  return s.slice(0, 6);
}
export interface Kanal { et: string; ad: string; L: AkisOge[] }
/** Kanallar: en az iki yazısı olan etiketler, çok yazılı önce */
export function kanalla(L: AkisOge[]): Kanal[] {
  const m = new Map<string, AkisOge[]>();
  for (const y of L) { const k = kucuk(y.et); if (k) m.set(k, [...(m.get(k) || []), y]); }
  return [...m].filter(([, l]) => l.length > 1).sort((x, y) => y[1].length - x[1].length).map(([et, l]) => ({ et, ad: ilk(et), L: l }));
}
/** GitHub tartışmaları; baştaki "#" (başlık işareti) atılır */
export function konular(j: any): AkisOge[] {
  return (Array.isArray(j) ? j : [])
    .map((k: any) => ({ ad: yaz(k?.title, 140).replace(/^#+\s*/, ''), alt: k?.comments > 0 ? `${Math.floor(k.comments)} cevap` : 'Konu', href: guvenli(k?.html_url), t: Date.parse(k?.created_at) || 0 }))
    .filter((k: AkisOge) => k.ad && k.href.startsWith(TARTISMA + '/'))
    .slice(0, 10);
}
/* kimliksiz okuma sınırına takılırsa ya da internet yoksa: forumda bugün duran konu */
const YEDEK_KONU: AkisOge[] = [{ ad: '👋 SAVED Tartışmalarına Hoş Geldin!', alt: 'Konu', href: TARTISMA + '/1', t: Date.UTC(2026, 10, 6) }];

interface Sakli { t: number; b: number; y: AkisOge[]; f: AkisOge[] }
/* depolama kapalı ya da doluysa bu açılışta okunan liste bellekte kalır */
let bellek: Sakli | null = null;
const sakli = (): Sakli => {
  const d = depodan();
  return bellek && bellek.t > d.t ? bellek : d;
};
const depodan = (): Sakli => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}');
    const tem = (L: unknown) => (Array.isArray(L) ? (L as AkisOge[]).filter((x) => typeof x?.ad === 'string' && guvenli(x.href)) : []);
    return { t: v.b === BICIM ? Number(v.t) || 0 : 0, b: v.b === BICIM ? BICIM : 0, y: tem(v.y), f: tem(v.f) };
  } catch { return { t: 0, b: 0, y: [], f: [] }; }
};
const al = async (u: string) => {
  const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout?.(20000) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};

let sirada: Promise<Sakli> | null = null;
const oku = (): Promise<Sakli> => (sirada ??= (async () => {
  const v = sakli();
  const [y, f] = await Promise.allSettled([al(FEED + '?format=json').then(yazilar), al(KONU).then(konular)]);
  const yy = y.status === 'fulfilled' ? y.value : [], ff = f.status === 'fulfilled' ? f.value : [];
  if (yy.length) { v.y = yy; v.b = BICIM; }
  if (ff.length) v.f = ff;
  /* biri bile geldiyse bir saat beklenir; ikisi de gelmediyse ya da eldeki yazılar hâlâ eski biçimdeyse 10 dakika sonra yeniden denenir */
  v.t = yy.length || (ff.length && v.b === BICIM) ? Date.now() : Date.now() - SAAT + 6e5;
  bellek = v;
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* yer yoksa yalnız bu açılışta durur */ }
  return v;
})().finally(() => { sirada = null; }));

/** bitti: okuma sonuçlandı (ya da internet yok); o ana kadar sahnenin yeri boş kutuyla tutulur */
export function useAkis(): { yazi: AkisOge[]; forum: AkisOge[]; bitti: boolean } {
  const [v, setV] = useState<Sakli>(sakli);
  const [bitti, setBitti] = useState(false);
  useEffect(() => {
    let canli = true;
    const tazele = () => {
      if (navigator.onLine === false) { setBitti(true); return; }
      if (document.hidden) return;
      if (Date.now() - sakli().t < SAAT) { setBitti(true); return; }
      oku().then((y) => { if (canli) { setV({ ...y }); setBitti(true); } }).catch(() => { if (canli) setBitti(true); });
    };
    /* sayfa açılışını yavaşlatmaz: ana sayfa çizildikten sonra okunur. Saklanan liste yoksa sahne boş durmasın diye hemen */
    const z = window.setTimeout(tazele, v.y.length ? 1500 : 150);
    window.addEventListener('online', tazele);
    document.addEventListener('visibilitychange', tazele);
    return () => { canli = false; window.clearTimeout(z); window.removeEventListener('online', tazele); document.removeEventListener('visibilitychange', tazele); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { yazi: v.y, forum: [...(v.f.length ? v.f : YEDEK_KONU), ...SABIT], bitti };
}
