import React, { useRef, useState, useEffect } from 'react';
import { FullscreenModal } from './FullscreenModal';
import { 
  MenuHamburgerIcon, 
  SearchNormalIcon, 
  CloseIcon, CheckMarkIcon, 
  SunMoonIcon,
  TranslateIcon,
  TelegramIcon,
  ArchiveIcon,
  Profile1Icon,
  Verify1Icon,
  EditPostIcon
} from './BloggerIcons';
import { LinkItem } from '../types';
import { getDomain } from '../utils/favicon';
import { useKatman } from '../utils/katman';
import { BLOGGER_AUTHORS } from '../utils/bloggerAuthors';
import { useSheet, SheetGrip } from '../utils/sheet';
import { Cizim } from './Kare';
import { SiteLogo } from './BrandLogoCard';

const THEME_COLORS = [
  { id: 0, hex: '#9aa0a6', name: 'Gri' },
  { id: 1, hex: '#ea4335', name: 'Kırmızı' },
  { id: 2, hex: '#1e8e3e', name: 'Yeşil' },
  { id: 3, hex: '#4285f4', name: 'Parlak Mavi' },
  { id: 4, hex: '#dda21f', name: 'Altın sarısı' },
  { id: 5, hex: '#9334e6', name: 'Mor' },
  { id: 6, hex: '#e52592', name: 'Pembe' },
  { id: 7, hex: '#12b5cb', name: 'Camgöbeği' },
  { id: 8, hex: '#fa7b17', name: 'Turuncu' },
  { id: 9, hex: '#2f7478', name: 'Petrol yeşili (varsayılan)' },
  { id: 10, hex: '#3949ab', name: 'İndigo' },
  { id: 11, hex: '#1a73e8', name: 'Mavi' },
  { id: 12, hex: '#188038', name: 'Koyu Yeşil' },
  { id: 13, hex: '#1967d2', name: 'Derin Mavi' },
  { id: 14, hex: '#a142f4', name: 'Açık Mor' },
  { id: 15, hex: '#d93025', name: 'Koyu Kırmızı' },
];

/** Rengin parlaklığı yüksekse üstüne koyu yazı gelir */
const koyuYazi = (hex: string): boolean => {
  const k = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2] > 0.184;
};
/** Varsayılan renk sitenin profil resminden gelir: Saved'inki NSONE avatarının petrol yeşilidir (4 ve 9'un koyu/açık tonları pano.css'te).
    Mavi yalnız 'saved_renk_v1' ile birlikteyken kendiliğinden gelmiştir; ondan önce varsayılan griydi, yani mavi bilerek seçilmişti.
    Kendiliğinden mavi ya da gri açılmış okur bir kez bu renge geçer; başka renk seçmiş olan ve sonradan seçen onda kalır.
    Aynı hesap index.html'de, sayfa çizilmeden önce de yapılır: açılışta başka renk görünmez. */
const VARSAYILAN = 9;
const RENK_BAYRAK = 'saved_renk_v2';
const ilkRenk = (id: number): number => {
  let yeni = true, v1 = false;
  try { yeni = localStorage.getItem(RENK_BAYRAK) !== '1'; v1 = localStorage.getItem('saved_renk_v1') === '1'; localStorage.setItem(RENK_BAYRAK, '1'); } catch { /* yok say */ }
  if (yeni && (v1 ? id === 11 : !id)) return VARSAYILAN;
  return THEME_COLORS[id] ? id : VARSAYILAN;
};
const YAZILI: Record<'light' | 'dark' | 'system', [string, string]> = { light: ['Aydınlık', 'gunes'], dark: ['Karanlık', 'ay'], system: ['Sistem', 'cip'] };

