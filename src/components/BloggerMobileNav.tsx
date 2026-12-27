import React, { useEffect, useState } from 'react';
import { HomeIcon, SearchNormalIcon, AppsGridIcon, SmsEditIcon, ArrowUp4Icon } from './BloggerIcons';
import { Ay, geceModu, yazarlar, yukari } from './BloggerSidebar';

interface BloggerMobileNavProps {
  currentTab: 'dashboard' | 'links' | 'pinned' | 'collection' | 'tag' | 'trash';
  onGoHome: () => void;
  onOpenDrawer: () => void;
  onOpenSearch: () => void;
  /** #İletişim: bildirim şeridindeki #İletişim ile aynı iletişim penceresini açar */
  onOpenContact: () => void;
}

const YAN = '(pointer:coarse) and (max-height:500px) and (min-width:560px)';

/** Telefonda altta duran beş kare. Telefon yan çevrilince solda, bloglardaki sırayla: Ana sayfa, Ara, Menü, Gece modu, Yukarı ve en altta harf. */
export const BloggerMobileNav: React.FC<BloggerMobileNavProps> = ({ currentTab, onGoHome, onOpenDrawer, onOpenSearch, onOpenContact }) => {
  const [yan, setYan] = useState(() => Boolean(window.matchMedia?.(YAN).matches));
  useEffect(() => {
    const m = window.matchMedia?.(YAN), f = () => setYan(m.matches);
    m?.addEventListener?.('change', f);
    return () => m?.removeEventListener?.('change', f);
  }, []);
  const oge = [
    { ad: 'Ana Sayfa', I: HomeIcon, on: currentTab === 'dashboard', f: onGoHome },
    { ad: 'Ara', I: SearchNormalIcon, on: false, f: onOpenSearch },
    { ad: 'Menü', I: AppsGridIcon, on: false, f: onOpenDrawer },
    yan ? { ad: 'Gece modu', I: Ay, on: false, f: geceModu } : { ad: '#İletişim', I: SmsEditIcon, on: false, f: onOpenContact },
    { ad: 'Yukarı', I: ArrowUp4Icon, on: false, f: yukari }
  ];
  return (
    <nav className="svAlt mob-nav-bar" aria-label="Alt menü">
      {oge.map(({ ad, I, on, f }) => (
        <button key={ad} type="button" onClick={f} title={ad} aria-label={ad} aria-current={on ? 'page' : undefined}>
          <I className="" />
          <span>{ad}</span>
        </button>
      ))}
      {yan && <button type="button" className="vt-rp" onClick={yazarlar} title="Yazarlar" aria-label="Yazarlar">N</button>}
    </nav>
  );
};
