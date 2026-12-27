import React, { useCallback, useEffect, useRef, useState } from 'react';

/** Tek renk oyun çizimi (src/cizim.css). Rengini içinde durduğu kareden alır. */
export const Cizim: React.FC<{ ad: string; className?: string }> = ({ ad, className = '' }) => (
  <span className={`cz ${className}`} data-cz={ad} aria-hidden="true" />
);

const SOZLUK: [RegExp, string][] = [
  [/oyun|game/, 'kol'],
  [/m[üu]zik|ses|podcast/, 'kulaklik'],
  [/medya|video|film|foto|resim/, 'resim'],
  [/haber|gazete|bas[ıi]n/, 'gazete'],
  [/konu d[ıi]ş[ıi]|sohbet|muhabbet/, 'sohbet'],
  [/forum|topluluk/, 'forum'],
  [/ara[çc]|ayar|servis/, 'ayar'],
  [/e[ğg]itim|kitap|okul|ders/, 'kitap'],
  [/devlet|resm[iî]|hukuk/, 'kalkan'],
  [/rutin|g[üu]nl[üu]k|ajanda/, 'gunes'],
  [/yapay|zek[aâ]|yaz[ıi]l[ıi]m|bilgisayar|teknoloji|geli[şs]tir/, 'cip'],
  [/sosyal|takip/, 'kulaklik'],
  [/al[ıi][şs]veri[şs]|market|ma[ğg]aza/, 'kup'],
  [/[çc]eviri|dil/, 'cevir'],
  [/spor|yar[ıi][şs]/, 'kupa'],
  [/seyahat|gezi|harita/, 'roket'],
  [/genel/, 'kristal']
];
const YEDEK = ['kristal', 'kup', 'hedef', 'simsek', 'roket', 'yildiz', 'bayrak', 'kupa'];

/** Koleksiyon adından çizim seçer; tanımadığı ad hep aynı çizimi alır. */
export function cizimSec(ad: string): string {
  const s = ad.toLocaleLowerCase('tr');
  for (const [k, c] of SOZLUK) if (k.test(s)) return c;
  let n = 7;
  for (const h of s) n = (n * 31 + h.charCodeAt(0)) >>> 0;
  return YEDEK[n % YEDEK.length];
}

export const Ok: React.FC<{ yon: -1 | 1 }> = ({ yon }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={yon < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </svg>
);

/** Yan yana kayan alanın sayacı. Parmağı tarayıcının kendi kaydırması izler; çizgi ya da nokta yoktur. */
export function useSerit(adet: number) {
  const yol = useRef<HTMLDivElement>(null);
  const [no, setNo] = useState(0);
  const olc = useCallback(() => {
    const o = yol.current;
    if (!o || !o.children.length) return;
    const k = Array.from(o.children) as HTMLElement[];
    const b = o.getBoundingClientRect(), ters = sagdan(o);
    const sonda = o.scrollWidth > o.clientWidth + 2 && Math.abs(o.scrollLeft) >= o.scrollWidth - o.clientWidth - 2;
    const n = sonda ? k.length - 1 : k.findIndex((x) => { const r = x.getBoundingClientRect(); return ters ? r.right <= b.right + 12 && r.left < b.right : r.left >= b.left - 12 && r.right > b.left; });
    setNo(Math.max(0, n));
  }, []);
  useEffect(() => {
    const o = yol.current;
    if (!o) return;
    olc();
    o.addEventListener('scroll', olc, { passive: true });
    const g = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(olc) : null;
    g?.observe(o);
    return () => { o.removeEventListener('scroll', olc); g?.disconnect(); };
  }, [olc, adet]);
  return { yol, no };
}

const sagdan = (o: Element) => getComputedStyle(o).direction === 'rtl';

/** Klavyeyle odaklanan satır üst çubuğun altında kalmaz (yapışkan sağ sütun) */
export const gorunsun = (e: React.FocusEvent<HTMLElement>) => {
  const t = e.target as HTMLElement;
  if (!t.matches(':focus-visible')) return;
  const r = t.getBoundingClientRect();
  if (r.top < 76 || r.bottom > innerHeight - 8) t.scrollIntoView({ block: 'center', behavior: 'instant' });
};

/** Klavyeyle odaklanan kart yarım kalmaz: bütün görünmüyorsa rafın başına gelir */
export const odakla = (e: React.FocusEvent<HTMLDivElement>) => {
  const o = e.currentTarget, t = e.target as HTMLElement;
  if (!t.matches(':focus-visible')) return;
  const k = Array.from(o.children).find((x) => x.contains(t));
  if (!k) return;
  const r = k.getBoundingClientRect(), b = o.getBoundingClientRect();
  if (r.left < b.left - 1 || r.right > b.right + 1) k.scrollIntoView({ inline: 'start', block: 'nearest', behavior: 'instant' });
};
