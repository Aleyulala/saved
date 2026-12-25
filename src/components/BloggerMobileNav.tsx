import React from 'react';
import { HomeIcon, SearchNormalIcon, AppsGridIcon, SmsEditIcon, ArrowUp4Icon } from './BloggerIcons';

interface BloggerMobileNavProps {
  currentTab: 'dashboard' | 'links' | 'pinned' | 'collection' | 'tag' | 'trash';
  onGoHome: () => void;
  onOpenDrawer: () => void;
  onOpenSearch: () => void;
  /** #İletişim: bildirim şeridindeki #İletişim ile aynı iletişim penceresini açar */
  onOpenContact: () => void;
}

/** Telefonda altta, telefon yan çevrilince solda duran beş kare. */
export const BloggerMobileNav: React.FC<BloggerMobileNavProps> = ({ currentTab, onGoHome, onOpenDrawer, onOpenSearch, onOpenContact }) => {
  const yukari = () => {
    const az = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('mainScrollContainer')?.scrollTo({ top: 0, behavior: az ? 'instant' : 'smooth' });
  };
  const oge = [
    { ad: 'Ana Sayfa', I: HomeIcon, on: currentTab === 'dashboard', f: onGoHome },
    { ad: 'Ara', I: SearchNormalIcon, on: false, f: onOpenSearch },
    { ad: 'Menü', I: AppsGridIcon, on: false, f: onOpenDrawer },
    { ad: '#İletişim', I: SmsEditIcon, on: false, f: onOpenContact },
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
    </nav>
  );
};
