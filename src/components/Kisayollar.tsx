import React from 'react';
import { FullscreenModal } from './FullscreenModal';

const L: [string, string[]][] = [
  ['Seçimi taşı', ['Tab', '← ↑ ↓ →']],
  ['Aç', ['Enter']],
  ['Geri, pencereyi kapat', ['Esc']],
  ['Ara', ['/', 'S', 'Ctrl K']],
  ['Ana sayfa', ['H']],
  ['Menü', ['M']],
  ['İçeriğe geç', ['G']],
  ['Açık / koyu tema', ['D']],
  ['En üste çık', ['T']],
  ['Bu pencere', ['?']]
];

/** "?" ile açılan kısayol listesi: bloglardaki ve Class'taki pencerenin aynısı. */
export const Kisayollar: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <FullscreenModal id="kisayollar" title="Kısayollar" ariaLabel="Kısayollar" maxWidth="max-w-[640px]" onClose={onClose}>
    <dl className="svKis">
      {L.map(([ad, t]) => <div key={ad}><dt>{ad}</dt><dd>{t.map((k) => <kbd key={k}>{k}</kbd>)}</dd></div>)}
    </dl>
  </FullscreenModal>
);
