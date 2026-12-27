import React, { useState, useEffect, useRef } from 'react';
import { CollectionItem } from '../types';
import { Cizim, Ok, useSerit } from './Kare';
import type { MediaItem, MedyaAyar } from '../utils/izle';

export interface BloggerSlide {
  id: string;
  title: string;
  subtitle?: string;
  note?: string;
  category: string;
  collectionName?: string;
  imageUrl: string;
  link?: string;
}

/** Blogger ana sayfa slaytı (sec_Carousel: Image01–Image10) — başlık, açıklama ve bağlantılar şablonla aynı */
export const BLOGGER_SLIDES: BloggerSlide[] = [
  {
    id: 'Image01',
    title: 'Sinema',
    subtitle: 'Video',
    note: '*Seçkin video kanalları ve oynatma listeleri',
    category: 'videolar',
    collectionName: 'Medya',
    imageUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/%C3%B6neri'
  },
  {
    id: 'Image02',
    title: 'NSONE',
    subtitle: 'Keşif',
    note: '*Ali Yıldız & Nsone Resmi Bilgi ve Dijital Arşiv Merkezi',
    category: 'öneri',
    collectionName: 'Genel',
    imageUrl: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/videolar'
  },
  {
    id: 'Image03',
    title: 'Oyun',
    subtitle: 'Eğlence',
    note: '*Oyun arşivleri ve kaynak bağlantıları',
    category: 'Oyun',
    collectionName: 'Oyun',
    imageUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/oyun'
  },
  {
    id: 'Image04',
    title: 'Sistem',
    subtitle: 'Terminal',
    note: '*Masaüstü ve sistem araçları deposu',
    category: 'Bilgisayar',
    collectionName: 'Araçlar',
    imageUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/bilgisayar'
  },
  {
    id: 'Image05',
    title: 'YapayZeka',
    subtitle: 'İnovasyon',
    note: '*Yapay zeka ve teknoloji yer imleri',
    category: 'Teknoloji',
    collectionName: 'AI',
    imageUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/teknoloji'
  },
  {
    id: 'Image06',
    title: 'Mobil',
    subtitle: 'Android',
    note: '*Mobil platform rehberleri',
    category: 'Telefon',
    collectionName: 'Web Uygulamaları',
    imageUrl: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/telefon'
  },
  {
    id: 'Image07',
    title: 'Kod',
    subtitle: 'Yazılım',
    note: '*Küratörlü kod ve programlama kaynakları',
    category: 'Programlama',
    collectionName: 'Programlama',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/programlama'
  },
  {
    id: 'Image08',
    title: 'Medya',
    subtitle: 'Televizyon',
    note: '*Televizyon ve ev eğlence teknolojileri',
    category: 'Televizyon',
    collectionName: 'Medya',
    imageUrl: 'https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/televizyon'
  },
  {
    id: 'Image09',
    title: 'Tasarım',
    subtitle: 'Sanat',
    note: '*Dijital sanat ve estetik portfolyolar',
    category: 'Sanat',
    collectionName: 'Genel',
    imageUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/sanat'
  },
  {
    id: 'Image10',
    title: 'Finans',
    subtitle: 'Ekonomi',
    note: '*Finans ve e-ticaret araçları',
    category: 'Ticaret',
    collectionName: 'Alışveriş',
    imageUrl: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&w=1920&q=85',
    link: 'https://negronshow.blogspot.com/search/label/ticaret'
  }
];

/** Koleksiyonun döşemedeki resmi: aynı adlı slaytınki, 16:9 */
export const koleksiyonResmi = (ad: string) => BLOGGER_SLIDES.find((s) => s.collectionName?.toLowerCase() === ad.toLowerCase())?.imageUrl.replace('w=1920', 'w=640&h=360');

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1920&q=85';



/* resim gelmezse arkada görünen çizimler, slayt sırasıyla */
const CIZ = ['resim', 'yildiz', 'kol', 'cip', 'kulaklik', 'kitap', 'roket', 'hedef', 'kristal', 'kupa'];

const Bag = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13.5a4.2 4.2 0 0 0 6.2.3l2.8-2.8a4.2 4.2 0 0 0-6-6l-1.3 1.3M14 10.5a4.2 4.2 0 0 0-6.2-.3L5 13a4.2 4.2 0 0 0 6 6l1.3-1.3" /></svg>;
const Buyut = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14.5 4H20v5.5M20 4l-6.5 6.5M9.5 20H4v-5.5M4 20l6.5-6.5" /></svg>;

interface BloggerHeroSliderProps {
  collections?: CollectionItem[];
  onSelectCollection?: (id: number) => void;
  onFilterTag?: (tag: string) => void;
  onOpenMedia?: (items: MediaItem[], initialIndex?: number, opts?: MedyaAyar) => void;
}

/** Eski Plus UI slaydı gibi: resim kutuyu doldurur; adı ve alt yazısı altta resmin üstünde, solunda bağlantı simgesi.
    Parmağı izler, sıradaki resim kenardan görünür; "1 / 10" ve büyütme düğmesi resmin altındadır. */
