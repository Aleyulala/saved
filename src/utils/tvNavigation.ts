// Google Dot & TV Navigation / Gamepad Engine
// Extracted from Plus UI 3.0.0 (theme-1915278968279215939.xml lines 55-100, 17685-17720, 18540-18925)

import { katmanVar, odaklar, ustKatman, ustuKapat } from './katman';
import { medyaKol, medyaTam } from './izle';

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

let focusDotEl: HTMLDivElement | null = null;
let virtualCursorEl: HTMLDivElement | null = null;

function ensureFocusDot(): HTMLDivElement {
  if (!focusDotEl) {
    focusDotEl = document.getElementById('tv-focus-dot') as HTMLDivElement;
    if (!focusDotEl) {
      focusDotEl = document.createElement('div');
      focusDotEl.id = 'tv-focus-dot';
      document.body.appendChild(focusDotEl);
    }
  }
  return focusDotEl;
}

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

export function updateFocusDot(el: HTMLElement | null) {
  const dot = ensureFocusDot();
  if (state.pointer || medyaTam() || !el || el === document.body || el === document.documentElement || el.tabIndex < 0) {
    dot.classList.remove('on');
    return;
  }

  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0 || r.bottom < 0 || r.top > window.innerHeight) {
    dot.classList.remove('on');
    return;
  }

  dot.style.left = `${Math.round(r.right - 4)}px`;
  dot.style.top = `${Math.round(r.top + 4)}px`;
  dot.classList.add('on');
}

export function hideFocusDot() {
  if (focusDotEl) {
    focusDotEl.classList.remove('on');
  }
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

/** Dikey kayan alan: öğenin içinde durduğu, yoksa pencerenin ya da sayfanın kendisi */
function kayanAlan(el: HTMLElement | null, kok: HTMLElement | null): HTMLElement | null {
  const kayar = (x: HTMLElement) => x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY);
  for (let x = el; x && x !== document.body; x = x.parentElement) { if (kayar(x)) return x; if (x === kok) break; }
  if (kok) return Array.from(kok.querySelectorAll<HTMLElement>('*')).find(kayar) ?? null;
  return document.getElementById('mainScrollContainer');
}

function spatialMove(dir: Yon) {
  // Pencere açıkken yalnız en üstteki pencerenin içinde gezilir
  const kok = ustKatman();
  const elements = odaklar(kok ?? document).filter((e) => e.tagName !== 'IFRAME');
  if (!elements.length) return;
  const current = document.activeElement as HTMLElement | null;
  const disarida = !current || current === document.body || current === kok || (kok && !kok.contains(current));
  state.pointer = false;
  const git = (el: HTMLElement) => {
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    state.current = el;
    updateFocusDot(el);
  };
  if (disarida) { git(elements[0]); return; }

  const curRect = current.getBoundingClientRect();
  const curCenterX = curRect.left + curRect.width / 2;
  const curCenterY = curRect.top + curRect.height / 2;
  let best: HTMLElement | null = null;
  let bestScore = Infinity;
  for (const el of elements) {
    if (el === current) continue;
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - curCenterX;
    const dy = r.top + r.height / 2 - curCenterY;
    const [ana, yan] = dir === 'left' ? [-dx, dy] : dir === 'right' ? [dx, dy] : dir === 'up' ? [-dy, dx] : [dy, dx];
    if (ana <= 4) continue;
    const score = ana + Math.abs(yan) * 2.2;
    if (score < bestScore) { bestScore = score; best = el; }
  }

  // Sıradaki düğme ekranın çok uzağındaysa (uzun yazı) önce sayfa kayar, arada kalan okunur
  if (dir === 'up' || dir === 'down') {
    const k = kayanAlan(current, kok);
    if (k) {
      const s = k.getBoundingClientRect(), r = best && k.contains(best) ? best.getBoundingClientRect() : null;
      const uzak = !best || (r ? (dir === 'down' ? r.top - s.bottom : s.top - r.bottom) > k.clientHeight * 0.4 : false);
      const yer = dir === 'down' ? k.scrollHeight - k.clientHeight - k.scrollTop > 2 : k.scrollTop > 2;
      if (uzak && yer) { k.scrollBy({ top: (dir === 'down' ? 0.7 : -0.7) * k.clientHeight, behavior: 'smooth' }); return; }
    }
  }
  if (best) git(best);
}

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
      requestAnimationFrame(() => {
        if (document.activeElement && document.activeElement !== document.body) {
          updateFocusDot(document.activeElement as HTMLElement);
        }
      });
      setTimeout(() => {
        if (document.activeElement && document.activeElement !== document.body) {
          updateFocusDot(document.activeElement as HTMLElement);
        }
      }, 40);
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
      ev.preventDefault();
      spatialMove(yon);
      return;
    }

    if (tur) {
      if (key === 'Escape') {
        odak?.blur();
        hideFocusDot();
      }
      return;
    }

    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;

    if (key === 'Escape') {
      hideFocusDot();
      if (document.activeElement && document.activeElement !== document.body) {
        (document.activeElement as HTMLElement).blur();
      }
    }
  };

  const handleFocusIn = () => {
    if (!state.pointer && document.activeElement && document.activeElement !== document.body) {
      updateFocusDot(document.activeElement as HTMLElement);
    }
  };

  const handleFocusOut = () => {
    setTimeout(() => {
      if (!state.pointer && document.activeElement && document.activeElement !== document.body) {
        updateFocusDot(document.activeElement as HTMLElement);
      } else if (state.pointer) {
        hideFocusDot();
      }
    }, 20);
  };

  const handlePointerDown = () => {
    state.pointer = true;
    hideFocusDot();
    if (virtualCursorEl) {
      virtualCursorEl.classList.remove('active');
      state.dotVisible = false;
    }
  };

  const handleScroll = () => {
    if (!state.pointer && document.activeElement && document.activeElement !== document.body) {
      updateFocusDot(document.activeElement as HTMLElement);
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
        hideFocusDot();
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
  window.addEventListener('focusin', handleFocusIn);
  window.addEventListener('focusout', handleFocusOut);
  window.addEventListener('mousedown', handlePointerDown, true);
  window.addEventListener('touchstart', handlePointerDown, true);
  window.addEventListener('scroll', handleScroll, { passive: true });

  animationFrameId = requestAnimationFrame(pollGamepad);

  return () => {
    window.removeEventListener('keydown', handleKey, true);
    window.removeEventListener('focusin', handleFocusIn);
    window.removeEventListener('focusout', handleFocusOut);
    window.removeEventListener('mousedown', handlePointerDown, true);
    window.removeEventListener('touchstart', handlePointerDown, true);
    window.removeEventListener('scroll', handleScroll);
    cancelAnimationFrame(animationFrameId);
  };
}
