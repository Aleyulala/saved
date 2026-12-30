import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { tamBaglantilar, tamEtiketler, tamKoleksiyonlar } from './utils/kayit';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, initializeDatabase } from './db';
import { CollectionItem, LinkItem, SortOption, TagItem, ViewMode } from './types';
import { BloggerHeader } from './components/BloggerHeader';
import { BloggerSidebar } from './components/BloggerSidebar';
import { BloggerRightSidebar } from './components/BloggerRightSidebar';
import { BloggerMobileNav } from './components/BloggerMobileNav';
import { BloggerDrawer } from './components/BloggerDrawer';
import { FloatingMenu } from './components/FloatingMenu';
import { SearchOverlayModal } from './components/SearchOverlayModal';
import { DashboardView } from './components/DashboardView';
import { LinksView } from './components/LinksView';
import { CollectionsView } from './components/CollectionsView';
import { TagsView } from './components/TagsView';
import { AddEditLinkModal } from './components/AddEditLinkModal';
import { ManageCollectionsModal } from './components/ManageCollectionsModal';
import { ManageTagsModal } from './components/ManageTagsModal';
import { LinkDetailModal } from './components/LinkDetailModal';
import { ImportExportModal } from './components/ImportExportModal';
import { SettingsModal } from './components/SettingsModal';
import { OPEN_CONTACT_EVENT } from './utils/contact';
import { CookieNotice } from './components/CookieNotice';
import { Kisayollar } from './components/Kisayollar';
import { BloggerFooter } from './components/BloggerFooter';
import { BloggerPostView } from './components/BloggerPostView';
import { BloggerPrivacyView } from './components/BloggerPrivacyView';
import { MedyaKatmani, medyaAc } from './utils/izle';
import { getStorageUsage } from './utils/exportImport';
import { getDomain } from './utils/favicon';
import { minik } from './utils/akis';
import { extractPostMedia } from './utils/mediaExtractor';
import { BLOGGER_SLIDES } from './components/BloggerHeroSlider';
import { gorunsun } from './components/Kare';

// Yükleme bitene kadar kullanılan sabit boş listeler (her çizimde yeni dizi oluşmasın)
const BOS_L: LinkItem[] = [];
const BOS_K: CollectionItem[] = [];
const BOS_E: TagItem[] = [];
import { initTvNavigation } from './utils/tvNavigation';
import { Durum, ayni, gecmisiDinle, ilerle, kayit, yerine } from './utils/gecmis';
import { katmanVar } from './utils/katman';
import { flushSync } from 'react-dom';
import { Search, Plus, Home, Bookmark, Moon, Sun, FileUp, Menu } from 'lucide-react';

type MainViewType = 
  | 'dashboard' 
  | 'links' 
  | 'pinned' 
  | 'collection' 
  | 'tag' 
  | 'collections_list' 
  | 'tags_list' 
  | 'trash'
  | 'post_detail'
  | 'privacy'
  | 'widget';

/* Adreslerde kullanılan adlar (eski adlar da açılır) → görünüm */
const ADLAR = new Map<string, MainViewType>([
  ['privacy', 'privacy'], ['politikalar', 'privacy'], ['links', 'links'], ['pinned', 'pinned'], ['collections', 'collections_list'], ['collections_list', 'collections_list'],
  ['tags', 'tags_list'], ['tags_list', 'tags_list'], ['trash', 'trash'], ['widget', 'widget'], ['topicroom-widget', 'widget']
]);
const ADRESLI = ['privacy', 'links', 'pinned', 'collections_list', 'tags_list', 'trash'];

