import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SOHBET_URL } from '../config';
import { CloseIcon } from './BloggerIcons';
import { useSheet, SheetGrip } from '../utils/sheet';

interface SohbetModalProps {
  onClose: () => void;
}

/**
 * #Sohbet — Blogger ve Class ile uyumlu, hem PC hem mobilde aşağı sürüklemeli alt pencere.
 */
export const SohbetModal: React.FC<SohbetModalProps> = ({ onClose }) => {
  const sheetRef = useSheet<HTMLDivElement>(onClose);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return createPortal(
    <section
      id="SohbetFullscreen"
      role="dialog"
      aria-modal="true"
      aria-label="#Sohbet"
      className="sohbetFs sohbetBackdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="sohbetSheet cSheet" ref={sheetRef}>
        <SheetGrip />
        <div className="sohbetFrameWrap">
          <iframe src={SOHBET_URL} title="#Sohbet" className="sohbetFrame" allow="clipboard-write" />
        </div>
        <div className="sohbetBar" data-drag="1">
          <span className="sohbetTitle">#Sohbet</span>
          <button type="button" className="glassBtn" onClick={onClose} title="Kapat (Esc)" aria-label="Kapat (Esc)">
            <CloseIcon className="" />
          </button>
        </div>
      </div>
    </section>,
    document.body
  );
};
