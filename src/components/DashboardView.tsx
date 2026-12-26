import React, { useState, useMemo, useEffect, useRef } from 'react';
import { CollectionItem, LinkItem } from '../types';
import { LinkCard } from './LinkCard';
import { BloggerHeroSlider, KareResmi } from './BloggerHeroSlider';
import { BloggerNotificationBar } from './BloggerNotificationBar';
import { BloggerPager } from './BloggerPager';
import { MediaItem } from './UniversalMediaModal';
import { Akis } from './Akis';
import { donuyor, ilerle } from '../utils/gecmis';
import { Cizim, Serit, bloklar, cizimSec } from './Kare';

interface DashboardViewProps {
  links: LinkItem[];
  collections: CollectionItem[];
  tagsCount: number;
  pinnedCount: number;
  collectionMap: Map<number, CollectionItem>;
  resetPageTrigger?: number;
  onViewAllRecent: () => void;
  onViewCollection: (id: number) => void;
  onNavigateTab?: (tab: 'links' | 'pinned' | 'collections_list' | 'tags_list') => void;
  onSelectTag?: (tag: string) => void;
  onOpenNewLink: () => void;
  onOpenDetail: (link: LinkItem) => void;
  onOpenPostPage: (link: LinkItem) => void;
  onTogglePin: (id: number, current: boolean) => void;
  onToggleRead: (id: number, current: boolean) => void;
  onToggleArchive: (id: number, current: boolean) => void;
  onMoveToTrash: (id: number) => void;
  onEditLink: (link: LinkItem) => void;
  onOpenMedia?: (items: MediaItem[], initialIndex?: number) => void;
  onOpenContact?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  links,
  collections,
  tagsCount,
  pinnedCount,
  collectionMap,
  resetPageTrigger,
  onViewAllRecent,
  onViewCollection,
  onNavigateTab,
  onSelectTag,
  onOpenNewLink,
  onOpenDetail,
  onOpenPostPage,
  onTogglePin,
  onToggleRead,
  onToggleArchive,
  onMoveToTrash,
  onEditLink,
  onOpenMedia,
  onOpenContact
}) => {
  const activeLinks = links.filter(l => !l.isTrash && !l.isArchived);
  
  // 1. Kategoriler: "Konu Dışı" her zaman ilk sırada (Sayfa 1'de) yer alır
  const sortedCollections = useMemo(() => {
    const list = [...collections];
    list.sort((a, b) => {
      const isA = a.name.toLowerCase().includes('konu dışı');
      const isB = b.name.toLowerCase().includes('konu dışı');
      if (isA && !isB) return -1;
      if (!isA && isB) return 1;
      return 0;
    });

    if (!list.some(c => c.name.toLowerCase().includes('konu dışı'))) {
      list.unshift({
        id: -999,
        name: 'Konu Dışı',
        color: '#9aa0a6',
        icon: 'messages-square',
        description: 'Genel sohbet, öneriler ve konu dışı paylaşımlar',
        createdAt: Date.now()
      });
    }
    return list;
  }, [collections]);

  // Sabitlenen bağlantılar (en çok 15 kare: üç dolu blok); son sabitlenen başta
  const pinned = useMemo(() => activeLinks.filter(l => l.isPinned).sort((a, b) => (b.pinnedAt ?? b.updatedAt) - (a.pinnedAt ?? a.updatedAt)).slice(0, 15), [links]);

  // Koleksiyonların gerçek üyeleri (karelerdeki sayılar buradan gelir)
  const linksByCollection = useMemo(() => {
    const map: Record<number, LinkItem[]> = {};
    activeLinks.forEach(l => {
      if (l.collectionId) {
        if (!map[l.collectionId]) map[l.collectionId] = [];
        map[l.collectionId].push(l);
      }
    });
    return map;
  }, [links]);

  // Sayfalama (Blogger Plus UI 1 2 3 4 5... Pager Motoru)
  const POSTS_PER_PAGE = 6;
  const [currentPage, setCurrentPage] = useState<number>(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('page');
      const n = parseInt(p || '1', 10);
      return !isNaN(n) && n >= 1 ? n : 1;
    } catch {
      return 1;
    }
  });

  // SAVED logosu veya harici Home tetiklendiğinde sayfa 1'e dön
  const ilkTetik = useRef(resetPageTrigger);
  useEffect(() => {
    if (resetPageTrigger !== ilkTetik.current) setCurrentPage(1);
  }, [resetPageTrigger]);

  // URL değişikliklerini dinle
  useEffect(() => {
    const handleUrlChange = () => {
      if (donuyor()) return;
      try {
        const p = new URLSearchParams(window.location.search).get('page');
        const n = parseInt(p || '1', 10);
        setCurrentPage(!isNaN(n) && n >= 1 ? n : 1);
      } catch {}
    };
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  const totalPages = Math.max(1, Math.ceil(activeLinks.length / POSTS_PER_PAGE));

  // Geçerli sayfanın gönderileri (En Son Yayınlar: Sayfaya göre 6'şar 6'şar değişir)
  const latestPosts = useMemo(() => {
    const available = [...activeLinks].sort((x, y) => y.createdAt - x.createdAt);
    const startIdx = (currentPage - 1) * POSTS_PER_PAGE;
    const slice = available.slice(startIdx, startIdx + POSTS_PER_PAGE);
    if (slice.length === 0) {
      return available.slice(0, POSTS_PER_PAGE);
    }
    return slice;
  }, [links, currentPage]);

  // "Konu Dışı" slaydı: Blogger'daki gibi her sayfada, En Son Yayınlar ile sayfalama arasında görünür
  const konuCollection = useMemo(
    () => sortedCollections.find(c => c.name.toLowerCase().includes('konu dışı')),
    [sortedCollections]
  );
  const konuGercek = (konuCollection?.id && linksByCollection[konuCollection.id]) || null;
  // Koleksiyon boşsa forum ve sohbet bağlantıları gösterilir; o zaman "Tümü" bütün bağlantılara gider
  const konuLinks = useMemo(() => {
    if (konuGercek) return konuGercek.slice(0, 12);
    const yedek = activeLinks.filter(l =>
      l.tags.some(t => /konu|forum|sozluk|topluluk/.test(t.toLowerCase())) ||
      /forum|sohbet/.test(l.title.toLowerCase()) ||
      (l.collectionId && collectionMap.get(l.collectionId)?.name.toLowerCase() === 'forum')
    );
    return (yedek.length > 0 ? yedek : activeLinks).slice(0, 12);
  }, [konuGercek, links, collectionMap]);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    setCurrentPage(newPage);
    try {
      const url = new URL(window.location.href);
      if (newPage === 1) {
        url.searchParams.delete('page');
      } else {
        url.searchParams.set('page', String(newPage));
      }
      ilerle(null, url.pathname + url.search + url.hash);
    } catch {}

    const az = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('latestPostsAnchor')?.scrollIntoView({ behavior: az ? 'instant' : 'smooth', block: 'start' });
  };

  const simdi = new Date();
  const saat = simdi.getHours();
  const selam = saat < 5 ? 'İyi geceler' : saat < 11 ? 'Günaydın' : saat < 18 ? 'İyi günler' : 'İyi akşamlar';
  const rastgele = () => { const l = activeLinks[Math.floor(Math.random() * activeLinks.length)]; if (l) onOpenPostPage(l); };
  const koleksiyonlar = useMemo(
    () => collections.map(c => ({ c, n: (c.id && linksByCollection[c.id]?.length) || 0 })).sort((x, y) => y.n - x.n).slice(0, 15),
    [collections, linksByCollection]
  );
  const kisayol: [string, number, string, () => void][] = [
    ['Tümü', activeLinks.length, 'kristal', () => onNavigateTab?.('links')],
    ['Sabit', pinnedCount, 'bayrak', () => onNavigateTab?.('pinned')],
    ['Koleksiyon', collections.length, 'kup', () => onNavigateTab?.('collections_list')],
    ['Etiket', tagsCount, 'hedef', () => onNavigateTab?.('tags_list')]
  ];
  const TAM: Record<string, string> = { 'Tümü': 'Tüm bağlantılar', Sabit: 'Sabitlenenler', Koleksiyon: 'Koleksiyonlar', Etiket: 'Etiketler' };

  return (
    <div className="svAna">
      <h1 className="sr-only">NESCİONE</h1>

      {/* Başlangıç ekranı: eylemler, canlı kare, selam */}
      <div className="svPano svUst">
        <div className="svBlok svIs">
          <button type="button" className="svKr orta dolu" onClick={onOpenNewLink}><Cizim ad="arti" /><b>Yeni bağlantı</b></button>
          {kisayol.map(([ad, n, cz, f]) => (
            <button key={ad} type="button" className="svKr kucuk" onClick={f} title={TAM[ad]} aria-label={`${TAM[ad]}: ${n}`}><Cizim ad={cz} /><i>{n}</i><b>{ad}</b></button>
          ))}
        </div>
        <BloggerHeroSlider collections={collections} onSelectCollection={onViewCollection} onFilterTag={onSelectTag} onOpenMedia={onOpenMedia} />
        <div className="svBlok svSelam">
          <div className="svKr orta svGun"><Cizim ad={saat >= 5 && saat < 18 ? 'gunes' : 'ay'} /><b>{selam}</b><small>{simdi.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}</small></div>
          <button type="button" className="svKr orta hafif" onClick={rastgele} disabled={!activeLinks.length}><Cizim ad="simsek" /><b>Şansıma aç</b><small>{activeLinks.length} bağlantıdan biri</small></button>
        </div>
      </div>

      <BloggerNotificationBar onOpenContact={onOpenContact} />

      {pinned.length > 0 && (
        <section className="svBol" aria-label="Sabitlenenler">
          <div className="svB"><Cizim ad="bayrak" /><h2>Sabitlenenler</h2><button type="button" className="svHep" onClick={() => onNavigateTab?.('pinned')}>Tümü</button></div>
          <div className="svPano">
            {bloklar(pinned).map((k, i) => (
              <div className="svBlok" key={i}>{k.map(({ boy, x }) => <LinkCard key={x.id} link={x} boy={boy} collection={x.collectionId ? collectionMap.get(x.collectionId) : undefined} onOpenPostPage={onOpenPostPage} onTogglePin={onTogglePin} />)}</div>
            ))}
          </div>
        </section>
      )}

      {koleksiyonlar.length > 0 && (
        <section className="svBol" aria-label="Koleksiyonlar">
          <div className="svB"><Cizim ad="kup" /><h2>Koleksiyonlar</h2><button type="button" className="svHep" onClick={() => onNavigateTab?.('collections_list')}>Tümü</button></div>
          <div className="svPano">
            {bloklar(koleksiyonlar).map((k, i) => (
              <div className="svBlok" key={i}>{k.map(({ boy, x }) => (
                <button key={x.c.id} type="button" className={`svKr ${boy}${boy === 'kucuk' ? '' : ' hafif resimli'}`} onClick={() => x.c.id && onViewCollection(x.c.id)} title={x.c.name} aria-label={`${x.c.name}: ${x.n} bağlantı`}>
                  <Cizim ad={cizimSec(x.c.name)} />
                  {boy !== 'kucuk' && <KareResmi ad={x.c.name} />}
                  <i>{x.n}</i><b>{x.c.name}</b>
                </button>
              ))}</div>
            ))}
          </div>
        </section>
      )}

      {/* Çapa: sayfa değişince buraya kayılır */}
      <div id="latestPostsAnchor" />
      <section className="svBol" aria-label="En son eklenenler">
        <div className="svB"><Cizim ad="simsek" /><h2>En son eklenenler</h2><button type="button" className="svHep" onClick={onViewAllRecent}>Tümü</button></div>
        <div className="svPano">
          {[0, 2, 4].map(i => latestPosts.slice(i, i + 2)).filter(k => k.length).map((k, i) => (
            <div className="svBlok" key={i}>{k.map(p => <LinkCard key={p.id} link={p} boy={k.length > 1 ? 'orta' : 'genis'} collection={p.collectionId ? collectionMap.get(p.collectionId) : undefined} onOpenPostPage={onOpenPostPage} onTogglePin={onTogglePin} />)}</div>
          ))}
        </div>
        <BloggerPager current={currentPage} total={totalPages} onChange={handlePageChange} />
      </section>

      <Akis konu={{
        ad: konuCollection?.name || 'Konu Dışı',
        yedek: !konuGercek,
        ek: <button type="button" className="svHep" onClick={() => (konuGercek && konuCollection?.id ? onViewCollection(konuCollection.id) : onViewAllRecent())}>Tümü</button>,
        kart: konuLinks.map(l => <LinkCard key={l.id} link={l} boy="kapak" collection={konuGercek ? konuCollection : undefined} onOpenPostPage={onOpenPostPage} onTogglePin={onTogglePin} />)
      }} />
    </div>
  );
};
