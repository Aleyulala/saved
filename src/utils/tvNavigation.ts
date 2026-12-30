// Google Dot & TV Navigation / Gamepad Engine
// Extracted from Plus UI 3.0.0 (theme-1915278968279215939.xml lines 55-100, 17685-17720, 18540-18925)

import './gez-1.js'; // window.plusGez: nereye gidileceğine bütün Plus UI sitelerinin ortak dosyası karar verir (iki blog, Class, Saved)
import { katmanVar, ustKatman, ustuKapat } from './katman';
import { medyaKol, medyaTam } from './izle';

declare global {
  interface Window { plusGez: { git: (yon: string, o?: { kok?: Element | null; atla?: string; kim?: Element | null }) => Element | 'kaydi' | null; klavyede: () => boolean } }
}

interface TVNavState {
  pointer: boolean;
  current: HTMLElement | null;
  running: boolean;
  dotX: number;
  dotY: number;
  dotVisible: boolean;
  held: Record<string, boolean>;
  lastKey: string;
  lastKeyAt: number;
}

const state: TVNavState = {
  pointer: true,
  current: null,
  running: false,
  dotX: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
  dotY: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  dotVisible: false,
  held: {},
  lastKey: '',
  lastKeyAt: 0,
};

let virtualCursorEl: HTMLDivElement | null = null;

function ensureVirtualCursor(): HTMLDivElement {
  if (!virtualCursorEl) {
    virtualCursorEl = document.getElementById('tv-virtual-cursor') as HTMLDivElement;
    if (!virtualCursorEl) {
      virtualCursorEl = document.createElement('div');
      virtualCursorEl.id = 'tv-virtual-cursor';
      document.body.appendChild(virtualCursorEl);
    }
  }
  return virtualCursorEl;
}

/* Yazı alanları ok tuşlarını kendisi kullanır; onay kutusu ve düğmeler alan sayılmaz */
type Alan = 'tek' | 'cok' | 'secim' | 'aralik' | 'sayi' | 'ozel' | null;
function alan(el: Element | null): Alan {
  if (!el) return null;
  const ad = el.tagName;
  if (ad === 'TEXTAREA') return 'cok';
  if (ad === 'SELECT') return 'secim';
  if (ad === 'INPUT') {
    const t = (el as HTMLInputElement).type;
    if (/^(text|search|url|email|tel|password)$/.test(t)) return 'tek';
    if (/^(checkbox|radio|button|submit|reset|file|image|color)$/.test(t)) return null;
    return t === 'range' ? 'aralik' : t === 'number' ? 'sayi' : 'ozel';
  }
  return (el as HTMLElement).isContentEditable ? 'ozel' : null;
}
const isEditable = (el: Element | null) => alan(el) !== null;

type Yon = 'up' | 'down' | 'left' | 'right';

/** Ok tuşu alandan çıkabilir mi: tek satırda yukarı/aşağı her zaman, sağ/sol yalnız yazının ucunda */
function alandanCikar(el: HTMLInputElement | HTMLTextAreaElement, tur: Alan, yon: Yon): boolean {
  const dik = yon === 'up' || yon === 'down';
  if (tur === 'aralik') return dik;
  if (tur === 'secim' || tur === 'sayi') return !dik;
  if (tur !== 'tek' && tur !== 'cok') return false;
  // Arama penceresinde yukarı/aşağı sonuçlar arasında gezer
  if (tur === 'tek' && dik) return !el.closest('#advSearchModal');
  const b = el.selectionStart, s = el.selectionEnd;
  if (b == null) return !el.value;
  if (b !== s) return false;
  return yon === 'left' || yon === 'up' ? b === 0 : b === el.value.length;
}

const YON: Record<Yon, string> = { up: 'yukari', down: 'asagi', left: 'sol', right: 'sag' };

/** Seçimi taşır; pencere açıkken yalnız en üstteki pencerenin içinde gezilir. Seçilen öğe açık renk çerçeve alır (pano.css). */
function spatialMove(dir: Yon) {
  state.pointer = false;
  const s = window.plusGez.git(YON[dir], { kok: ustKatman() ?? document.body });
  if (s instanceof HTMLElement) state.current = s;
}

const KUMANDA = /TV|Tizen|Web0S|AFT|BRAVIA|CrKey/i.test(typeof navigator === 'undefined' ? '' : navigator.userAgent);

function scrollApp(offset: number, smooth: boolean = false) {
  const container = document.getElementById('mainScrollContainer');
  if (container && container.scrollHeight > container.clientHeight) {
    container.scrollBy({ top: offset, behavior: smooth ? 'smooth' : 'auto' });
  } else {
    window.scrollBy({ top: offset, behavior: smooth ? 'smooth' : 'auto' });
  }
}

