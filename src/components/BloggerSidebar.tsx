import React from 'react';
import { HomeIcon, SearchNormalIcon, AppsGridIcon, ArrowUp4Icon } from './BloggerIcons';

export const Ay: React.FC = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.4 14.6A8.4 8.4 0 0 1 9.4 3.6a8.4 8.4 0 1 0 11 11Z" /></svg>;
export const geceModu = () => { window.dispatchEvent(new Event('saved:toggle-theme')); };
export const yazarlar = () => { window.dispatchEvent(new Event('saved:yazarlar')); };
export const yukari = () => {
  const az = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('mainScrollContainer')?.scrollTo({ top: 0, behavior: az ? 'instant' : 'smooth' });
};

interface BloggerSidebarProps {
  currentTab: string;
  onGoHome: () => void;
  onOpenSearch: () => void;
  onOpenDrawer: () => void;
}

/** Bilgisayarda kapalı menü: telefon yan çevrilince solda duran şeridin aynısı (beş simge, altta harf). Adlar açık menüdedir. */
export const BloggerSidebar: React.FC<BloggerSidebarProps> = ({ currentTab, onGoHome, onOpenSearch, onOpenDrawer }) => (
  <nav className="vt-rl svSol" aria-label="Sol menü">
    <button type="button" onClick={onGoHome} aria-current={currentTab === 'dashboard' ? 'page' : undefined} title="Ana Sayfa" aria-label="Ana Sayfa"><HomeIcon className="" /></button>
    <button type="button" onClick={onOpenSearch} title="Ara (Ctrl+K)" aria-label="Ara"><SearchNormalIcon className="" /></button>
    <button type="button" className="svSolM" onClick={onOpenDrawer} title="Menü" aria-label="Menü"><AppsGridIcon className="" /></button>
    <button type="button" onClick={geceModu} title="Gece modu" aria-label="Gece modu"><Ay /></button>
    <button type="button" onClick={yukari} title="Yukarı" aria-label="Yukarı"><ArrowUp4Icon className="" /></button>
    <button type="button" className="vt-rp" onClick={yazarlar} title="Yazarlar" aria-label="Yazarlar">N</button>
  </nav>
);
