import { useCallback, useRef } from 'react';

/* Alttan açılan pencereler (Blogger şablonları, Saved ve Class ile aynı davranış), hem PC hem telefon:
   - parmak pencerenin herhangi bir yerinde yukarı gidince pencere tam ekran olur (`tam`), içerik yine kayar;
   - tam ekrandayken başlıktan ya da en üstteki içerikten aşağı çekince eski boyuna döner, bir daha çekince kapanır;
   - fareyle tutamaç ya da başlık sürüklenir; tutamaca basmak (Enter, boşluk) tam ekranı açıp kapatır.
   Esc ve Geri doğrudan kapatır (utils/katman.ts). */
const MQ = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 896px)') : null;
export const isPhone = () => !!MQ?.matches;
const sakin = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

type SheetEl = HTMLElement & { __sheet?: boolean };

const ESIK = 28; // tam ekrana geçmek ya da tam ekrandan dönmek için gereken parmak yolu (px)
const EGRI = 'cubic-bezier(.2,.8,.2,1)';
const TUT = '.cGrip, .popH, .advBottomBar, [data-drag]';
const tutMu = (t: Element) => !!t.closest(TUT) && !t.closest('button:not(.cGrip), a, input');

/** Dokunulan yerden pencereye kadar aşağı yukarı kayabilen her kutu en üstte mi */
const enUstte = (t: Element, m: HTMLElement) => {
  for (let e: Element | null = t; e; e = e.parentElement) {
    if (e.scrollTop > 0 && (e instanceof HTMLTextAreaElement || /auto|scroll/.test(getComputedStyle(e).overflowY))) return false;
    if (e === m) break;
  }
  return true;
};

