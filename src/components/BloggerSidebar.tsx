import React from 'react';
import { HomeIcon, SearchNormalIcon, AppsGridIcon, SmsEditIcon } from './BloggerIcons';
import { ARAC, BOLUM_SIMGE, TOPLULUK, UYGULAMA } from './BloggerDrawer';

interface BloggerSidebarProps {
  currentTab: string;
  onGoHome: () => void;
  onOpenSearch: () => void;
  onOpenDrawer: () => void;
  onOpenContact: () => void;
}

const DIS = { target: '_blank', rel: 'nofollow noreferrer noopener' } as const;
const GRUP = [
  { ad: 'Uygulamalar', I: BOLUM_SIMGE.uygulama, L: UYGULAMA },
  { ad: 'Topluluk', I: BOLUM_SIMGE.topluluk, L: TOPLULUK },
  { ad: 'Araçlar', I: BOLUM_SIMGE.arac, L: ARAC }
];

/** Bilgisayarda soldaki şerit: kareler; üç grup üzerine gelince ya da Tab ile yanda açılır. */
export const BloggerSidebar: React.FC<BloggerSidebarProps> = ({ currentTab, onGoHome, onOpenSearch, onOpenDrawer, onOpenContact }) => (
  <aside className="svSol" aria-label="Sol menü">
    <button type="button" onClick={onGoHome} aria-current={currentTab === 'dashboard' ? 'page' : undefined} title="Ana Sayfa"><HomeIcon className="" /><span>Ana Sayfa</span></button>
    <button type="button" onClick={onOpenSearch} title="Ara (Ctrl+K)"><SearchNormalIcon className="" /><span>Ara</span></button>
    {GRUP.map(({ ad, I, L }) => (
      <div key={ad} className="svSolG">
        <button type="button" aria-haspopup="true" title={ad}><I className="" /><span>{ad}</span></button>
        <div className="svSolA" role="group" aria-label={ad}>
          {L.map((o) => o.u
            ? <a key={o.ad} href={o.u} {...DIS}><o.I className="" /><span>{o.ad}</span></a>
            : <button key={o.ad} type="button" onClick={o.f}><o.I className="" /><span>{o.ad}</span></button>)}
        </div>
      </div>
    ))}
    <button type="button" onClick={onOpenContact} title="#İletişim"><SmsEditIcon className="" /><span>#İletişim</span></button>
    <button type="button" className="svSolM" onClick={onOpenDrawer} title="Menü"><AppsGridIcon className="" /><span>Menü</span></button>
  </aside>
);