export const BloggerHeroSlider: React.FC<BloggerHeroSliderProps> = ({
  collections = [],
  onSelectCollection,
  onFilterTag,
  onOpenMedia
}) => {
  const n = BLOGGER_SLIDES.length;
  const { yol, no } = useSerit(n);
  const [dur, setDur] = useState(false);
  // Tam ekran medya açıkken arkadaki kare durur (kayan pencerede devam eder)
  const [modalOpen, setModalOpen] = useState(false);
  useEffect(() => {
    const on = (e: Event) => { const d = (e as CustomEvent<{ open: boolean; floating: boolean }>).detail; setModalOpen(!!d && d.open && !d.floating); };
    window.addEventListener('saved-modal', on);
    return () => window.removeEventListener('saved-modal', on);
  }, []);

  const az = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // Art arda basınca sayım, henüz bitmemiş kaydırmanın gideceği kareden sürer; elle kaydırınca görünen kareye döner
  const hedef = useRef<number | null>(null);
  const hedefZ = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hedefZ.current), []);
  const git = (i: number) => {
    const h = ((i % n) + n) % n;
    const o = yol.current, k = o?.children[h] as HTMLElement | undefined;
    if (!o || !k) return;
    const uzak = Math.abs(h - (hedef.current ?? no)) > 1;
    hedef.current = h;
    window.clearTimeout(hedefZ.current);
    hedefZ.current = window.setTimeout(() => { hedef.current = null; }, 700);
    o.scrollTo({ left: k.offsetLeft, behavior: az() || uzak ? 'instant' : 'smooth' });
  };
  const adim = (d: number) => git((hedef.current ?? no) + d);

  // Kendiliğinden geçiş: dokununca, üzerine gelince, sekme gizliyken ve kare ekranda değilken durur
  const noRef = useRef(0);
  noRef.current = no;
  const gitRef = useRef(git);
  gitRef.current = git;
  useEffect(() => {
    if (dur || modalOpen || az()) return;
    const z = window.setInterval(() => {
      const r = yol.current?.getBoundingClientRect();
      if (document.hidden || !r || r.bottom < 60 || r.top > window.innerHeight) return;
      gitRef.current((noRef.current + 1) % n);
    }, 6000);
    return () => window.clearInterval(z);
  }, [dur, modalOpen, n, yol, no]);
  const devam = useRef<number | undefined>(undefined);
  const beklet = () => { window.clearTimeout(devam.current); setDur(true); };
  const birak = () => { window.clearTimeout(devam.current); devam.current = window.setTimeout(() => setDur(false), 4000); };
  useEffect(() => () => window.clearTimeout(devam.current), []);

  // Ok tuşuyla kare değişince odak yeni kareye geçer
  const bolge = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const a = document.activeElement as HTMLElement | null;
    if (a?.closest('.svSldK') && bolge.current?.contains(a)) yol.current?.children[no]?.querySelector<HTMLElement>('.svSldR')?.focus({ preventScroll: true });
  }, [no, yol]);

  const goster = (i: number) => onOpenMedia?.(BLOGGER_SLIDES.map((s) => ({ type: 'image' as const, url: s.imageUrl, title: s.title })), i, {
    kaynak: (k) => (k === noRef.current ? yol.current?.children[k]?.querySelector('img') ?? null : null),
    degisince: (k) => { const o = yol.current, e = o?.children[k] as HTMLElement | undefined; if (o && e) o.scrollTo({ left: e.offsetLeft, behavior: 'instant' }); }
  });

  const kategori = (slide: BloggerSlide) => {
    const c = slide.collectionName && collections.find((x) => x.name.toLowerCase() === slide.collectionName?.toLowerCase());
    if (c && c.id && onSelectCollection) onSelectCollection(c.id);
    else onFilterTag?.(slide.category);
  };

  const tus = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); adim(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); adim(1); }
    else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); goster(no); }
  };

  return (
    <div className="sldW svSld" role="region" aria-roledescription="carousel" aria-label="Koleksiyon resimleri" data-arrows="own" ref={bolge} onKeyDown={tus}
      onMouseEnter={beklet} onMouseLeave={() => setDur(false)} onTouchStart={() => { hedef.current = null; beklet(); }} onTouchEnd={birak} onTouchCancel={birak} onFocusCapture={beklet} onBlurCapture={birak}>
      <div className="svSldY" ref={yol}>
        {BLOGGER_SLIDES.map((s, i) => (
          <figure key={s.id} className="svSldK" aria-hidden={i !== no}>
            <Cizim ad={CIZ[i % CIZ.length]} />
            <img src={s.imageUrl} alt="" loading={i < 2 ? 'eager' : 'lazy'} draggable={false} referrerPolicy="no-referrer"
              onError={(e) => {
                const t = e.currentTarget;
                // 1) yedek görsel, 2) o da yüklenmezse resim gizlenir, arkadaki çizim görünür
                if (t.dataset.fb !== '1' && t.src !== FALLBACK_IMAGE) { t.dataset.fb = '1'; t.src = FALLBACK_IMAGE; }
                else t.style.visibility = 'hidden';
              }} />
            <figcaption><i aria-hidden="true"><Bag /></i><span><b>{s.title}</b>{s.subtitle && <small>{s.subtitle}</small>}</span></figcaption>
            {/* slaydın her yeri bağlantıdır */}
            <button type="button" className="svSldR" tabIndex={i === no ? 0 : -1} title={s.collectionName || s.category} aria-label={`${s.title}: ${s.collectionName || s.category} bağlantılarını aç`} onClick={() => kategori(s)} />
          </figure>
        ))}
      </div>
      <div className="svSldO">
        <span className="svSldN" aria-hidden="true">{no + 1} / {n}</span>
        <button type="button" className="ok" title="Önceki" aria-label="Önceki resim" onClick={() => adim(-1)}><Ok yon={-1} /></button>
        <button type="button" className="ok" title="Sonraki" aria-label="Sonraki resim" onClick={() => adim(1)}><Ok yon={1} /></button>
        <button type="button" className="svSldB" title="Resmi büyüt" aria-label={`${BLOGGER_SLIDES[no]?.title ?? ''}: resmi büyüt`} onClick={() => goster(no)}><Buyut /></button>
      </div>
    </div>
  );
};
