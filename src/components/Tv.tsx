import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CollectionItem, LinkItem } from '../types';
import { AkisOge, SITELER, secme } from '../utils/akis';
import { kayit } from '../utils/gecmis';
import { cizim, el, gun, ilk, kapak, oklar, sahne, type SahneIs } from '../utils/tv.js';
import { cizimSec, odakla } from './Kare';

/* Televizyon düzeninin parçaları. Ölçüleri ve görünüşü bloglardaki ve Class'taki ile aynıdır (tv.css); siteye özel olan yalnız içeriktir. */
const DIS = { target: '_blank', rel: 'noopener noreferrer', draggable: false } as const;
const RESIM = { alt: '', width: 640, height: 360, loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer', draggable: false } as const;
const satir = (...x: (string | undefined)[]) => x.filter(Boolean).join(' · ');

/** Kapak kutusu: resim bütün görünür. Yoksa ya da gelmezse yerinde logo (children), o da yoksa konunun çizimi durur. */
export const Kapak: React.FC<{ src?: string; children?: React.ReactNode }> = ({ src, children }) => {
  const [yok, setYok] = useState('');
  const var_ = Boolean(src) && yok !== src;
  return <span className={`vt-dk${var_ ? '' : children ? ' logolu' : ' vt-yok'}`}>{var_ ? <img {...RESIM} src={src} onError={() => setYok(src!)} /> : children}</span>;
};

/** Yazı kartı: bütün kapak, ad ve "etiket · tarih" */
export const YaziKarti: React.FC<{ x: AkisOge }> = ({ x }) => (
  <a className="vt-c akP" data-cz={cizim(x.et)} href={x.href} {...DIS}><Kapak src={kapak(x.r, 480)} /><b>{x.ad}</b><small>{satir(ilk(x.et || ''), gun(x.t || 0))}</small></a>
);
/** Forum konusu ya da değişmeyen forum sayfası */
export const KonuKarti: React.FC<{ x: AkisOge }> = ({ x }) => (
  <a className="vt-c" data-cz={x.cz || 'forum'} href={x.href} {...DIS}><Kapak /><b>{x.ad}</b><small>{satir(x.alt, gun(x.t || 0))}</small></a>
);

interface RafProps { id: string; baslik: string; bicim?: 'iri' | 'iki' | 'uc' | 'sira'; say?: string; tumu?: () => void; adet: number; children: React.ReactNode }
/** Raf: başlık (yalnız yazı, sayı ve "Tümü") + yana kayan kartlar; fareli ekranda sonda iki ok */
export const Raf: React.FC<RafProps> = ({ id, baslik, bicim, say, tumu, adet, children }) => {
  const yol = useRef<HTMLDivElement>(null), ok = useRef<HTMLSpanElement>(null), dolu = adet > 0;
  useEffect(() => {
    if (!dolu || !yol.current) return;
    const k = oklar(yol.current, baslik);
    if (k) ok.current?.append(k);
    return () => k?.remove();
  }, [dolu, baslik]);
  useEffect(() => { (yol.current as unknown as { pnBak?: () => void } | null)?.pnBak?.(); }, [adet]);
  if (!dolu) return null;
  return (
    <section id={id} className="vt-raf" data-b={bicim} data-az={adet < 7 ? '' : undefined} aria-label={baslik}>
      <div className="vt-rb"><h2>{baslik}</h2>{say && <span className="vt-n">{say}</span>}{tumu && <button type="button" className="vt-tm" aria-label={`Tümü: ${baslik}`} onClick={tumu}>Tümü</button>}<span ref={ok} className="svOkY" /></div>
      <div className="vt-rf" ref={yol} onFocus={odakla}>{children}</div>
    </section>
  );
};

/** Kanallar: "Tümü" ana sayfadır; kaydırınca üstte kalır. L: [anahtar, ad] */
export const Kanallar: React.FC<{ L: [string, string][]; bu: string; sec: (k: string) => void }> = ({ L, bu, sec }) => {
  const ic = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const o = ic.current, a = o?.querySelector<HTMLElement>('[aria-current]');
    if (o && a) o.scrollTo({ left: a.offsetLeft - (o.clientWidth - a.offsetWidth) / 2, behavior: 'instant' });
  }, [bu, L.length]);
  return <nav className="vt-kn" aria-label="Kanallar"><div ref={ic}>{L.map(([k, ad]) => <button key={k} type="button" data-kn={k} aria-current={k === bu ? 'page' : undefined} onClick={() => sec(k)}>{ad}</button>)}</div></nav>;
};