/* Telefon klavyesi pencerenin altını örtmesin: Android'de klavye sayfayı küçültmez, yalnız görünen alanı küçültür */
let dinliyor = false;
const klavye = () => {
  const v = window.visualViewport;
  if (!v) return;
  const k = v.scale > 1.05 ? 0 : Math.max(0, Math.round(window.innerHeight - v.height - v.offsetTop));
  document.querySelectorAll<HTMLElement>('.cSheet').forEach((m) => {
    m.classList.toggle('klv', k > 80);
    if (k > 80) m.style.setProperty('--kl', `${k}px`); else m.style.removeProperty('--kl');
    // klavye açılıp kapanınca yazılan alan görünür kalır
    const a = document.activeElement;
    if (k > 80 && a && m.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) requestAnimationFrame(() => a.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
  });
};

function bind(m: SheetEl, close: () => void) {
  if (m.__sheet) return;
  m.__sheet = true;
  if (!dinliyor && window.visualViewport) {
    dinliyor = true;
    window.visualViewport.addEventListener('resize', klavye);
    window.visualViewport.addEventListener('scroll', klavye);
  }
  klavye();

  let gone = 0, sure = 0, kaydi = 0, yazildi = false;
  const tam = () => m.classList.contains('tam');
  const boy = (h: number | null, w: number | null = null) => {
    if (h === null) for (const o of ['height', 'max-height', 'width', 'max-width']) m.style.removeProperty(o);
    else {
      m.style.setProperty('height', `${h}px`, 'important');
      m.style.setProperty('max-height', 'none', 'important');
      if (w !== null) { m.style.setProperty('width', `${w}px`, 'important'); m.style.setProperty('max-width', 'none', 'important'); }
    }
  };
  const birak = () => { window.clearTimeout(sure); boy(null); m.style.transition = ''; };
  /** Pencereyi tam ekran yapar ya da eski boyuna döndürür; boy bulunduğu yerden yumuşakça değişir */
  const boyla = (ac: boolean) => {
    const h0 = m.offsetHeight, w0 = m.offsetWidth;
    birak();
    m.style.transition = 'none';
    m.style.transform = '';
    m.classList.toggle('tam', ac);
    const g = m.querySelector('.cGrip');
    g?.setAttribute('aria-label', ac ? 'Küçült' : 'Tam ekran yap');
    g?.setAttribute('aria-expanded', String(ac));
    const h1 = m.offsetHeight, w1 = m.offsetWidth;
    if (sakin() || (h0 === h1 && w0 === w1)) { m.style.transition = ''; return; }
    boy(h0, w0);
    void m.offsetHeight;
    m.style.transition = `height .28s ${EGRI}, width .28s ${EGRI}`;
    boy(h1, w1);
    sure = window.setTimeout(birak, 300);
  };

  /** Tek bir çekme: parmak ya da fare ne kadar gittiyse pencere o kadar gider */
  const cekme = () => {
    const t0 = performance.now(), buyuk = tam();
    let h = 0, kucuk = 0, bitti = false, basladi = false;
    const basla = () => {
      basladi = true;
      birak();
      m.style.transition = 'none'; m.style.animation = 'none';
      h = m.offsetHeight || 1;
      if (buyuk) { m.classList.remove('tam'); kucuk = m.offsetHeight; m.classList.add('tam'); }
    };
    return {
      git(dy: number) {
        if (bitti) return;
        if (!basladi) basla();
        if (!buyuk && dy <= -ESIK) { bitti = true; boyla(true); return; }
        if (buyuk) boy(Math.max(kucuk, h - Math.max(0, dy)));
        else { boy(dy < 0 ? h - dy : null); m.style.transform = dy > 0 ? `translate3d(0,${dy}px,0)` : ''; }
      },
      son(dy: number, iptal: boolean, hizliEn: number) {
        if (!basladi) return;
        gone = Date.now();
        if (bitti) return;
        if (buyuk) { boyla(iptal || dy < ESIK); return; }
        if (dy < 0) { boyla(false); return; }
        const fast = dy / Math.max(1, performance.now() - t0) > 0.5 && dy > hizliEn;
        const kapa = !iptal && (dy > Math.min(140, h * 0.25) || fast);
        if (sakin()) { m.style.transform = ''; m.style.transition = ''; if (kapa) close(); return; }
        m.style.transition = `transform .22s ${EGRI}`;
        m.style.transform = kapa ? 'translate3d(0,105%,0)' : '';
        if (kapa) window.setTimeout(close, 180);
      }
    };
  };

  /* Tutamaç ve başlık: parmak, kalem, fare */
  m.addEventListener('pointerdown', (e) => {
    const t = e.target as Element | null;
    if (e.button > 0 || !e.isPrimary || !t) return;
    if (!tutMu(t) && !(t === m && e.pointerType === 'mouse')) return;
    const id = e.pointerId, y0 = e.clientY, c = cekme();
    let moved = false;
    const mv = (v: PointerEvent) => {
      if (v.pointerId !== id) return;
      const dy = v.clientY - y0;
      if (!moved && Math.abs(dy) > 4) { moved = true; try { m.setPointerCapture(id); } catch { /* yoksay */ } }
      if (moved) { c.git(dy); if (v.cancelable) v.preventDefault(); }
    };
    const up = (v: PointerEvent) => {
      if (v.pointerId !== id) return;
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (moved) c.son(v.clientY - y0, v.type !== 'pointerup', 30);
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });

  /* İçerik: yukarı giden parmak tam ekran yapar ve kaydırmayı durdurmaz; en üstteyken aşağı çekmek pencereyi indirir */
  let d: { t: Element; x: number; y: number; z: number; yon: '' | 'yukari' | 'asagi'; c: ReturnType<typeof cekme> } | null = null;
  const sonra = (x: number, y: number) => {
    if (!d) return;
    const dx = x - d.x, dy = y - d.y;
    if (!d.yon) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      const uzun = performance.now() - d.z > 500; // basılı tutup yazı seçmek çekme sayılmaz
      if (uzun || Math.abs(dx) > Math.abs(dy)) { d = null; return; }
      // Yazı yazılmış pencere, içerikten çekince yanlışlıkla kapanmasın (tutamaç ve başlık yine kapatır)
      if (dy > 0 && ((yazildi && !tam()) || Date.now() - kaydi < 250 || !enUstte(d.t, m))) { d = null; return; }
      d.yon = dy > 0 ? 'asagi' : 'yukari';
    }
    if (d.yon === 'yukari' && !tam() && dy <= -ESIK) { boyla(true); d = null; }
  };
  m.addEventListener('touchstart', (e) => {
    const t = e.target as Element, p = e.touches[0];
    if (d?.yon === 'asagi') d.c.son(0, true, 0);
    d = e.touches.length > 1 || tutMu(t) || t.closest('input[type=range]') ? null : { t, x: p.clientX, y: p.clientY, z: performance.now(), yon: '', c: cekme() };
  }, { passive: true });
  m.addEventListener('touchmove', (e) => {
    const p = e.touches[0];
    sonra(p.clientX, p.clientY);
    if (d?.yon !== 'asagi') return;
    if (e.cancelable) e.preventDefault();
    d.c.git(Math.max(0, p.clientY - d.y));
  }, { passive: false });
  const bit = (e: TouchEvent) => {
    const p = e.changedTouches[0];
    if (e.type === 'touchend') sonra(p.clientX, p.clientY);
    if (d?.yon === 'asagi') { const dy = Math.max(0, p.clientY - d.y); d.c.git(dy); d.c.son(dy, e.type !== 'touchend', 60); }
    d = null;
  };
  m.addEventListener('touchend', bit);
  m.addEventListener('touchcancel', bit);
  m.addEventListener('scroll', () => { kaydi = Date.now(); }, { capture: true, passive: true });
  m.addEventListener('input', () => { if (!m.classList.contains('advSheet')) yazildi = true; });

  /* sürüklemenin sonundaki tıklama bir seçeneği çalıştırmasın; tutamaca basmak tam ekranı açıp kapatır */
  m.addEventListener('click', (e) => {
    if (Date.now() - gone < 350) { e.preventDefault(); e.stopPropagation(); return; }
    if ((e.target as Element).closest('.cGrip')) boyla(!tam());
  }, true);
}

/** Alttan açılan pencerenin kök öğesine verilir: çekerek kapatmayı ve tam ekranı bağlar. */
export function useSheet<T extends HTMLElement>(close: () => void) {
  const fn = useRef(close);
  fn.current = close;
  return useCallback((el: T | null) => { if (el) bind(el, () => fn.current()); }, []);
}

/** Pencerenin üstündeki tutamaç: çekilir, basınca tam ekran yapar (hem PC hem telefonda görünür). */
export const SheetGrip = () => (
  <button type="button" className="cGrip" aria-label="Tam ekran yap" aria-expanded={false}><span /></button>
);