const LANGUAGES = [
  { code: 'tr', name: 'Türkçe', native: 'Türkçe' },
  { code: 'en', name: 'English', native: 'English' },
  { code: 'de', name: 'Deutsch', native: 'Deutsch' },
  { code: 'fr', name: 'Français', native: 'Français' },
  { code: 'es', name: 'Español', native: 'Español' },
  { code: 'ru', name: 'Русский', native: 'Русский' },
  { code: 'ar', name: 'العربية', native: 'العربية' },
  { code: 'it', name: 'Italiano', native: 'Italiano' },
  { code: 'ja', name: '日本語', native: '日本語' },
  { code: 'ko', name: '한국어', native: '한국어' },
  { code: 'pt', name: 'Português', native: 'Português' },
  { code: 'zh-CN', name: '中文', native: '中文' },
];

interface BloggerHeaderProps {
  onToggleSidebar: () => void;
  onOpenDrawer: () => void;
  onOpenRightSidebar?: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenNewLink: () => void;
  onOpenImportExport: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
  onOpenSearchModal?: () => void;
  onOpenPinned?: () => void;
  bookmarkedLinks?: LinkItem[];
  onOpenBookmarkedPost?: (link: LinkItem) => void;
  onRemoveBookmark?: (id: number, current: boolean) => void;
  isPostDetail?: boolean;
  postTitle?: string;
}

