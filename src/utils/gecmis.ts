import { katmanVar, ustuKapat } from './katman';

/* Tarayıcının Geri tuşu: her sayfa bir kayıttır, kaydırma yeri de kayıtta durur.
   Kimlikler adrese yazılmaz (her cihazda farklıdır), yalnız bu sekmenin geçmişinde tutulur.
   Pencere açıkken Geri yalnız pencereyi kapatır. */

export interface Durum { view: string; kol?: number | null; etiket?: string | null; post?: number | null }
export interface Kayit extends Durum { sv: 1; n: number; y?: number; cift?: boolean }

export const kayit = (): Kayit | null => { try { return window.history.state?.sv === 1 ? window.history.state : null; } catch { return null; } };
export const ayni = (a: Durum, b: Durum) => a.view === b.view && (a.kol ?? null) === (b.kol ?? null) && (a.etiket ?? null) === (b.etiket ?? null) && (a.post ?? null) === (b.post ?? null);

let suan: Kayit | null = kayit();
let sonY = suan?.y ?? 0;
let zaman = 0;
let atla = false;

const yaz = (tur: 'pushState' | 'replaceState', k: Kayit, url?: string) => {
  // file:// gibi yerlerde adres değiştirilemez; site yine çalışır
  try { window.history[tur](k, '', url); } catch { try { window.history[tur](k, ''); } catch { /* geçmiş yazılamıyor */ } }
  suan = kayit() ?? k;
};
const yeriYaz = () => {
  window.clearTimeout(zaman);
  const k = kayit();
  if (k && k.y !== sonY) yaz('replaceState', { ...k, y: sonY });
};

/** Bu kaydın yerine yazar (ilk açılış, takma adlar, bulunamayan bağlantı) */
export const yerine = (d: Durum, url: string) => yaz('replaceState', { sv: 1, n: kayit()?.n ?? (suan ? suan.n + 1 : 0), ...d }, url);
/** Yeni kayıt açar; d verilmezse aynı sayfanın yeni adresidir (sayfalama) */
export const ilerle = (d: Durum | null, url: string) => {
  yeriYaz();
  const { view, kol, etiket, post } = d ?? suan ?? { view: 'dashboard' };
  yaz('pushState', { sv: 1, n: (suan?.n ?? 0) + 1, view, kol, etiket, post }, url);
};
/** İlk sayfada pencere açılınca Geri tuşu siteden çıkmasın diye bir kez aynı sayfanın ikinci kaydı açılır */
export const pencereAcildi = () => {
  const k = kayit();
  if (!k || k.n !== 0 || (navigator as any).userActivation?.isActive === false) return;
  yeriYaz();
  yaz('pushState', { ...(kayit() ?? k), n: 1, cift: true });
};
/** Geri tuşu bir pencereyi kapattı, sayfa yerine dönüyor: adres o arada okunmaz */
export const donuyor = () => atla || katmanVar();

export function gecmisiDinle(uygula: (k: Kayit | null) => void): () => void {
  const kay = (e: Event) => {
    const t = e.target as HTMLElement;
    if (t?.id !== 'mainScrollContainer') return;
    sonY = Math.round(t.scrollTop);
    window.clearTimeout(zaman);
    zaman = window.setTimeout(yeriYaz, 300);
  };
  const pop = () => {
    window.clearTimeout(zaman);
    const yeni = kayit(), eski = suan;
    if (atla) { atla = false; if (yeni) suan = yeni; return; }
    if (yeni && eski && yeni.n !== eski.n && katmanVar()) {
      atla = true;
      window.setTimeout(() => { atla = false; }, 700);
      if (yeni.n < eski.n) window.history.forward(); else window.history.back();
      ustuKapat();
      return;
    }
    if (yeni) suan = yeni;
    sonY = yeni?.y ?? 0;
    uygula(yeni);
    // Pencere için açılmış ikinci kayıttan ilk kayda dönüldü: kişi çıkmak istiyor
    if (yeni && eski?.cift && yeni.n === 0) window.history.back();
  };
  const capa = () => { if (!kayit()) pop(); };
  document.addEventListener('scroll', kay, { capture: true, passive: true });
  window.addEventListener('popstate', pop);
  window.addEventListener('hashchange', capa);
  return () => {
    document.removeEventListener('scroll', kay, { capture: true });
    window.removeEventListener('popstate', pop);
    window.removeEventListener('hashchange', capa);
  };
}
