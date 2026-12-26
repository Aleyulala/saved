import React, { useState } from 'react';
import { FullscreenModal } from './FullscreenModal';

const KEY = 'saved_cookie_ok_v1';

interface CookieNoticeProps {
  /** "Çerez Politikası" bağlantısına basınca gösterilecek sayfayı açar */
  onOpenPolicy?: () => void;
}

/**
 * Çerez politikası: bloglardaki gibi alttan açılır; metnin altında tam en, dolu "Tamam, anladım." düğmesi durur.
 * Kapat / Esc / Tamam hepsi onay sayılır.
 * Tab ve Shift+Tab pencerenin içinde döner, açılışta odak "Tamam, anladım." düğmesindedir.
 */
export const CookieNotice: React.FC<CookieNoticeProps> = ({ onOpenPolicy }) => {
  const [open, setOpen] = useState<boolean>(() => {
    try { return localStorage.getItem(KEY) !== '1'; } catch { return true; }
  });

  const accept = () => {
    try { localStorage.setItem(KEY, '1'); } catch { /* yok say */ }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <FullscreenModal id="cookieNotice" title="Çerezler" ariaLabel="Çerez Politikası" maxWidth="max-w-[720px]" onClose={accept} ilkOdak="[data-cookie-accept]">
      <p className="px-1 text-[15px] leading-[1.8] text-yazi">
        Tercihlerinizi hatırlamak ve sitemizi kullanma deneyiminizi iyileştirmek için tarayıcınızda yerel depolama ve çerezler kullanıyoruz; buna Google Çeviri dil tercihi de dahildir.
      </p>
      {onOpenPolicy && (
        <a className="svCrzB" href="?view=privacy" onClick={(e) => { e.preventDefault(); setOpen(false); onOpenPolicy(); }}>Çerez Politikası <span aria-hidden="true">›</span></a>
      )}
      <button type="button" data-cookie-accept onClick={accept} className="svDg svCrz">Tamam, anladım.</button>
    </FullscreenModal>
  );
};
