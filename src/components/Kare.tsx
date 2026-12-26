import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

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

/** Fareyle ileri/geri: ekranın yaklaşık üçte ikisi kadar kayar, uçta başa ya da sona döner */
const kaydir = (o: HTMLElement | null, yon: -1 | 1) => {
  if (!o) return;
  const son = o.scrollWidth - o.clientWidth, yer = Math.abs(o.scrollLeft);
  const adim = Math.max((o.firstElementChild as HTMLElement | null)?.offsetWidth ?? 200, o.clientWidth * 0.7);
  const h = yon > 0 && yer >= son - 2 ? 0 : yon < 0 && yer <= 2 ? son : yer + yon * adim;
  o.scrollTo({ left: sagdan(o) ? -h : h, behavior: azHareket() ? 'instant' : 'smooth' });
};

/* Okunan raf ve onun etkin kartı: ekranda aynı anda tek kart vurgu kenarı alır */
let okunan: HTMLElement | null = null, etkin: Element | null = null;
const etkinYap = () => {
  const a = okunan?.isConnected ? okunan.querySelector(':scope>[data-se]') : null;
  if (a === etkin) return;
  etkin?.removeAttribute('data-is');
  etkin = a;
  a?.setAttribute('data-is', '');
};

/** Rafın başındaki kart (data-se) telefonda öne çıkar, okunan raftaki vurgu kenarı alır (data-is); görünüşü pano.css verir.
    Kaydırırken ölçüm yoktur: kesişim gözlemcisi yalnız değişince, yalnız o iki karta yazar. Sayaç da aynı kartı söyler;
    son kart bütün görününce (ve ilk kart artık bütün görünmüyorsa) etkin olan odur. Sayfanın yönü (Ayna) değişince yeniden kurulur. */
function useEtkinKart(yol: React.RefObject<HTMLDivElement | null>, kartlar: React.ReactNode, soyle: (n: number) => void) {
  useLayoutEffect(() => {
    const o = yol.current;
    if (!o || !o.children.length || typeof IntersectionObserver === 'undefined') return;
    const L = Array.from(o.children) as HTMLElement[], ilk = L[0], son = L[L.length - 1];
    let se: HTMLElement | undefined = L.find((a) => a.hasAttribute('data-se'));
    const sec = (a: HTMLElement) => {
      if (a !== se || !a.hasAttribute('data-se')) { se?.removeAttribute('data-se'); a.setAttribute('data-se', ''); se = a; }
      soyle(L.indexOf(a));
      if (o === okunan) etkinYap();
    };
    sec(se ?? ilk);
    const bas = new Set<Element>(), butun = new Set<Element>();
    // bilgisayarda devamı olan kenar yumuşak biter (data-uc: sag, sol, sagsol)
    const uc = () => {
      const [b, s] = [!butun.has(ilk), !butun.has(son)], [sol, sag] = sagdan(o) ? [s, b] : [b, s];
      const v = (sag ? 'sag' : '') + (sol ? 'sol' : '');
      if (o.dataset.uc !== v) o.dataset.uc = v;
    };
    const bak = (E: IntersectionObserverEntry[], S: Set<Element>, b: number) => {
      for (const e of E) { if (e.isIntersecting && e.intersectionRatio >= b) S.add(e.target); else S.delete(e.target); }
      const a = butun.has(son) && !butun.has(ilk) ? son : L.find((x) => bas.has(x));
      if (a) sec(a);
      if (S === butun) uc();
    };
    let g: IntersectionObserver | undefined;
    const kur = () => {
      g?.disconnect(); bas.clear();
      g = new IntersectionObserver((E) => bak(E, bas, 0), { root: o, rootMargin: sagdan(o) ? '0px -16% 0px -72%' : '0px -72% 0px -16%' });
      L.forEach((a) => g!.observe(a));
    };
    kur();
    const u = new IntersectionObserver((E) => bak(E, butun, .97), { root: o, threshold: [.97] });
    new Set([ilk, son]).forEach((a) => u.observe(a));
    const y = new MutationObserver(() => { kur(); uc(); });
    y.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
    const d = new IntersectionObserver((E) => { for (const e of E) if (e.isIntersecting && okunan !== o) { okunan = o; etkinYap(); } }, { rootMargin: '-50% 0px -36% 0px' });
    d.observe(o);
    return () => { g?.disconnect(); u.disconnect(); y.disconnect(); d.disconnect(); };
  }, [yol, kartlar, soyle]);
}

/** Klavyeyle odaklanan satır üst çubuğun altında kalmaz (yapışkan sağ sütun) */
export const gorunsun = (e: React.FocusEvent<HTMLElement>) => {
  const t = e.target as HTMLElement;
  if (!t.matches(':focus-visible')) return;
  const r = t.getBoundingClientRect();
  if (r.top < 76 || r.bottom > innerHeight - 8) t.scrollIntoView({ block: 'center', behavior: 'instant' });
};

/** Klavyeyle odaklanan kart yarım kalmaz: bütün görünmüyorsa rafın başına gelir */
const odakla = (e: React.FocusEvent<HTMLDivElement>) => {
  const o = e.currentTarget, t = e.target as HTMLElement;
  if (!t.matches(':focus-visible')) return;
  const k = Array.from(o.children).find((x) => x.contains(t));
  if (!k) return;
  const r = k.getBoundingClientRect(), b = o.getBoundingClientRect();
  if (r.left < b.left - 1 || r.right > b.right + 1) k.scrollIntoView({ inline: 'start', block: 'nearest', behavior: 'instant' });
};

/** Başlıklı bölüm: çizim, iri ad, "1 / 12" sayacı ve (fareyle) geri/ileri kareleri.
    Her kart düz bir kutunun (.svYc) içindedir: durma yerini kutu belirler, küçülüp büyüyen içindeki karttır, bu yüzden raf hizadan kaymaz. */
export const Serit: React.FC<{ id?: string; baslik: string; cz: string; adet: number; ek?: React.ReactNode; children: React.ReactNode }> = ({ id, baslik, cz, adet, ek, children }) => {
  const yol = useRef<HTMLDivElement>(null);
  const [no, setNo] = useState(0);
  const kutular = useMemo(() => React.Children.map(children, (k) => <div className="svYc">{k}</div>), [children]);
  useEtkinKart(yol, kutular, setNo);
  if (!adet) return null;
  return (
    <section id={id} className="svBol" aria-label={baslik}>
      <div className="svB">
        <Cizim ad={cz} />
        <h2>{baslik}</h2>
        <span className="svN" aria-hidden="true">{Math.min(no + 1, adet)} / {adet}</span>
        {ek}
        <button type="button" className="svOk" title="Geri" aria-label={`${baslik}: geri`} onClick={() => kaydir(yol.current, -1)}><Ok yon={-1} /></button>
        <button type="button" className="svOk" title="İleri" aria-label={`${baslik}: ileri`} onClick={() => kaydir(yol.current, 1)}><Ok yon={1} /></button>
      </div>
      <div className="svYol" ref={yol} onFocus={odakla}>{kutular}</div>
    </section>
  );
};
