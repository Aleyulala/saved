import React, { useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useSheet, SheetGrip } from '../utils/sheet';
import { useKatman } from '../utils/katman';

/**
 * Alt sayfa pencere: arama kutusu (#Arama) ve Paylaş penceresiyle aynı tasarım.
 * - Ekranın altından açılır; arkadaki sayfa karartılır ve bulanıklaşır.
 * - Üstteki tutamaçtan aşağı çekince kapanır, az çekilirse yerine döner (telefon ve PC).
 * - İçerik pencerenin içinde kayar; altta başlık ve kapat düğmesi olan çubuk bulunur.
 * - Boşluğa dokunmak veya Esc pencereyi kapatır; üst üste birden fazla pencere
 *   açıksa Esc yalnızca en üsttekini kapatır.
 */

interface FullscreenModalProps {
  id?: string;
  /** Alt çubukta görünen başlık, örn. "#Ayarlar" */
  title: string;
  ariaLabel: string;
  /** Tailwind max-w sınıfı, örn. "max-w-xl" (içeriğin genişliği) */
  maxWidth?: string;
  onClose: () => void;
  /** Açılınca odağı alacak öğe (CSS seçici); verilmezse pencerenin kendisi */
  ilkOdak?: string;
  children: React.ReactNode;
}

export const FullscreenModal: React.FC<FullscreenModalProps> = ({
  id,
  title,
  ariaLabel,
  maxWidth = 'max-w-lg',
  onClose,
  ilkOdak,
  children
}) => {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const sheet = useSheet<HTMLDivElement>(() => onCloseRef.current());

  const kutu = useRef<HTMLDivElement | null>(null);
  const bagla = useCallback((n: HTMLDivElement | null) => { kutu.current = n; sheet(n); }, [sheet]);
  useKatman(true, () => kutu.current, () => onCloseRef.current(), ilkOdak);

  return createPortal(
    <div
      className="fsBackdrop fixed inset-0 z-[999999] flex items-end justify-center animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id={id}
        ref={bagla}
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