// Gamepad Virtual Cursor updates
function updateVirtualCursor(dx: number, dy: number) {
  const cursor = ensureVirtualCursor();
  if (!state.dotVisible) {
    state.dotVisible = true;
    cursor.classList.add('active');
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  state.dotX = Math.max(10, Math.min(vw - 10, state.dotX + dx));
  state.dotY = Math.max(10, Math.min(vh - 10, state.dotY + dy));

  cursor.style.left = `${state.dotX}px`;
  cursor.style.top = `${state.dotY}px`;

  // Edge scroll
  const edgeMargin = 40;
  const scrollSpeed = 14;
  if (state.dotY < edgeMargin) {
    scrollApp(-scrollSpeed);
  } else if (state.dotY > vh - edgeMargin) {
    scrollApp(scrollSpeed);
  }

  // Hover detection
  const target = document.elementFromPoint(state.dotX, state.dotY);
  if (target) {
    const clickable = target.closest('a, button, input, textarea, select, [role="button"], [tabindex]:not([tabindex="-1"])');
    if (clickable) {
      cursor.classList.add('hovering-link');
    } else {
      cursor.classList.remove('hovering-link');
    }
  } else {
    cursor.classList.remove('hovering-link');
  }
}

function clickVirtualCursor() {
  const cursor = ensureVirtualCursor();
  cursor.classList.add('clicking');
  setTimeout(() => cursor.classList.remove('clicking'), 150);

  const target = document.elementFromPoint(state.dotX, state.dotY);
  if (target) {
    const clickable = target.closest<HTMLElement>('a, button, input, textarea, select, label, [role="button"], [tabindex]:not([tabindex="-1"])') || (target as HTMLElement);
    if (clickable) {
      clickable.click();
      if (typeof clickable.focus === 'function') {
        try { clickable.focus({ preventScroll: true }); } catch (e) {}
      }
    }
  }
}

export function initTvNavigation(): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleKey = (ev: KeyboardEvent) => {
    if (medyaTam()) return; // tam ekran görüntüleyici tuşlarını kendisi yönetir
    const key = ev.key;

    if (key === 'Tab') {
      state.pointer = false;
      return;
    }

    if (ev.isComposing || ev.defaultPrevented) return;
    const odak = document.activeElement as HTMLElement | null;
    const tur = alan(odak);
    const yon = ({ ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' } as Record<string, Yon>)[key];

    if (yon) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
      if (tur && !alandanCikar(odak as HTMLInputElement, tur, yon)) return;
      // Kaydırıcı sağ/sol oku kendisi kullanır
      if ((yon === 'left' || yon === 'right') && odak?.closest('[data-arrows="own"]')) return;
      // Fareyle ya da parmakla gezende (Tab'a hiç basmamış) ↑ ↓ sayfayı kaydırır, seçim başlatmaz
      if ((!odak || odak === document.body) && !katmanVar() && !window.plusGez.klavyede() && !KUMANDA) {
        if (yon === 'up' || yon === 'down') { ev.preventDefault(); scrollApp(yon === 'down' ? 120 : -120, !ev.repeat); }
        return;
      }
      ev.preventDefault();
      spatialMove(yon);
      return;
    }

    if (tur) {
      if (key === 'Escape') {
        odak?.blur();
      }
      return;
    }

    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;

    // Tek harfli kısayollar: bloglar ve Class ile aynı ("/" ve Ctrl K App.tsx'te)
    if (key === '?' || (!katmanVar() && /^[shmdtg]$/i.test(key))) {
      const is = { '?': 'yardim', s: 'ara', h: 'ana', m: 'menu', d: 'tema', t: 'yukari', g: 'icerik' }[key.toLowerCase()];
      ev.preventDefault();
      if (is === 'yukari') document.getElementById('mainScrollContainer')?.scrollTo({ top: 0, behavior: 'smooth' });
      else window.dispatchEvent(new CustomEvent('saved:kisayol', { detail: is }));
      return;
    }

    if (key === 'Escape') {
      if (document.activeElement && document.activeElement !== document.body) {
        (document.activeElement as HTMLElement).blur();
      }
    }
  };

  const handlePointerDown = () => {
    state.pointer = true;
    if (virtualCursorEl) {
      virtualCursorEl.classList.remove('active');
      state.dotVisible = false;
    }
  };

  // Gamepad Loop
  let animationFrameId: number;

  const pollGamepad = () => {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (let i = 0; i < gamepads.length; i++) {
      const gp = gamepads[i];
      if (!gp || !gp.connected) continue;

      const buttons = gp.buttons;
      const axes = gp.axes;

      // Left Stick (Virtual Mouse Cursor)
      const lx = axes[0] || 0;
      const ly = axes[1] || 0;
      const deadzone = 0.15;
      const dotSpeed = 16;

      if (!medyaTam() && (Math.abs(lx) > deadzone || Math.abs(ly) > deadzone)) {
        state.pointer = false;
        updateVirtualCursor(lx * dotSpeed, ly * dotSpeed);
      }

      // Right Stick (Scroll)
      const rx = axes[2] || 0;
      const ry = axes[3] || 0;
      if (!medyaTam() && Math.abs(ry) > 0.2) {
        scrollApp(ry * 20);
      }

      // Helper for button press detection (rising edge)
      const isPressed = (btnIdx: number, id: string, action: () => void) => {
        const btn = buttons[btnIdx];
        const down = btn && (btn.pressed || btn.value > 0.5);
        if (down && !state.held[id]) {
          state.held[id] = true;
          action();
        } else if (!down && state.held[id]) {
          delete state.held[id];
        }
      };

      // Tam ekran görüntüleyici: basışlar onun tuşlarına çevrilir
      if (medyaTam()) {
        if (state.dotVisible) { virtualCursorEl?.classList.remove('active'); state.dotVisible = false; }
        isPressed(0, 'pad-ok', () => medyaKol('Enter'));
        isPressed(1, 'pad-back', () => medyaKol('Escape'));
        isPressed(12, 'dpad-up', () => medyaKol('ArrowUp'));
        isPressed(13, 'dpad-down', () => medyaKol('ArrowDown'));
        isPressed(14, 'dpad-left', () => medyaKol('ArrowLeft'));
        isPressed(15, 'dpad-right', () => medyaKol('ArrowRight'));
        isPressed(4, 'pad-lb', () => medyaKol('onceki'));
        isPressed(5, 'pad-rb', () => medyaKol('sonraki'));
        continue;
      }

      // Button 0 (A / OK)
      isPressed(0, 'pad-ok', () => {
        if (state.dotVisible) {
          clickVirtualCursor();
        } else if (document.activeElement && !isEditable(document.activeElement)) {
          (document.activeElement as HTMLElement).click();
        }
      });

      // Button 1 (B / Cancel / Back)
      isPressed(1, 'pad-back', () => {
        if (katmanVar()) ustuKapat();
        else window.history.back();
      });

      // D-Pad Up / Down / Left / Right (Spatial Nav)
      isPressed(12, 'dpad-up', () => spatialMove('up'));
      isPressed(13, 'dpad-down', () => spatialMove('down'));
      isPressed(14, 'dpad-left', () => spatialMove('left'));
      isPressed(15, 'dpad-right', () => spatialMove('right'));

      // LB / RB (Quick Scroll)
      isPressed(4, 'pad-lb', () => scrollApp(-window.innerHeight * 0.7, true));
      isPressed(5, 'pad-rb', () => scrollApp(window.innerHeight * 0.7, true));

      // Button 2 (X / Search)
      isPressed(2, 'pad-search', () => {
        const searchInput = document.querySelector<HTMLElement>('input[type="search"], input[placeholder*="Bul"]');
        if (searchInput) searchInput.click();
      });

      // Button 3 (Y / Theme)
      isPressed(3, 'pad-theme', () => {
        const themeBtn = document.querySelector<HTMLElement>('button[title*="Karanlık"], button[title*="Aydınlık"], button[title*="Mod"]');
        if (themeBtn) themeBtn.click();
      });

      // Button 9 (Start / Menu)
      isPressed(9, 'pad-menu', () => {
        const hamburgerBtn = document.querySelector<HTMLElement>('button[title*="Menü"]');
        if (hamburgerBtn) hamburgerBtn.click();
      });
    }

    animationFrameId = requestAnimationFrame(pollGamepad);
  };

  window.addEventListener('keydown', handleKey, true);
  window.addEventListener('mousedown', handlePointerDown, true);
  window.addEventListener('touchstart', handlePointerDown, true);

  animationFrameId = requestAnimationFrame(pollGamepad);

  return () => {
    window.removeEventListener('keydown', handleKey, true);
    window.removeEventListener('mousedown', handlePointerDown, true);
    window.removeEventListener('touchstart', handlePointerDown, true);
    cancelAnimationFrame(animationFrameId);
  };
}