export const BloggerHeader: React.FC<BloggerHeaderProps> = ({
  onToggleSidebar,
  onOpenDrawer,
  onOpenRightSidebar,
  searchQuery,
  onSearchChange,
  onOpenNewLink,
  onOpenImportExport,
  onOpenSettings,
  onGoHome,
  onOpenSearchModal,
  onOpenPinned,
  bookmarkedLinks = [],
  onOpenBookmarkedPost,
  onRemoveBookmark,
  isPostDetail = false,
  postTitle
}) => {
  const [isTranslateOpen, setIsTranslateOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState<string>('tr');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);
  const [currentMode, setCurrentMode] = useState<'dark' | 'light' | 'system'>('dark');
  const [currentThemeIndex, setCurrentThemeIndex] = useState<number>(0);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const translateRef = useRef<HTMLDivElement>(null);
  const appearanceRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const bookmarkRef = useRef<HTMLDivElement>(null);
  const [isBookmarkOpen, setIsBookmarkOpen] = useState(false);

  const applyThemeColor = (color: string, themeId: number = 0) => {
    setCurrentThemeIndex(themeId);
    document.documentElement.style.setProperty('--tv-nav-ring', color);
    document.documentElement.style.setProperty('--linkB', color);
    document.documentElement.style.setProperty('--linkC', color);
    document.documentElement.style.setProperty('--text-primary', color);
    document.documentElement.style.setProperty('--theme-color', color);
    document.documentElement.style.setProperty('--c', color);
    // Dolu karelerin üstündeki yazı: açık renkte koyu, koyu renkte beyaz
    document.documentElement.style.setProperty('--acfg', koyuYazi(color) ? '#000000' : '#ffffff');

    // Update root class thX
    const root = document.documentElement;
    const existingTh = root.className.match(/th\d+\b/g);
    if (existingTh) root.classList.remove(...existingTh);
    root.classList.add(`th${themeId}`);
    if (themeId !== 0) {
      root.classList.add('thS');
    } else {
      root.classList.remove('thS');
    }

    // Save in PLUS_UI_APPEARANCE and saved_theme_color
    try {
      const prev = JSON.parse(localStorage.getItem('PLUS_UI_APPEARANCE') || '{}');
      prev.theme = themeId;
      localStorage.setItem('PLUS_UI_APPEARANCE', JSON.stringify(prev));
      localStorage.setItem('saved_theme_color', color);
      localStorage.setItem('saved_theme_id', String(themeId));
    } catch { /* depolama kapalı ya da dolu: renk bu açılışta geçerli */ }
  };

  const applyThemeMode = (mode: 'dark' | 'light' | 'system') => {
    setCurrentMode(mode);
    const root = document.documentElement;
    if (mode === 'light') {
      root.classList.remove('drK', 'syS');
      root.classList.add('lgT');
      setIsDark(false);
    } else if (mode === 'system') {
      root.classList.remove('drK', 'lgT');
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add('syS', prefersDark ? 'drK' : 'lgT');
      setIsDark(prefersDark);
    } else {
      root.classList.remove('lgT', 'syS');
      root.classList.add('drK');
      setIsDark(true);
    }

    try {
      const prev = JSON.parse(localStorage.getItem('PLUS_UI_APPEARANCE') || '{}');
      prev.mode = mode;
      localStorage.setItem('PLUS_UI_APPEARANCE', JSON.stringify(prev));
      localStorage.setItem('saved_theme', mode);
    } catch { /* depolama kapalı ya da dolu: kip bu açılışta geçerli */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', root.classList.contains('lgT') ? '#e4e7ec' : '#08090c');
  };

  // "Sistem" seçiliyken telefonun aydınlık/karanlık ayarı değişince sayfa da değişir
  useEffect(() => {
    if (currentMode !== 'system') return;
    const m = window.matchMedia?.('(prefers-color-scheme: dark)');
    const f = () => applyThemeMode('system');
    m?.addEventListener?.('change', f);
    return () => m?.removeEventListener?.('change', f);
  }, [currentMode]);

  // Sayfanın altındaki "Görünümü düzenle" karesi bu pencereyi açar
  useEffect(() => {
    const ac = () => { setIsProfileOpen(false); setIsTranslateOpen(false); setIsBookmarkOpen(false); setIsAppearanceOpen(true); };
    window.addEventListener('saved:gorunum', ac);
    return () => window.removeEventListener('saved:gorunum', ac);
  }, []);

  // Initialize theme from PLUS_UI_APPEARANCE / localStorage
  // Mobil alt menüdeki ay (tema) butonu bu olayı gönderir
  useEffect(() => {
    const onToggle = () => applyThemeMode(isDark ? 'light' : 'dark');
    window.addEventListener('saved:toggle-theme', onToggle);
    return () => window.removeEventListener('saved:toggle-theme', onToggle);
  }, [isDark]);

  useEffect(() => {
    try {
      const appStr = localStorage.getItem('PLUS_UI_APPEARANCE');
      if (appStr) {
        const parsed = JSON.parse(appStr);
        if (parsed.mode) {
          applyThemeMode(parsed.mode);
        } else {
          applyThemeMode('dark');
        }
        const id = ilkRenk(typeof parsed.theme === 'number' ? parsed.theme : 0);
        applyThemeColor(THEME_COLORS[id].hex, id);
      } else {
        const savedMode = (localStorage.getItem('saved_theme') as any) || 'dark';
        applyThemeMode(savedMode);
        const id = ilkRenk(Number(localStorage.getItem('saved_theme_id')) || 0);
        applyThemeColor(THEME_COLORS[id].hex, id);
      }
    } catch {
      applyThemeMode('dark');
      applyThemeColor(THEME_COLORS[VARSAYILAN].hex, VARSAYILAN);
    }

    // Check existing Google Translate cookie
    const cookies = document.cookie.split(';');
    for (const c of cookies) {
      const trimmed = c.trim();
      if (trimmed.startsWith('googtrans=')) {
        const val = trimmed.split('=')[1];
        if (val) {
          const parts = val.split('/');
          const l = parts[parts.length - 1];
          if (l) setSelectedLang(l);
        }
      }
    }
  }, []);

  // Close popups on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Tam ekran pencereler (portal) kendi kapatma işini yapar
      if ((e.target as Element | null)?.closest?.('.editFullscreen')) return;
      if (translateRef.current && !translateRef.current.contains(e.target as Node)) {
        setIsTranslateOpen(false);
      }
      if (appearanceRef.current && !appearanceRef.current.contains(e.target as Node)) {
        setIsAppearanceOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
      if (bookmarkRef.current && !bookmarkRef.current.contains(e.target as Node)) {
        setIsBookmarkOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectLanguage = (langCode: string) => {
    setSelectedLang(langCode);
    setIsTranslateOpen(false);

    if (langCode === 'tr') {
      // Revert to original Turkish
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      const hostname = window.location.hostname;
      if (hostname && hostname !== 'localhost') {
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=.${hostname}; path=/;`;
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=${hostname}; path=/;`;
      }
      window.location.reload();
      return;
    }

    // Set Google translate cookies
    const hostname = window.location.hostname;
    document.cookie = `googtrans=/auto/${langCode}; path=/;`;
    if (hostname && hostname !== 'localhost') {
      document.cookie = `googtrans=/auto/${langCode}; domain=.${hostname}; path=/;`;
      document.cookie = `googtrans=/auto/${langCode}; domain=${hostname}; path=/;`;
    }

    // Load Google Translate widget script
    if (!document.getElementById('google-translate-script')) {
      let gElem = document.getElementById('google_translate_element');
      if (!gElem) {
        gElem = document.createElement('div');
        gElem.id = 'google_translate_element';
        gElem.style.display = 'none';
        document.body.appendChild(gElem);
      }

      (window as any).googleTranslateElementInit = () => {
        try {
          new (window as any).google.translate.TranslateElement(
            { pageLanguage: 'tr', autoDisplay: false },
            'google_translate_element'
          );
          setTimeout(() => {
            const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
            if (select) {
              select.value = langCode;
              select.dispatchEvent(new Event('change'));
            }
          }, 350);
        } catch (e) {
          console.warn('Google Translate init failed:', e);
        }
      };

      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      document.body.appendChild(script);
    } else {
      const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (select) {
        select.value = langCode;
        select.dispatchEvent(new Event('change'));
      } else {
        window.location.reload();
      }
    }
  };

  useEffect(() => {
    if (isPostDetail) {
      setIsProfileOpen(false);
    }
  }, [isPostDetail]);

  const hasContextOpen = isAppearanceOpen || isProfileOpen || isTranslateOpen || isBookmarkOpen;
  /* Telefonda açılır menüler alttan açılan sayfa: tutamaçtan ya da başlıktan aşağı çekince kapanır */
  const profileSheet = useSheet<HTMLDivElement>(() => setIsProfileOpen(false));
  const appearanceSheet = useSheet<HTMLDivElement>(() => setIsAppearanceOpen(false));
  const translateSheet = useSheet<HTMLDivElement>(() => setIsTranslateOpen(false));

  useKatman(isProfileOpen, () => profileRef.current?.querySelector<HTMLElement>('.popX') ?? null, () => setIsProfileOpen(false));
  useKatman(isAppearanceOpen, () => appearanceRef.current?.querySelector<HTMLElement>('.popX') ?? null, () => setIsAppearanceOpen(false));
  useKatman(isTranslateOpen, () => translateRef.current?.querySelector<HTMLElement>('.popX') ?? null, () => setIsTranslateOpen(false));

  const kapat = () => { setIsProfileOpen(false); setIsAppearanceOpen(false); setIsTranslateOpen(false); setIsBookmarkOpen(false); };
  const Bas = ({ ad, f }: { ad: string; f: () => void }) => (
    <div className="popH svPnH"><span>{ad}</span><button type="button" className="svX" aria-label="Kapat" title="Kapat" onClick={f}><CloseIcon className="" /></button></div>
  );

  return (
    <header className={`svUst0 ${hasContextOpen ? 'z-[60]' : 'z-40'}`}>
      <button type="button" onClick={onToggleSidebar} className="svKd svUstM" aria-label="Menü" title="Menü"><MenuHamburgerIcon className="" /></button>
      <a href="./" className="svAd" onClick={(e) => { e.preventDefault(); onGoHome(); }} title="Ana sayfa" aria-label="NESCİONE, ana sayfa">NESCİONE</a>

      <div className="svAra">
        <button type="button" onClick={onOpenSearchModal} title="Ara (Ctrl+K)" aria-label="Ara"><SearchNormalIcon className="" /><span>{searchQuery || 'Ara'}</span>{!searchQuery && <kbd>Ctrl K</kbd>}</button>
        {searchQuery && <button type="button" className="svAraX" onClick={() => onSearchChange('')} title="Aramayı temizle" aria-label="Aramayı temizle"><CloseIcon className="" /></button>}
      </div>

      {hasContextOpen && <div onClick={kapat} className="head-context-backdrop fixed inset-0 z-40" aria-hidden="true" />}

      <div className={`svUstS ${hasContextOpen ? '' : 'z-20'}`}>
            {/* 1. Buton: Yazarlar & Profil (.isPrf - Blogger XML 1:1 yalnızca liste/ana sayfada, yazı detayında yerini .isEditPost alır) */}
            {!isPostDetail && (
            <div className={`relative ${isProfileOpen ? 'z-50' : ''}`} ref={profileRef}>
              <button
                onClick={() => {
                  setIsAppearanceOpen(false);
                  setIsTranslateOpen(false);
                  setIsProfileOpen(prev => !prev);
                }}
                className={`svKd ${isProfileOpen ? 'on' : ''}`}
                title="Yazarlar &amp; Profil"
                aria-label="Yazarlar"
                aria-expanded={isProfileOpen}
              >
                <Profile1Icon className="" />
              </button>

              {/* Blogger XML 1:1 Profil / Yazarlar Açılır Kartı */}
              {isProfileOpen && (
                <div className="popX popAuthors cSheet" role="dialog" aria-label="Yazarlar" ref={profileSheet}>
                  <SheetGrip />
                  <Bas ad="Yazarlar" f={() => setIsProfileOpen(false)} />
                  <div className="prfC fixC teamPrfWrap popBody flex flex-col gap-2.5">
                    {Object.values(BLOGGER_AUTHORS).map((author) => (
                      <a
                        key={author.name}
                        href={author.url}
                        target="_blank"
                        rel="noreferrer"
                        className="prfAuthorBlock block px-3.5 py-3 rounded-[4px] bg-transparent border border-transparent no-underline text-inherit hover:bg-kutu2 transition-all duration-200"
                      >
                        <div className="prfTopRow flex items-center gap-3">
                          <img
                            src={author.avatar}
                            alt=""
                            onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
                            className="im w-[39px] h-[39px] rounded-full object-cover shrink-0 border border-transparent"
                          />
                          <div className="prfHeadMeta flex flex-col min-w-0">
                            <span className="prfName flex items-center gap-1 text-[13px] font-bold text-yazi">
                              {author.name}
                              <Verify1Icon className="w-3.5 h-3.5 text-vurgu shrink-0" />
                            </span>
                            <span className="prfRole text-[12px] font-medium text-soluk">{author.role}</span>
                          </div>
                        </div>
                        <p className="prfBio mt-1.5 mb-0 text-[12px] leading-[1.4] text-soluk">{author.bio}</p>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            )}

            {/* 2. Buton: Yer İmleri (.isBkm - svg.archive) + açılır panel (.wBkm) */}
            <div className={`relative ${isBookmarkOpen ? 'z-50' : ''}`} ref={bookmarkRef}>
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  setIsAppearanceOpen(false);
                  setIsTranslateOpen(false);
                  setIsBookmarkOpen(prev => !prev);
                }}
                className={`svKd ${isBookmarkOpen ? 'on' : ''}`}
                title="Yer İmleri"
                aria-label="Yer İmleri"
                aria-expanded={isBookmarkOpen}
              >
                <ArchiveIcon className="" />
              </button>

              {isBookmarkOpen && (
                <FullscreenModal title="Yer imleri" ariaLabel="Yer imleri" maxWidth="max-w-[720px]" onClose={() => setIsBookmarkOpen(false)}>
                <div className="svYer">
                  {bookmarkedLinks.length === 0 ? (
                    <div className="svBos"><Cizim ad="bayrak" /><p>Henüz sabitlenmiş bağlantı yok.</p><button type="button" className="svDg" onClick={() => { setIsBookmarkOpen(false); onGoHome(); }}>Ana sayfaya dön</button></div>
                  ) : bookmarkedLinks.map((l) => (
                    <div key={l.id} className="svSat">
                      <button type="button" className="svSatA" onClick={() => { setIsBookmarkOpen(false); if (onOpenBookmarkedPost) onOpenBookmarkedPost(l); else onOpenPinned?.(); }}>
                        <SiteLogo url={l.url} /><span><b>{l.title || l.url}</b><small>{getDomain(l.url)}</small></span>
                      </button>
                      <button type="button" className="svSatX" title="Sabitlemeyi kaldır" aria-label={`${l.title || l.url}: sabitlemeyi kaldır`} onClick={() => { if (onRemoveBookmark && l.id) onRemoveBookmark(l.id, true); }}><CloseIcon className="" /></button>
                    </div>
                  ))}
                </div>
                </FullscreenModal>
              )}
            </div>

            {/* 3. Buton: Ay / Görünüm & Tema (.isMode - svg.moon-sun-icon & .aprW & .thmW) */}
            <div className={`relative ${isAppearanceOpen ? 'z-50' : ''}`} ref={appearanceRef}>
              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  setIsTranslateOpen(false);
                  setIsAppearanceOpen(prev => !prev);
                }}
                className={`svKd ${isAppearanceOpen ? 'on' : ''}`}
                title="Görünüm ve Tema Ayarları"
                aria-label="Görünüm ve Tema Modu"
                aria-expanded={isAppearanceOpen}
              >
                <SunMoonIcon className="" isDark={isDark} />
              </button>

              {/* Görünüm: üç kare kip, altında tema renkleri */}
              {isAppearanceOpen && (
                <div className="popX svGor cSheet" role="dialog" aria-label="Görünüm" ref={appearanceSheet}>
                  <SheetGrip />
                  <Bas ad="Görünüm" f={() => setIsAppearanceOpen(false)} />
                  <div className="popBody">
                    <div className="svGorK" role="radiogroup" aria-label="Aydınlık ya da karanlık">
                      {(['light', 'dark', 'system'] as const).map((m) => (
                        <button key={m} type="button" role="radio" aria-checked={currentMode === m} onClick={() => applyThemeMode(m)}><Cizim ad={YAZILI[m][1]} /><b>{YAZILI[m][0]}</b></button>
                      ))}
                    </div>
                    <h3>Tema rengi</h3>
                    <div className="svGorR" role="radiogroup" aria-label="Tema rengi">
                      {THEME_COLORS.map((c) => (
                        <button key={c.id} type="button" role="radio" aria-checked={currentThemeIndex === c.id} style={{ ['--r' as string]: c.hex } as React.CSSProperties} onClick={() => applyThemeColor(c.hex, c.id)} title={c.name} aria-label={c.name} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Buton: Çeviri (.isTrans - TranslateIcon & .wTrans) */}
            <div className={`relative ${isTranslateOpen ? 'z-50' : ''}`} ref={translateRef}>
              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  setIsAppearanceOpen(false);
                  setIsTranslateOpen(prev => !prev);
                }}
                className={`svKd ${isTranslateOpen ? 'on' : ''}`}
                title="Dili Çevir"
                aria-label="Dili Çevir"
                aria-expanded={isTranslateOpen}
              >
                <TranslateIcon className="" />
              </button>

              {isTranslateOpen && (
                <div className="popX popTrans cSheet" role="menu" aria-label="Çeviri" ref={translateSheet}>
                  <SheetGrip />
                  <Bas ad="Çeviri" f={() => setIsTranslateOpen(false)} />
                  <div className="popBody popList">
                    {LANGUAGES.map(lang => (
                      <button
                        key={lang.code}
                        onClick={() => handleSelectLanguage(lang.code)}
                        role="menuitemradio"
                        aria-checked={selectedLang === lang.code}
                        className="popItem"
                      >
                        <span className="popTick">{selectedLang === lang.code && <CheckMarkIcon className="w-4 h-4" />}</span>
                        <span>{lang.native}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 4. Buton: Konuyu / Bağlantıyı Düzenle (.isEditPost - Blogger XML 1:1, bağlantı detayında sağ üst köşede) */}
            {isPostDetail && (
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  setIsAppearanceOpen(false);
                  setIsTranslateOpen(false);
                  onOpenNewLink();
                }}
                className="svKd isEditPost"
                title={postTitle ? `Bağlantıyı Düzenle: ${postTitle}` : 'Konuyu Düzenle'}
                aria-label="Bağlantıyı Düzenle"
              >
                <EditPostIcon className="" />
              </button>
            )}
          </div>
    </header>
  );
};