/** Adresteki ?view= (ya da ?tab=, ?page=) ve # adı; tanınmıyorsa null. capa: # adı yeni yazıldı, önce ona bakılır */
function adrestekiGorunum(capa = false): MainViewType | null {
  const p = new URLSearchParams(window.location.search);
  const v = p.get('view') || p.get('tab') || p.get('page') || '';
  const h = window.location.hash.replace(/^#/, '').toLowerCase();
  if (p.has('widget') || p.get('id') === 'topicroom-widget') return 'widget';
  return (capa ? ADLAR.get(h) ?? ADLAR.get(v) : ADLAR.get(v) ?? ADLAR.get(h)) ?? null;
}
function ilkDurum(): Durum {
  const v = adrestekiGorunum();
  if (v === 'widget') return { view: v };
  return kayit() ?? { view: v ?? 'dashboard' };
}
/** Görünümün adresi. Koleksiyon, etiket ve bağlantı sayfaları bu cihaza özgüdür; adresleri sitenin kendisidir. */
function adres(d: Durum, ilk = false): string {
  const u = new URL(window.location.href);
  u.searchParams.delete('view');
  u.searchParams.delete('tab');
  if (d.view !== 'dashboard' || !/^\d+$/.test(u.searchParams.get('page') || '')) u.searchParams.delete('page');
  if (d.view !== 'dashboard') u.searchParams.delete('kanal');
  if (ADRESLI.includes(d.view)) u.searchParams.set('view', d.view);
  if (!ilk || ADLAR.has(u.hash.slice(1).toLowerCase())) u.hash = '';
  return u.pathname + u.search + u.hash;
}

export const App: React.FC = () => {
  // Açılış: yenilemede sekmenin geçmişindeki sayfa, yoksa adresteki ?view= ya da # adı
  const [ilk] = useState(ilkDurum);
  const [activeView, setActiveView] = useState<MainViewType>(ilk.view as MainViewType);
  const [selectedPost, setSelectedPost] = useState<LinkItem | null>(null);
  const [bekleyen, setBekleyen] = useState<number | null>(ilk.post ?? null); // kayıtları beklenen bağlantı
  const [selectedCollectionId, setSelectedCollectionId] = useState<number | null>(ilk.kol ?? null);
  const [selectedTag, setSelectedTag] = useState<string | null>(ilk.etiket ?? null);
  const [resetPageTrigger, setResetPageTrigger] = useState<number>(0);

  // Search, View & Sort States
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');

  // Storage estimation
  const [storageInfo, setStorageInfo] = useState({
    formattedUsed: '...',
    formattedQuota: '...',
    percentage: 0
  });

  // Modals, Drawer & Sidebar (Sol çekmece başlangıçta kapalı!)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  // #İletişim → Nsone Bot spotlight sinyali (her artış açık pencereyi tetikler)
  const [contactOpenSignal, setContactOpenSignal] = useState(0);
  // Her yorum düğmesi (kartlar, yazı sayfası, çekmece) İletişim penceresini açar: utils/contact.ts → openContact()
  useEffect(() => {
    const open = () => setContactOpenSignal((prev) => prev + 1);
    window.addEventListener(OPEN_CONTACT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONTACT_EVENT, open);
  }, []);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [detailLink, setDetailLink] = useState<LinkItem | null>(null);
  const [isCollectionsModalOpen, setIsCollectionsModalOpen] = useState(false);
  const [isTagsModalOpen, setIsTagsModalOpen] = useState(false);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSearchOverlayOpen, setIsSearchOverlayOpen] = useState(false);
  const [isKisayolOpen, setIsKisayolOpen] = useState(false);

  // Global Keyboard Shortcuts (Ctrl+K, /, Ctrl+F for Search Overlay)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        setIsKisayolOpen(false);
        setIsSearchOverlayOpen(prev => !prev);
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setIsKisayolOpen(false);
        setIsSearchOverlayOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Tek harfli kısayollar (tvNavigation.ts): bloglar ve Class ile aynı harfler
  const kisayol = useRef<(ad: string) => void>(() => {});
  kisayol.current = (ad) => {
    if (ad === 'yardim') setIsKisayolOpen((a) => !a);
    else if (ad === 'ara') setIsSearchOverlayOpen(true);
    else if (ad === 'ana') handleGoHome();
    else if (ad === 'menu') setIsDrawerOpen(true);
    else if (ad === 'tema') window.dispatchEvent(new Event('saved:toggle-theme'));
    else if (ad === 'icerik') document.querySelector<HTMLElement>('#mainScrollContainer :is(a[href],button:not([disabled])):not([tabindex="-1"])')?.focus();
  };
  useEffect(() => {
    const f = (e: Event) => kisayol.current((e as CustomEvent<string>).detail);
    window.addEventListener('saved:kisayol', f);
    return () => window.removeEventListener('saved:kisayol', f);
  }, []);

  // Initialize DB on start & check Bookmarklet query params
  useEffect(() => {
    initializeDatabase();
    const cleanupTv = initTvNavigation();

    const params = new URLSearchParams(window.location.search);
    const addUrl = params.get('add_url') || params.get('url');
    if (addUrl) {
      const addTitle = params.get('add_title') || params.get('title') || '';
      const addDesc = params.get('add_desc') || params.get('desc') || '';
      setEditingLink({
        url: addUrl,
        title: addTitle,
        description: addDesc,
        collectionId: null,
        tags: [],
        isPinned: false,
        isArchived: false,
        isRead: false,
        isTrash: false,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      setIsAddModalOpen(true);
      window.history.replaceState(window.history.state, document.title, window.location.pathname);
    }

    return () => {
      cleanupTv();
    };
  }, []);

  const updateStorage = async () => {
    const stats = await getStorageUsage();
    const pct = stats.quotaBytes > 0 ? (stats.usedBytes / stats.quotaBytes) * 100 : 0;
    setStorageInfo({
      formattedUsed: stats.formattedUsed,
      formattedQuota: stats.formattedQuota,
      percentage: pct
    });
  };

  useEffect(() => {
    updateStorage();
  }, []);

  // Reactive IndexedDB data via Dexie
  const hamBaglanti = useLiveQuery(() => db.links.toArray().then(tamBaglantilar), []);
  const hamKoleksiyon = useLiveQuery(() => db.collections.toArray().then(tamKoleksiyonlar), []);
  const allLinks = hamBaglanti || BOS_L;
  const collections = hamKoleksiyon || BOS_K;
  const tags = useLiveQuery(() => db.tags.toArray().then(tamEtiketler), []) || BOS_E;

  // Açık bağlantının güncel hâli: sabitleme, not ya da düzenleme anında ekrana yansır
  const acikYazi = useMemo(() => (selectedPost?.id ? allLinks.find((l) => l.id === selectedPost.id) ?? selectedPost : selectedPost), [allLinks, selectedPost]);
  // Tepedeki kapak ışığının resmi: açık bağlantının kapağı, yoksa ilk slayt
  const isik = useMemo(() => {
    const u = activeView === 'post_detail' && acikYazi ? acikYazi.thumbnail || extractPostMedia(acikYazi).primaryImage : '';
    return minik(u) || minik(BLOGGER_SLIDES[0].imageUrl);
  }, [activeView, acikYazi]);
  const acikAyrinti = useMemo(() => (detailLink?.id ? allLinks.find((l) => l.id === detailLink.id) ?? detailLink : detailLink), [allLinks, detailLink]);

  // Map collections for O(1) lookups
  const collectionMap = useMemo(() => {
    const map = new Map<number, CollectionItem>();
    collections.forEach((c) => {
      if (c.id) map.set(c.id, c);
    });
    return map;
  }, [collections]);

  // Realtime counters
  const counts = useMemo(() => {
    let all = 0;
    let pinned = 0;
    let trash = 0;
    const colCounts: Record<number, number> = {};
    const tagCounts: Record<string, number> = {};

    allLinks.forEach((link) => {
      if (link.isTrash) {
        trash++;
        return;
      }
      all++;
      if (link.isPinned) pinned++;

      if (link.collectionId) {
        colCounts[link.collectionId] = (colCounts[link.collectionId] || 0) + 1;
      }

      if (link.tags) {
        link.tags.forEach((t) => {
          tagCounts[t] = (tagCounts[t] || 0) + 1;
        });
      }
    });

    return {
      all,
      pinned,
      trash,
      collections: colCounts,
      tags: tagCounts
    };
  }, [allLinks]);

  // Filtered links for current view
  const currentViewLinks = useMemo(() => {
    let items = allLinks.filter((link) => {
      if (activeView === 'trash') return link.isTrash;
      if (link.isTrash) return false;

      switch (activeView) {
        case 'pinned':
          return link.isPinned;
        case 'collection':
          return link.collectionId === selectedCollectionId;
        case 'tag':
          return link.tags && selectedTag && link.tags.includes(selectedTag);
        case 'links':
        default:
          return true;
      }
    });

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      items = items.filter((link) => {
        return (
          link.title?.toLowerCase().includes(q) ||
          link.url.toLowerCase().includes(q) ||
          link.description?.toLowerCase().includes(q) ||
          link.notes?.toLowerCase().includes(q) ||
          (link.tags && link.tags.some((t) => t.toLowerCase().includes(q)))
        );
      });
    }

    return items.sort((a, b) => {
      switch (sortBy) {
        case 'date_asc':
          return a.createdAt - b.createdAt;
        case 'title_asc':
          return (a.title || a.url).localeCompare(b.title || b.url);
        case 'title_desc':
          return (b.title || b.url).localeCompare(a.title || a.url);
        case 'domain':
          return getDomain(a.url).localeCompare(getDomain(b.url));
        case 'date_desc':
        default:
          return b.createdAt - a.createdAt;
      }
    });
  }, [allLinks, activeView, selectedCollectionId, selectedTag, searchQuery, sortBy]);

  // Actions
  const handleSaveLink = async (data: Partial<LinkItem>) => {
    if (editingLink && editingLink.id) {
      const eski = await db.links.get(editingLink.id);
      // Formda olmayan iki alan (okundu, arşiv) düzenlerken değişmez
      const { isRead: _r, isArchived: _a, ...degisen } = data;
      await db.links.update(editingLink.id, {
        ...degisen,
        pinnedAt: data.isPinned ? (eski?.isPinned ? eski.pinnedAt ?? eski.updatedAt : Date.now()) : undefined,
        updatedAt: Date.now()
      });
    } else {
      await db.links.add({
        url: data.url!,
        title: data.title || data.url!,
        description: data.description || '',
        collectionId: data.collectionId ?? null,
        tags: data.tags || [],
        notes: data.notes || '',
        isPinned: data.isPinned || false,
        isRead: data.isRead || false,
        isArchived: data.isArchived || false,
        isTrash: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        ...(data.isPinned ? { pinnedAt: Date.now() } : {}),
        ...(data.thumbnail ? { thumbnail: data.thumbnail } : {}),
        ...(data.rss ? { rss: data.rss } : {})
      });
    }
    // Yeni etiketler, bağlantı yeni de olsa düzenlense de Etiketler sayfasına girer
    for (const t of data.tags || []) {
      const exists = await db.tags.where('name').equalsIgnoreCase(t).first();
      if (!exists) await db.tags.add({ name: t.toLowerCase() });
    }
    updateStorage();
  };

  const handleOpenPostPage = (link: LinkItem) => {
    setSelectedPost(link);
    setActiveView('post_detail');
  };

  const handleGoHome = () => {
    setActiveView('dashboard');
    setSelectedPost(null);
    setSelectedCollectionId(null);
    setSelectedTag(null);
    setSearchQuery('');
    setResetPageTrigger((prev) => prev + 1);
    // Zaten ana sayfadaysa yalnız ?page=3 gibi bir sayfadan ya da kanaldan ilk sayfaya dönülür
    if (activeView === 'dashboard' && /[?&](page|kanal)=/.test(window.location.search)) ilerle(null, window.location.pathname);
    const mainContainer = document.getElementById('mainScrollContainer');
    if (mainContainer) {
      mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePin = async (id: number, current: boolean) => {
    await db.links.update(id, { isPinned: !current, pinnedAt: current ? undefined : Date.now(), updatedAt: Date.now() });
  };

  const handleToggleRead = async (id: number, current: boolean) => {
    await db.links.update(id, { isRead: !current, updatedAt: Date.now() });
  };

  const handleToggleArchive = async (id: number, current: boolean) => {
    await db.links.update(id, { isArchived: !current, updatedAt: Date.now() });
  };

  const handleMoveToTrash = async (id: number) => {
    await db.links.update(id, { isTrash: true, updatedAt: Date.now() });
    updateStorage();
  };

  const handleRestoreFromTrash = async (id: number) => {
    await db.links.update(id, { isTrash: false, updatedAt: Date.now() });
    updateStorage();
  };

  const handlePermanentDelete = async (id: number) => {
    await db.links.delete(id);
    setDetailLink((d) => (d?.id === id ? null : d));
    if (selectedPost?.id === id) handleGoHome();
    updateStorage();
  };

  const handleEmptyTrash = async () => {
    if (!window.confirm(`Çöp kutusundaki ${counts.trash} bağlantı kalıcı olarak silinsin mi? Bu geri alınamaz.`)) return;
    await db.links.filter((l) => l.isTrash).delete();
    updateStorage();
  };

  const handleUpdateNotes = async (id: number, notes: string) => {
    await db.links.update(id, { notes, updatedAt: Date.now() });
    if (detailLink && detailLink.id === id) {
      setDetailLink({ ...detailLink, notes });
    }
  };

  const handleAddCollection = async (data: { name: string; description?: string; color: string }) => {
    await db.collections.add({
      name: data.name,
      description: data.description,
      color: data.color,
      createdAt: Date.now()
    });
  };

  const handleUpdateCollection = async (id: number, data: { name: string; description?: string; color: string }) => {
    await db.collections.update(id, data);
  };

  const handleDeleteCollection = async (id: number) => {
    await db.links.where('collectionId').equals(id).modify({ collectionId: null });
    await db.collections.delete(id);
  };

  const handleAddTag = async (name: string) => {
    const exists = await db.tags.where('name').equalsIgnoreCase(name).first();
    if (!exists) {
      await db.tags.add({ name });
    }
  };

  const handleDeleteTag = async (name: string) => {
    await db.tags.where('name').equalsIgnoreCase(name).delete();
    const linksWithTag = await db.links.where('tags').equals(name).toArray();
    for (const l of linksWithTag) {
      if (l.id) {
        await db.links.update(l.id, {
          tags: l.tags.filter((t) => t.toLowerCase() !== name.toLowerCase())
        });
      }
    }
  };

  // Mobile Bottom Bar active mapper
  const mobileCurrentTab = useMemo(() => {
    if (activeView === 'dashboard') return 'dashboard';
    if (activeView === 'links' || activeView === 'pinned') return 'links';
    if (activeView === 'collection' || activeView === 'collections_list') return 'collections';
    if (activeView === 'tag' || activeView === 'tags_list') return 'tags';
    return 'dashboard';
  }, [activeView]);

  // Geri tuşu: sayfa değişince yeni kayıt, Geri'de kayıttaki sayfa ve kaydırma yeri
  const yeriniAl = useRef(false);
  const ilkSayfa = useRef(true);
  const durum: Durum = {
    view: activeView,
    kol: activeView === 'collection' ? selectedCollectionId : null,
    etiket: activeView === 'tag' ? selectedTag : null,
    post: activeView === 'post_detail' ? selectedPost?.id ?? bekleyen : null
  };
  const sonDurum = useRef({ durum, allLinks });
  sonDurum.current = { durum, allLinks };
  useLayoutEffect(() => {
    if (activeView === 'widget') return;
    const k = kayit();
    if (!k || yeriniAl.current) yerine(durum, adres(durum, !k));
    else if (!ayni(k, durum)) ilerle(durum, adres(durum));
    yeriniAl.current = false;
    // Her sayfa baştan açılır (ilk açılışta dokunulmaz)
    if (!ilkSayfa.current) document.getElementById('mainScrollContainer')?.scrollTo({ top: 0, behavior: 'instant' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView, durum.kol, durum.etiket, durum.post]);
  useEffect(() => {
    if (ilkSayfa.current) { ilkSayfa.current = false; return; }
    if (katmanVar()) return;
    // Ekran okuyucu ve klavye yeni sayfanın başlığından sürer
    const h = document.querySelector<HTMLElement>('.svOrta h1');
    if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); }
  }, [activeView, durum.kol, durum.etiket, durum.post]);
  useEffect(() => gecmisiDinle((k) => {
    let hedef: Durum | null = k;
    if (!hedef) {
      // Adres çubuğuna yazılan ya da tıklanan #ad
      const v = adrestekiGorunum(true);
      hedef = v ? { view: v } : sonDurum.current.durum;
      yerine(hedef, adres(hedef, true));
    }
    const h = hedef;
    const yazi = h.post ? sonDurum.current.allLinks.find((l) => l.id === h.post) ?? null : null;
    flushSync(() => {
      setActiveView(h.view as MainViewType);
      if (h.kol) setSelectedCollectionId(h.kol);
      if (h.etiket) setSelectedTag(h.etiket);
      setSelectedPost(yazi);
      setBekleyen(h.post && !yazi ? h.post : null);
    });
    const kap = () => document.getElementById('mainScrollContainer')?.scrollTo({ top: k?.y ?? 0, behavior: 'instant' });
    kap();
    requestAnimationFrame(kap);
  }), []);
  // Yenilemede ya da Geri'de kaydı aranan bağlantı; silinmişse ana sayfa
  useEffect(() => {
    if (bekleyen == null || !hamBaglanti) return;
    const l = hamBaglanti.find((x) => x.id === bekleyen);
    setBekleyen(null);
    if (l) setSelectedPost(l);
    else { yeriniAl.current = true; setActiveView('dashboard'); }
  }, [bekleyen, hamBaglanti]);
  // Silinmiş koleksiyonun sayfasında kalınmaz
  useEffect(() => {
    if (activeView !== 'collection' || !hamKoleksiyon || hamKoleksiyon.some((c) => c.id === selectedCollectionId)) return;
    yeriniAl.current = true;
    setActiveView('collections_list');
  }, [activeView, hamKoleksiyon, selectedCollectionId]);

  if (activeView === 'widget') {
    const iframeSrc = `./widget.html${window.location.search || ''}${window.location.hash || ''}`;
    return (
      <div id="topicroom-widget" className="w-full h-dvh bg-zemin flex flex-col p-0 m-0 overflow-hidden">
        <iframe
          src={iframeSrc}
          className="w-full h-full border-0 bg-transparent block"
          title="Topicroom Sohbet"
          allow="clipboard-write"
        />
      </div>
    );
  }

  return (
    <div className="svKok" style={{ '--gx-kapak': `url("${isik}")` } as React.CSSProperties}>
      <CookieNotice onOpenPolicy={() => setActiveView('privacy')} />
      {isKisayolOpen && <Kisayollar onClose={() => setIsKisayolOpen(false)} />}
      
      {/* 1. ÜST BAR: Blogger Header (.mainH - Fixed at Top) */}
      <BloggerHeader
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onOpenRightSidebar={() => setIsRightDrawerOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (q.trim() && activeView !== 'links') {
            setActiveView('links');
          }
        }}
        onOpenNewLink={() => {
          if (activeView === 'post_detail' && acikYazi) {
            setEditingLink(acikYazi);
            setIsAddModalOpen(true);
          } else {
            setEditingLink(null);
            setIsAddModalOpen(true);
          }
        }}
        isPostDetail={activeView === 'post_detail' && !!acikYazi}
        postTitle={acikYazi?.title}
        onOpenImportExport={() => setIsImportExportOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onGoHome={handleGoHome}
        onOpenPinned={() => {
          setActiveView('pinned');
          setSearchQuery('');
        }}
        bookmarkedLinks={allLinks.filter(l => l.isPinned && !l.isTrash && !l.isArchived)}
        onOpenBookmarkedPost={handleOpenPostPage}
        onRemoveBookmark={handleTogglePin}
        onOpenSearchModal={() => setIsSearchOverlayOpen(true)}
      />

      {/* 2. ANA GÖVDE: SOL BAR + ORTA İÇERİK + SAĞ BAR */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        
        {/* Bilgisayarda soldaki kareli şerit */}
        <BloggerSidebar
          currentTab={activeView}
          onGoHome={handleGoHome}
          onOpenSearch={() => setIsSearchOverlayOpen(true)}
          onOpenDrawer={() => setIsDrawerOpen(true)}
        />

        {/* BİRLEŞİK KAYDIRMA ALANI: Orta İçerik ve Sağ Bar BİRLİKTE Kayar (.mainW) */}
        <div 
          id="mainScrollContainer"
          className="flex-1 h-full overflow-y-auto overflow-x-hidden min-w-0 bg-zemin flex flex-col justify-between"
        >
          {/* Ana İçerik ve Sağ Bar Konteyneri */}
          <div className="w-full flex-1">
            <div className={activeView === 'dashboard' ? 'svIc ev' : 'svIc'}>
              <div className="svIki">
                
                {/* ORTA BÖLÜM: Ana İçerik Alanı (.blogB - 897px+ Masaüstü / El Konsolunda calc(100%-325px)) */}
                <main className="svOrta">
                {activeView === 'dashboard' && (
                  <DashboardView
                    links={allLinks}
                    collections={collections}
                    tagsCount={tags.length}
                    pinnedCount={counts.pinned}
                    collectionMap={collectionMap}
                    resetPageTrigger={resetPageTrigger}
                    onNavigateTab={(tab) => {
                      setActiveView(tab);
                      setSearchQuery('');
                    }}
                    onSelectTag={(tag) => {
                      setSelectedTag(tag);
                      setActiveView('tag');
                      setSearchQuery('');
                    }}
                    onViewAllRecent={() => {
                      setActiveView('links');
                      setSearchQuery('');
                    }}
                    onViewCollection={(id) => {
                      setSelectedCollectionId(id);
                      setActiveView('collection');
                      setSearchQuery('');
                    }}
                    onOpenNewLink={() => {
                      setEditingLink(null);
                      setIsAddModalOpen(true);
                    }}
                    onOpenDetail={(link) => setDetailLink(link)}
                    onOpenPostPage={handleOpenPostPage}
                    onTogglePin={handleTogglePin}
                    onToggleRead={handleToggleRead}
                    onToggleArchive={handleToggleArchive}
                    onMoveToTrash={handleMoveToTrash}
                    onEditLink={(link) => {
                      setEditingLink(link);
                      setIsAddModalOpen(true);
                    }}
                    onOpenMedia={medyaAc}
                    onOpenContact={() => {
                      setContactOpenSignal((prev) => prev + 1);
                    }}
                  />
                )}

                {activeView === 'post_detail' && acikYazi && (
                  <BloggerPostView
                    link={acikYazi}
                    allLinks={allLinks}
                    collection={acikYazi.collectionId ? collectionMap.get(acikYazi.collectionId) : undefined}
                    onBack={handleGoHome}
                    onNavigatePost={setSelectedPost}
                    onTogglePin={handleTogglePin}
                    onToggleRead={handleToggleRead}
                    onToggleArchive={handleToggleArchive}
                    onMoveToTrash={handleMoveToTrash}
                    onEdit={(link) => {
                      setEditingLink(link);
                      setIsAddModalOpen(true);
                    }}
                    onOpenMedia={medyaAc}
                    onSelectTag={(tag) => {
                      setSelectedTag(tag);
                      setActiveView('tag');
                      setSearchQuery('');
                    }}
                  />
                )}

                {activeView === 'privacy' && (
                  <BloggerPrivacyView
                    onBack={handleGoHome}
                    onGoHome={handleGoHome}
                    onOpenMedia={medyaAc}
                  />
                )}

          {activeView === 'links' && (
            <LinksView
              title="Tüm Bağlantılar"
              subtitle="Tüm kayıtlı web bağlantılarınız ve yer imleriniz"
              links={currentViewLinks}
              collections={collections}
              collectionMap={collectionMap}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onOpenNewLink={() => {
                setEditingLink(null);
                setIsAddModalOpen(true);
              }}
              onOpenDetail={(link) => setDetailLink(link)}
              onTogglePin={handleTogglePin}
              onToggleRead={handleToggleRead}
              onToggleArchive={handleToggleArchive}
              onMoveToTrash={handleMoveToTrash}
              onEditLink={(link) => {
                setEditingLink(link);
                setIsAddModalOpen(true);
              }}
            />
          )}

          {activeView === 'pinned' && (
            <LinksView
              title="Etkileşimler"
              subtitle="Favori ve sabitlenmiş yer imleriniz"
              links={currentViewLinks}
              collections={collections}
              collectionMap={collectionMap}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onOpenNewLink={() => {
                setEditingLink(null);
                setIsAddModalOpen(true);
              }}
              onOpenDetail={(link) => setDetailLink(link)}
              onTogglePin={handleTogglePin}
              onToggleRead={handleToggleRead}
              onToggleArchive={handleToggleArchive}
              onMoveToTrash={handleMoveToTrash}
              onEditLink={(link) => {
                setEditingLink(link);
                setIsAddModalOpen(true);
              }}
            />
          )}

          {activeView === 'collection' && selectedCollectionId && (
            <LinksView
              title={collectionMap.get(selectedCollectionId)?.name || 'Koleksiyon'}
              subtitle={collectionMap.get(selectedCollectionId)?.description}
              links={currentViewLinks}
              collections={collections}
              collectionMap={collectionMap}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onOpenNewLink={() => {
                setEditingLink(null);
                setIsAddModalOpen(true);
              }}
              onOpenDetail={(link) => setDetailLink(link)}
              onTogglePin={handleTogglePin}
              onToggleRead={handleToggleRead}
              onToggleArchive={handleToggleArchive}
              onMoveToTrash={handleMoveToTrash}
              onEditLink={(link) => {
                setEditingLink(link);
                setIsAddModalOpen(true);
              }}
            />
          )}

          {activeView === 'tag' && selectedTag && (
            <LinksView
              title={`#${selectedTag}`}
              subtitle="Etiketlenen bağlantılar"
              links={currentViewLinks}
              collections={collections}
              collectionMap={collectionMap}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onOpenNewLink={() => {
                setEditingLink(null);
                setIsAddModalOpen(true);
              }}
              onOpenDetail={(link) => setDetailLink(link)}
              onTogglePin={handleTogglePin}
              onToggleRead={handleToggleRead}
              onToggleArchive={handleToggleArchive}
              onMoveToTrash={handleMoveToTrash}
              onEditLink={(link) => {
                setEditingLink(link);
                setIsAddModalOpen(true);
              }}
            />
          )}

          {activeView === 'collections_list' && (
            <CollectionsView
              collections={collections}
              counts={counts.collections}
              onSelectCollection={(id) => {
                setSelectedCollectionId(id);
                setActiveView('collection');
              }}
              onOpenManageCollections={() => setIsCollectionsModalOpen(true)}
            />
          )}

          {activeView === 'tags_list' && (
            <TagsView
              tags={tags}
              counts={counts.tags}
              onSelectTag={(tag) => {
                setSelectedTag(tag);
                setActiveView('tag');
              }}
              onOpenManageTags={() => setIsTagsModalOpen(true)}
            />
          )}

          {activeView === 'trash' && (
            <LinksView
              title="Çöp Kutusu"
              subtitle="Silinen bağlantılar burada saklanır. Kalıcı olarak silebilir veya geri yükleyebilirsiniz."
              links={currentViewLinks}
              collections={collections}
              collectionMap={collectionMap}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onOpenNewLink={() => {}}
              onOpenDetail={(link) => setDetailLink(link)}
              onTogglePin={() => {}}
              onToggleRead={() => {}}
              onToggleArchive={() => {}}
              onMoveToTrash={() => {}}
              onRestoreFromTrash={handleRestoreFromTrash}
              onPermanentDelete={handlePermanentDelete}
              onEditLink={() => {}}
              isTrashView={true}
              onEmptyTrash={handleEmptyTrash}
            />
          )}

              </main>

              {/* SAĞ BAR: Popüler Post, Etiketler, Bize Ulaşın (.sideB - 897px+ Masaüstü / El Konsolunda 300px Sabit) */}
              <aside className="svYan" onFocus={gorunsun}>
                <BloggerRightSidebar
                  pinnedLinks={allLinks.filter(l => l.isPinned && !l.isTrash && !l.isArchived)}
                  allLinks={allLinks}
                  collections={collections}
                  tags={tags}
                  counts={counts}
                  onSelectCollection={(id) => {
                    setSelectedCollectionId(id);
                    setActiveView('collection');
                    setSearchQuery('');
                  }}
                  onSelectTag={(tag) => {
                    setSelectedTag(tag);
                    setActiveView('tag');
                    setSearchQuery('');
                  }}
                  onOpenPostPage={handleOpenPostPage}
                  onTogglePin={handleTogglePin}
                  isDrawerOpen={isRightDrawerOpen}
                  onCloseDrawer={() => setIsRightDrawerOpen(false)}
                  contactOpenSignal={contactOpenSignal}
                />
              </aside>

              </div>
            </div>
          </div>

          {/* Alt bilgi Bölümü (.mainF) - Tam Genişlik (Full Width) */}
          <BloggerFooter onOpenPrivacy={() => setActiveView('privacy')} />
        </div>

      </div>

      {/* Blogger Mobile Fixed Bottom Navigation Bar (.mobM / .mobC) */}
      <BloggerMobileNav
        currentTab={
          activeView === 'dashboard' ? 'dashboard' :
          activeView === 'pinned' ? 'pinned' :
          activeView === 'collection' ? 'collection' :
          activeView === 'tag' ? 'tag' :
          activeView === 'trash' ? 'trash' : 'links'
        }
        onGoHome={handleGoHome}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onOpenSearch={() => {
          setIsSearchOverlayOpen(true);
        }}
        onOpenContact={() => setContactOpenSignal((prev) => prev + 1)}
      />

      {/* Blogger Float Sistemi: Hızlı İşlemler (.qeF) & Başa Dön / İlerleme (.tTb) */}
      <FloatingMenu
        gizli={activeView === 'dashboard'}
        onOpenNewLink={() => {
          setEditingLink(null);
          setIsAddModalOpen(true);
        }}
        onOpenSearch={() => {
          setIsSearchOverlayOpen(true);
        }}
        onOpenCollections={() => {
          setActiveView('collections_list');
        }}
        onOpenSettings={() => {
          setIsSettingsOpen(true);
        }}
        onOpenImportExport={() => {
          setIsImportExportOpen(true);
        }}
        onOpenTags={() => {
          setActiveView('tags_list');
        }}
        onOpenAllLinks={() => {
          setActiveView('links');
        }}
        onOpenPinned={() => {
          setActiveView('pinned');
          setSearchQuery('');
        }}
        onToggleViewMode={() => {
          setViewMode(prev => prev === 'grid' ? 'list' : 'grid');
        }}
        viewMode={viewMode}
      />

      {/* Blogger Side Drawer (.mainL / .mnBr) */}
      <BloggerDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        currentTab={activeView}
        onSelectTab={(tab) => {
          if (tab === 'dashboard') {
            handleGoHome();
          } else {
            setActiveView(tab);
            setSearchQuery('');
          }
        }}
        onOpenNewLink={() => {
          setEditingLink(null);
          setIsAddModalOpen(true);
        }}
        onOpenImportExport={() => setIsImportExportOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Modals */}
      <AddEditLinkModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingLink(null);
        }}
        onSave={handleSaveLink}
        editingLink={editingLink}
        collections={collections}
        allTags={tags}
        defaultCollectionId={selectedCollectionId}
      />

      <ManageCollectionsModal
        isOpen={isCollectionsModalOpen}
        onClose={() => setIsCollectionsModalOpen(false)}
        collections={collections}
        onAddCollection={handleAddCollection}
        onUpdateCollection={handleUpdateCollection}
        onDeleteCollection={handleDeleteCollection}
      />

      <ManageTagsModal
        isOpen={isTagsModalOpen}
        onClose={() => setIsTagsModalOpen(false)}
        tags={tags}
        tagCounts={counts.tags}
        onAddTag={handleAddTag}
        onDeleteTag={handleDeleteTag}
      />

      <LinkDetailModal
        isOpen={!!acikAyrinti}
        onClose={() => setDetailLink(null)}
        link={acikAyrinti}
        collection={acikAyrinti?.collectionId ? collectionMap.get(acikAyrinti.collectionId) : undefined}
        onEdit={(link) => {
          setDetailLink(null);
          setEditingLink(link);
          setIsAddModalOpen(true);
        }}
        onRestore={handleRestoreFromTrash}
        onPermanentDelete={handlePermanentDelete}
        onUpdateNotes={handleUpdateNotes}
        onTogglePin={handleTogglePin}
        onToggleRead={handleToggleRead}
        onToggleArchive={handleToggleArchive}
        onMoveToTrash={handleMoveToTrash}
      />

      <ImportExportModal
        isOpen={isImportExportOpen}
        onClose={() => setIsImportExportOpen(false)}
        onDataChanged={updateStorage}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        storageInfo={storageInfo}
        totalLinks={counts.all + counts.trash}
        totalCollections={collections.length}
        totalTags={tags.length}
        onRefreshData={updateStorage}
      />

      {/* Gelişmiş Arama / Bul Paneli (saved-main Search Overlay & Engine Switcher) */}
      <SearchOverlayModal
        isOpen={isSearchOverlayOpen}
        onClose={() => setIsSearchOverlayOpen(false)}
        initialQuery={searchQuery}
        onApplySearchQuery={(q) => {
          setSearchQuery(q);
          setActiveView('links');
        }}
        onSelectLink={(link) => {
          setSelectedPost(link);
          setActiveView('post_detail');
        }}
      />

      {/* Tam ekran görüntüleyici (bütün sitelerde ortak) */}
      <MedyaKatmani />

    </div>
  );
};

export default App;