/* sahne sayfalar arasında korunur: Geri'yle dönen okur bıraktığı yazıyı bulur */
let SN: { e: HTMLElement; s: SahneIs } | null = null;
/** Sahne: altı blog yazısı; bütün kapak, iri ad, "Oku", küçük kapaklar ve yalnız "1 / 6". Kendiliğinden ilerlemez. */
export const Sahne: React.FC<{ yazi: AkisOge[]; bitti: boolean }> = ({ yazi, bitti }) => {
  const yer = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!SN) { const e = el('div', { class: 'vt-sn bekle', role: 'region', 'aria-roledescription': 'carousel', 'aria-label': 'Öne çıkanlar' }); SN = { e, s: sahne(e) }; }
    const { e, s } = SN;
    /* Geri'yle sayfanın aşağısına dönülürken henüz gelmemiş sahneye yer ayrılmaz: okurun baktığı satır kaymaz */
    if (!s.im && (kayit()?.y ?? 0) > 8) { e.classList.remove('bekle'); e.hidden = true; }
    yer.current!.append(e); s.yerles();
    return () => e.remove();
  }, []);
  useLayoutEffect(() => {
    const { e, s } = SN!;
    /* geç gelen liste, okur sahneye dokunduysa ya da aşağıdaysa gösterileni değiştirmez */
    if (yazi.length && (!s.im || (!s.elde && (document.getElementById('mainScrollContainer')?.scrollTop ?? 0) < 8))) s.koy(secme(yazi).map((y) => ({ ad: y.ad, href: y.href, et: y.et, oz: y.ozet, t: y.t, r: y.r })));
    if (s.im || bitti) { e.classList.remove('bekle'); e.hidden = !s.im; }
  }, [yazi, bitti]);
  return <div ref={yer} />;
};

export interface DosemeOge { ad: string; n: number; src?: string; is: () => void }
const Kutu: React.FC<{ x: DosemeOge; buyuk: boolean; st: number; sp: number }> = ({ x, buyuk, st, sp }) => {
  const [yok, setYok] = useState(false);
  return (
    <button type="button" className={`vt-e${x.src && !yok ? '' : ' vt-yok'}`} data-cz={cizimSec(x.ad)} data-vs={buyuk ? 'b' : sp > 4 ? 'g' : undefined} style={{ '--st': st, '--sp': sp } as React.CSSProperties} onClick={x.is} title={x.ad} aria-label={`${x.ad}: ${x.n} bağlantı`}>
      {x.src && !yok && <img {...RESIM} src={x.src} onError={() => setYok(true)} />}<b>{x.ad}</b><small>{x.n}</small>
    </button>
  );
};
/** İrili ufaklı döşeme (bloglarda etiketler, burada koleksiyonlar): telefonda ilki boydan boya, geniş ekranda biri büyük, biri geniş */
export const Doseme: React.FC<{ L: DosemeOge[] }> = ({ L }) => {
  const m = L.length, tek = m % 2 === 1, son = m >= 5 ? (m - 5) % 4 : m;
  return <div className="vt-rf">{L.map((x, i) => { const b = m >= 5 && !i, kalan = i >= m - son; return <Kutu key={x.ad + i} x={x} buyuk={b} st={tek && !i ? 4 : 2} sp={b ? 6 : kalan && son ? 12 / son : 3} />; })}</div>;
};

/** Sitelerimiz: iki blog geniş, ötekiler küçük kare */
export const Siteler: React.FC = () => (
  <section id="akSite" className="vt-raf" aria-label="Sitelerimiz">
    <div className="vt-rb"><h2>Sitelerimiz</h2></div>
    <div className="vt-ks">
      {SITELER.map((x) => x.burada
        ? <div key={x.ad} className="vt-q" data-cz={x.cz} aria-current="page"><b>{x.ad}</b></div>
        : <a key={x.ad} className="vt-q" data-cz={x.cz} data-g={x.alt ? '1' : undefined} href={x.href} {...DIS} aria-label={`${x.ad} (yeni sekmede açılır)`}><b>{x.ad}</b>{x.alt && <small>{x.alt}</small>}</a>)}
    </div>
  </section>
);

/** Bir bağlantının kart satırı: koleksiyonu (yoksa ilk etiketi) ve sitesi */
export const bagSatiri = (l: LinkItem, k: CollectionItem | undefined, alan: string) => satir(k?.name || l.tags[0], alan);
