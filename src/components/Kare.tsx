import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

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

export type Boy = 'kucuk' | 'orta' | 'genis';
/** n kareyi 4×2'lik dolu bloklara böler: orta + 4 küçük, 2 orta ya da 1 geniş. Boş köşe kalmaz. */
export function bloklar<T>(liste: T[]): { boy: Boy; x: T }[][] {
  const y: { boy: Boy; x: T }[][] = [];
  let i = 0;
  while (i < liste.length) {
    const k = liste.length - i;
    const boy: Boy[] = k >= 5 ? ['orta', 'kucuk', 'kucuk', 'kucuk', 'kucuk'] : k >= 2 ? ['orta', 'orta'] : ['genis'];
    y.push(boy.map((b, j) => ({ boy: b, x: liste[i + j] })));
    i += boy.length;
  }
  return y;
}

export const Ok: React.FC<{ yon: -1 | 1 }> = ({ yon }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={yon < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </svg>
);

const azHareket = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Yan yana kayan alanın sayacı ve geri/ileri işi. Parmağı tarayıcının kendi kaydırması izler; çizgi ya da nokta yoktur. */
export function useSerit(adet: number) {
  const yol = useRef<HTMLDivElement>(null);
  const [no, setNo] = useState(0);
  const olc = useCallback(() => {
    const o = yol.current;
    if (!o || !o.children.length) return;
    const k = Array.from(o.children) as HTMLElement[];
    const b = o.getBoundingClientRect();
    const sonda = o.scrollWidth > o.clientWidth + 2 && Math.abs(o.scrollLeft) >= o.scrollWidth - o.clientWidth - 2;
    const n = sonda ? k.length - 1 : k.findIndex((x) => { const r = x.getBoundingClientRect(); return r.left >= b.left - 12 && r.right > b.left; });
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
  const git = useCallback((yon: -1 | 1) => {
    const o = yol.current;
    if (!o) return;
    const son = o.scrollWidth - o.clientWidth;
    const ilk = o.firstElementChild as HTMLElement | null;
    const adim = Math.max(ilk?.offsetWidth ?? 200, o.clientWidth * 0.7);
    const sola = yon > 0 && o.scrollLeft >= son - 2 ? 0 : yon < 0 && o.scrollLeft <= 2 ? son : o.scrollLeft + yon * adim;
    o.scrollTo({ left: sola, behavior: azHareket() ? 'instant' : 'smooth' });
  }, []);
  return { yol, no, git };
}

/* Okunan raf ve onun etkin kartı: ekranda aynı anda tek kart vurgu kenarı alır */
let okunan: HTMLElement | null = null, etkin: Element | null = null;
const etkinYap = () => {
  const a = okunan?.isConnected ? okunan.querySelector(':scope>[data-se]') : null;
  if (a === etkin) return;
  etkin?.removeAttribute('data-is');
  etkin = a;
  a?.setAttribute('data-is', '');
};

/** Telefonda rafın başındaki kart öne çıkar (data-se), okunan raftaki vurgu kenarı alır (data-is); görünüşü pano.css verir.
    Kaydırırken ölçüm ve setState yoktur: kesişim gözlemcisi yalnız değişince, yalnız kartın kendisine yazar. */
function useEtkinKart(yol: React.RefObject<HTMLDivElement | null>, kartlar: React.ReactNode) {
  useLayoutEffect(() => {
    const o = yol.current;
    if (!o || !o.children.length || typeof IntersectionObserver === 'undefined') return;
    const L = Array.from(o.children) as HTMLElement[];
    L.forEach((a, i) => a.style.setProperty('--i', String(i)));
    const sec = (a: HTMLElement, ilk = false) => {
      if (!ilk && a.hasAttribute('data-se')) return;
      L.forEach((x) => x !== a && x.removeAttribute('data-se'));
      a.setAttribute('data-se', '');
      o.style.setProperty('--s', String(L.indexOf(a)));
      if (o === okunan) etkinYap();
    };
    sec(L.find((a) => a.hasAttribute('data-se')) ?? L[0], true);
    const ic = new Set<Element>();
    const g = new IntersectionObserver((E) => {
      for (const e of E) { if (e.isIntersecting) ic.add(e.target); else ic.delete(e.target); }
      const a = L.find((x) => ic.has(x));
      if (a) sec(a);
    }, { root: o, rootMargin: '0px -72% 0px -16%' });
    L.forEach((a) => g.observe(a));
    const d = new IntersectionObserver((E) => { for (const e of E) if (e.isIntersecting && okunan !== o) { okunan = o; etkinYap(); } }, { rootMargin: '-50% 0px -36% 0px' });
    d.observe(o);
    return () => { g.disconnect(); d.disconnect(); };
  }, [yol, kartlar]);
}

/** Başlıklı bölüm: çizim, iri ad, "1 / 12" sayacı ve (fareyle) geri/ileri kareleri. */
export const Serit: React.FC<{ id?: string; baslik: string; cz: string; adet: number; ek?: React.ReactNode; children: React.ReactNode }> = ({ id, baslik, cz, adet, ek, children }) => {
  const { yol, no, git } = useSerit(adet);
  useEtkinKart(yol, children);
  if (!adet) return null;
  return (
    <section id={id} className="svBol" aria-label={baslik}>
      <div className="svB">
        <Cizim ad={cz} />
        <h2>{baslik}</h2>
        <span className="svN" aria-hidden="true">{Math.min(no + 1, adet)} / {adet}</span>
        {ek}
        <button type="button" className="svOk" title="Geri" aria-label={`${baslik}: geri`} onClick={() => git(-1)}><Ok yon={-1} /></button>
        <button type="button" className="svOk" title="İleri" aria-label={`${baslik}: ileri`} onClick={() => git(1)}><Ok yon={1} /></button>
      </div>
      <div className="svYol" ref={yol}>{children}</div>
    </section>
  );
};
