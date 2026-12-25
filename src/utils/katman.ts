import { useEffect, useRef } from 'react';
import { pencereAcildi } from './gecmis';

/* Açık pencerelerin tek sırası (sonuncusu en üstte): Esc yalnız en üsttekini kapatır, Tab ve ok tuşları onun içinde kalır,
   kapanınca odak pencereyi açan düğmeye döner. */

interface Katman { el: () => HTMLElement | null; kapat: () => void; acan: Element | null }
const yigin: Katman[] = [];

export const katmanVar = () => yigin.length > 0;
export const ustKatman = () => yigin[yigin.length - 1]?.el() ?? null;
export const ustuKapat = () => yigin[yigin.length - 1]?.kapat();

const ODAK = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),iframe,[tabindex]:not([tabindex="-1"])';
export const odaklar = (kok: ParentNode): HTMLElement[] =>
  Array.from(kok.querySelectorAll<HTMLElement>(ODAK)).filter((e) => e.tabIndex >= 0 && e.getClientRects().length > 0 && !e.closest('[hidden],[aria-hidden="true"],[inert]'));

const tus = (e: KeyboardEvent) => {
  const k = yigin[yigin.length - 1];
  if (!k || e.isComposing) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); k.kapat(); return; }
  if (e.key !== 'Tab') return;
  const kok = k.el();
  const L = kok ? odaklar(kok) : [];
  if (!L.length) return;
  const i = L.indexOf(document.activeElement as HTMLElement);
  const ic = i >= 0 || document.activeElement === kok;
  if (e.shiftKey ? i <= 0 : !ic || i === L.length - 1) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); }
};

/* Pencerenin içindeki çerçeveden (iletişim formu) Tab ile çıkınca odak arkadaki sayfaya düşmesin */
const kacti = (e: FocusEvent) => {
  const kok = ustKatman();
  if (kok && e.target instanceof HTMLElement && !kok.contains(e.target) && kok.querySelector('iframe')) odaklar(kok)[0]?.focus();
};

/** acik: pencere açık mı · el: pencerenin kendisi · ilk: açılınca odağı alacak öğe (yoksa pencerenin kendisi) */
export function useKatman(acik: boolean, el: () => HTMLElement | null, kapat: () => void, ilk?: string) {
  const son = useRef({ el, kapat });
  son.current = { el, kapat };
  // Açan düğme, pencere odağı almadan önce (ilk çizimde) not edilir; o da kapanan bir penceredeyse onu açan düğme de
  const acan = useRef<(Element | null)[] | null>(null);
  if (!acik) acan.current = null;
  else if (!acan.current) {
    const a = document.activeElement;
    acan.current = [a, yigin.find((k) => k.el()?.contains(a))?.acan ?? null];
  }
  useEffect(() => {
    if (!acik) return;
    const donus = acan.current || [];
    const k: Katman = { el: () => son.current.el(), kapat: () => son.current.kapat(), acan: donus[1] ?? donus[0] ?? null };
    if (!yigin.length) { window.addEventListener('keydown', tus, true); document.addEventListener('focusin', kacti); }
    yigin.push(k);
    pencereAcildi();
    const kok = k.el();
    if (kok && !kok.contains(document.activeElement)) {
      const h = ilk ? kok.querySelector<HTMLElement>(ilk) : null;
      if (!h) { kok.tabIndex = -1; kok.style.outline = 'none'; }
      (h ?? kok).focus({ preventScroll: true });
    }
    return () => {
      yigin.splice(yigin.indexOf(k), 1);
      if (!yigin.length) { window.removeEventListener('keydown', tus, true); document.removeEventListener('focusin', kacti); }
      const a = document.activeElement;
      if (a && a !== document.body && a.isConnected) return;
      const d = donus.find((x) => x instanceof HTMLElement && x.isConnected && x !== document.body && x.getClientRects().length > 0) as HTMLElement | undefined;
      d?.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acik]);
}
