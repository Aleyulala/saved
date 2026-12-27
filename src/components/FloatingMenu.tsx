import React, { useState, useEffect } from 'react';
import { exportDatabaseToJson, downloadFile } from '../utils/exportImport';
import { ViewMode } from '../types';
import { Download, FileUp, Settings } from 'lucide-react';
import { useKatman } from '../utils/katman';
import { CloseIcon, Folder2Icon, FolderFavoriteIcon, Link21Icon, PlusNavIcon, SearchNormalIcon, TagBloggerIcon } from './BloggerIcons';

interface FloatingMenuProps {
  onOpenNewLink: () => void;
  onOpenSearch: () => void;
  onOpenCollections: () => void;
  onOpenSettings: () => void;
  onOpenImportExport: () => void;
  onOpenTags?: () => void;
  onOpenAllLinks?: () => void;
  onOpenPinned?: () => void;
  onToggleViewMode?: () => void;
  viewMode?: ViewMode;
  /** ana sayfa: aynı işler Araçlar'da ve kapalı menüde; düğmeler kapakların üstüne binmesin */
  gizli?: boolean;
}

export const FloatingMenu: React.FC<FloatingMenuProps> = ({
  onOpenNewLink,
  onOpenSearch,
  onOpenCollections,
  onOpenSettings,
  onOpenImportExport,
  onOpenTags,
  onOpenAllLinks,
  onOpenPinned,
  gizli
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [atEdge, setAtEdge] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const el = document.getElementById('mainScrollContainer');
      const root = document.documentElement;
      const scrollTop = el ? el.scrollTop : (window.scrollY || root.scrollTop);
      const max = el ? el.scrollHeight - el.clientHeight : root.scrollHeight - window.innerHeight;
      // Sayfa sonunda çekmeye devam edince telefon bütün ekranı (alt menüyü de) esnetmesin; en tepede açık kalır ki aşağı çekip yenilemek çalışsın
      const esneme = scrollTop > 0 ? 'contain' : 'auto';
      if (el && el.style.overscrollBehaviorY !== esneme) el.style.overscrollBehaviorY = esneme;
      setIsScrolled(scrollTop > 20);
      setAtEdge(max < 60 || scrollTop <= 20 || scrollTop >= max - 24);
      setProgress(max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0);
    };

    // capture: kaydırma alanı sonradan yeniden oluşturulsa da olaylar yakalanır
    document.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    handleScroll();

    return () => {
      document.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  useKatman(isOpen && !gizli, () => document.querySelector<HTMLElement>('.svYuz'), () => setIsOpen(false));

  const hideGear = !isOpen && !atEdge;

  const handleScrollToggle = () => {
    const el = document.getElementById('mainScrollContainer');
    if (el) {
      if (el.scrollTop <= 20) {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      } else {
        el.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      if ((window.scrollY || document.documentElement.scrollTop) <= 20) {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleQuickBackup = async () => {
    try {
      const jsonStr = await exportDatabaseToJson();
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadFile(jsonStr, `saved-backup-${dateStr}.json`, 'application/json');
    } catch (e) {
      console.error('Quick backup failed:', e);
    }
  };

  if (gizli) return null; // kaydırma dinleyicisi (esneme ayarı) yine çalışır

  const yap = (f?: () => void) => () => { setIsOpen(false); f?.(); };
  const isler: [string, React.ReactNode, () => void][] = [
    ['Yeni', <PlusNavIcon className="" />, yap(onOpenNewLink)],
    ['Ara', <SearchNormalIcon className="" />, yap(onOpenSearch)],
    ['Tümü', <Link21Icon className="" />, yap(onOpenAllLinks)],
    ['Sabit', <FolderFavoriteIcon className="" />, yap(onOpenPinned)],
    ['Koleksiyon', <Folder2Icon className="" />, yap(onOpenCollections)],
    ['Etiket', <TagBloggerIcon className="" />, yap(onOpenTags)],
    ['Yedek al', <Download />, yap(handleQuickBackup)],
    ['İçe aktar', <FileUp />, yap(onOpenImportExport)],
    ['Ayarlar', <Settings />, yap(onOpenSettings)]
  ];

  return (
    <>
      {isOpen && <div className="svYuzP" onClick={() => setIsOpen(false)} aria-hidden="true" />}
      <div className="svYuz">
        {isOpen && (
          <div className="svYuzK" role="group" aria-label="Hızlı işlemler">
            {isler.map(([ad, simge, f]) => <button key={ad} type="button" onClick={f}>{simge}<span>{ad}</span></button>)}
          </div>
        )}
        <button type="button" className={`svKd svYuzD floating-btn${hideGear ? ' gizli' : ''}`} aria-hidden={hideGear || undefined} tabIndex={hideGear ? -1 : undefined}
          onClick={() => setIsOpen((x) => !x)} title={isOpen ? 'Kapat' : 'Hızlı işlemler'} aria-label={isOpen ? 'Hızlı işlemleri kapat' : 'Hızlı işlemler'} aria-expanded={isOpen}>
          {isOpen ? <CloseIcon className="" /> : <PlusNavIcon className="" />}
        </button>
        {/* Yukarı / aşağı: ilerleme halkası; en üstte aşağı iner */}
        <button type="button" onClick={handleScrollToggle} className="tTb floating-btn" style={{ ['--progress' as string]: progress } as React.CSSProperties}
          title={isScrolled ? 'Yukarı çık' : 'Aşağı in'} aria-label={isScrolled ? 'Yukarı çık' : 'Aşağı in'}>
          <svg viewBox="0 0 34 34" aria-hidden="true">
            <g transform="translate(0, 34) rotate(-90)" strokeWidth="2.2" stroke="currentColor" strokeLinecap="round">
              <circle cx="17" cy="17" r="15.92" className="tTbBg" />
              <circle cx="17" cy="17" r="15.92" fill="none" strokeDasharray="100, 100" className="tTbRing" />
              <path transform={isScrolled ? undefined : 'translate(34, 34) rotate(180)'} d="M15.07,21.06,19.16,17l-4.09-4.06" fill="none" strokeWidth="1.25" />
            </g>
          </svg>
        </button>
      </div>
    </>
  );
};
