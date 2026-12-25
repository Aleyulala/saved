import React, { useState } from 'react';
import { CloseIcon } from './BloggerIcons';
import { SOHBET_URL } from '../config';

/** Kısayol şeridi: ALİ, NSONE, #Sohbet (yeni sekmede) ve #İletişim (pencere). Kapatınca 1 gün gizli kalır. */
const DISMISS_KEY = 'SAVED_NOTIFICATION_DISMISS';
const DISMISS_MAX_AGE_MS = 86400 * 1000;

interface BloggerNotificationBarProps {
  onOpenContact?: () => void;
}

const isDismissed = (): boolean => {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (raw) {
      const ts = Number(raw);
      if (Number.isFinite(ts) && Date.now() - ts < DISMISS_MAX_AGE_MS) return true;
      localStorage.removeItem(DISMISS_KEY);
    }
  } catch {
    /* localStorage yoksa bildiri her zaman gösterilir */
  }
  return false;
};

export const BloggerNotificationBar: React.FC<BloggerNotificationBarProps> = ({ onOpenContact }) => {
  const [isVisible, setIsVisible] = useState(() => !isDismissed());
  const handleDismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* yoksay */ }
    setIsVisible(false);
  };
  if (!isVisible) return null;
  return (
    <div className="svNtf" role="group" aria-label="Kısayollar">
      <a href="https://aleyulala.blogspot.com/" target="_blank" rel="noopener noreferrer">ALİ</a>
      <a href="https://negronshow.blogspot.com/" target="_blank" rel="noopener noreferrer">NSONE</a>
      <a href={SOHBET_URL} target="_blank" rel="noopener noreferrer" title="#Sohbet — negronshow muhabbet sayfasını açar">#Sohbet</a>
      <button type="button" onClick={() => onOpenContact?.()} title="#İletişim penceresini açar">#İletişim</button>
      <button type="button" className="svNtfX" onClick={handleDismiss} title="Bir gün gizle" aria-label="Kısayolları bir gün gizle"><CloseIcon className="" /></button>
    </div>
  );
};
