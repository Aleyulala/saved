/* Tam ekran görüntüleyici bütün Plus UI sitelerinde ortaktır: izle-1.js ve izle-1.css, Class deposundaki docs/panel'den
   olduğu gibi kopyalanır, burada değiştirilmez. Bu dosya Saved'in ögelerini onun ögelerine çevirir. */
import { useEffect, useState } from 'react';
import './izle-1.js';
import { useKatman } from './katman';

export interface MediaItem {
  type: 'image' | 'youtube' | 'shorts' | 'video';
  url: string;
  title?: string;
  author?: string;
  thumbnail?: string;
}
export interface MedyaAyar {
  /** doğrudan küçük pencerede açılır */
  floating?: boolean;
  /** i. ögenin sayfadaki resmi: görüntüleyici oradan büyür, kapanınca oraya döner */
  kaynak?: (i: number) => Element | null;
  /** görüntüleyicide başka ögeye geçilince */
  degisince?: (i: number) => void;
}

interface Oge { tur: string; url?: string; yt?: string; kucuk?: string; ad?: string; yazar?: string; dik?: boolean }
interface Durum { acik: boolean; kayan: boolean; i: number; oge?: Oge; oynuyor: boolean }
interface PlusIzle { ac(l: Oge[], i: number, a?: object): void; kapat(): void; acik(): boolean; kayan(): boolean; git(i: number): void }
const izle = () => (window as unknown as { plusIzle: PlusIzle }).plusIzle;

const CERCEVE = /^https:\/\/(www\.(blogger|tiktok|instagram|facebook)\.com|player\.vimeo\.com|drive\.google\.com)\//i;
/** YouTube adresinden video numarası */
export const ytNo = (u: string) => /(?:youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/|watch\?(?:[^#]*&)?v=)|youtu\.be\/)([\w-]{11})(?![\w-])/i.exec(u)?.[1] || '';

const cevir = (m: MediaItem): Oge => {
  const o = { ad: m.title, yazar: m.author, kucuk: m.thumbnail }, yt = m.type === 'image' ? '' : ytNo(m.url);
  if (yt) return { ...o, tur: 'youtube', yt, kucuk: m.thumbnail || `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, dik: m.type === 'shorts' };
  return { ...o, tur: m.type === 'image' ? 'resim' : CERCEVE.test(m.url) ? 'cerceve' : 'video', url: m.url, dik: m.type === 'shorts' };
};

let adresler: string[] = [];
let sira = 0;
/** Basışın içinde, beklemeden çağrılır: video ancak öyle gerçek tam ekranda başlayabilir */
export function medyaAc(items: MediaItem[], i = 0, a: MedyaAyar = {}) {
  if (!items.length) return;
  adresler = items.map((x) => x.url);
  izle().ac(items.map(cevir), i, { kayan: !!a.floating, kaynak: a.kaynak, degisince: a.degisince });
}

/** Görüntüleyici ekranı kaplıyor mu (küçük pencere sayfanın parçasıdır, sayılmaz) */
export const medyaTam = () => izle().acik() && !izle().kayan();
/** Oyun kolu: basış görüntüleyicinin kendi tuşlarına çevrilir */
export function medyaKol(ne: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Escape' | 'Enter' | 'onceki' | 'sonraki') {
  if (ne === 'onceki' || ne === 'sonraki') { izle().git(sira + (ne === 'sonraki' ? 1 : -1)); return; }
  const h = (document.activeElement || document.body) as HTMLElement;
  if (ne === 'Enter' && h.matches('button,a')) { h.click(); return; }
  h.dispatchEvent(new KeyboardEvent('keydown', { key: ne, bubbles: true, cancelable: true }));
}

/** Görüntüleyici öbür pencerelerle aynı sıradadır: Geri tuşu önce onu kapatır.
    'saved-now' oynayan ögenin kartına "Oynatılıyor" yazdırır, 'saved-modal' ana sayfadaki kaydırıcıyı durdurur. */
export const MedyaKatmani: React.FC = () => {
  const [tam, setTam] = useState(false);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<Durum>).detail;
      sira = d.i;
      const oynayan = d.acik && d.oge && d.oge.tur !== 'resim' && (d.oynuyor || d.oge.tur !== 'video') ? adresler[d.i] : null;
      window.dispatchEvent(new CustomEvent('saved-now', { detail: oynayan }));
      window.dispatchEvent(new CustomEvent('saved-modal', { detail: { open: d.acik, floating: d.kayan } }));
      setTam(d.acik && !d.kayan);
    };
    document.addEventListener('plus-izle', on);
    return () => document.removeEventListener('plus-izle', on);
  }, []);
  useKatman(tam, () => document.querySelector<HTMLElement>('.iz-ic'), () => izle().kapat());
  return null;
};
