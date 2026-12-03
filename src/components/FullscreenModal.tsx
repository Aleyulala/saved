import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useSheet, SheetGrip } from '../utils/sheet';

/**
 * Alt sayfa pencere: arama kutusu (#Arama) ve Paylaş penceresiyle aynı tasarım.
 * - Ekranın altından açılır; arkadaki sayfa karartılır ve bulanıklaşır.
 * - Üstteki tutamaçtan aşağı çekince kapanır, az çekilirse yerine döner (telefon ve PC).
 * - İçerik pencerenin içinde kayar; altta başlık ve kapat düğmesi olan çubuk bulunur.
 * - Boşluğa dokunmak veya Esc pencereyi kapatır; üst üste birden fazla pencere
 *   açıksa Esc yalnızca en üsttekini kapatır.
 */

// Açık pencerelerin sırası (sonuncusu en üstteki)
const openStack: number[] = [];
let nextId = 1;

interface FullscreenModalProps {
  id?: string;
  /** Alt çubukta görünen başlık, örn. "#Ayarlar" */
  title: string;
  ariaLabel: string;
  /** Tailwind max-w sınıfı, örn. "max-w-xl" (içeriğin genişliği) */
  maxWidth?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const FullscreenModal: React.FC<FullscreenModalProps> = ({
  id,
  title,
  ariaLabel,
  maxWidth = 'max-w-lg',
  onClose,
  children
}) => {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const sheet = useSheet<HTMLDivElement>(() => onCloseRef.current());

  useEffect(() => {
    const myId = nextId++;
    openStack.push(myId);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (openStack[openStack.length - 1] !== myId) return;
      onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      const i = openStack.indexOf(myId);
      if (i !== -1) openStack.splice(i, 1);
    };
  }, []);

  return createPortal(
    <div
      className="fsBackdrop fixed inset-0 z-[999999] flex items-end justify-center animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id={id}
        ref={sheet}
        className="editFullscreen fsSheet cSheet"
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
      >
        <SheetGrip />
        {/* İçerik pencerenin içinde kayar */}
        <div className="fsBody">
          <div className={`w-full ${maxWidth} mx-auto px-3 pt-2 pb-6`}>
            {children}
          </div>
        </div>

        {/* Alt çubuk: başlık + kapat (Esc, boşluğa dokunma ve aşağı çekme de kapatır) */}
        <div className="advBottomBar">
          <span className="advBottomTitle" data-drag="">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="advBottomClose"
            title="Kapat (Esc)"
            aria-label="Kapat (Esc)"
          >
            <X className="" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
