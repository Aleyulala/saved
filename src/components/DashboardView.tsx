import React, { useState, useMemo, useEffect, useRef } from 'react';
import { CollectionItem, LinkItem } from '../types';
import { LinkCard } from './LinkCard';
import { BloggerHeroSlider, koleksiyonResmi } from './BloggerHeroSlider';
import { BloggerNotificationBar } from './BloggerNotificationBar';
import { BloggerPager } from './BloggerPager';
import type { MediaItem, MedyaAyar } from '../utils/izle';
import { Doseme, Kanallar, KonuKarti, Raf, Sahne, Siteler, YaziKarti } from './Tv';
import { kanalla, useAkis } from '../utils/akis';
import { donuyor, ilerle, yerine } from '../utils/gecmis';
import { Cizim } from './Kare';

/** Bütün dar ekranlar (tv.js ile aynı): üst çubuk sayfayla birlikte yukarı kayar, kanallar en üstte kalır */
const DAR = '(max-width:900px),(pointer:coarse) and (max-height:500px) and (min-width:560px)';
const azHareket = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const kap = () => document.getElementById('mainScrollContainer');
/** Adresteki ?page= ve ?kanal= */
const adresten = (): { sayfa: number; kanal: string } => {
  try {
    const q = new URLSearchParams(window.location.search), n = parseInt(q.get('page') || '1', 10);
    return { sayfa: !isNaN(n) && n >= 1 ? n : 1, kanal: (q.get('kanal') || '').slice(0, 40) };
  } catch { return { sayfa: 1, kanal: '' }; }
};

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
  onOpenMedia?: (items: MediaItem[], initialIndex?: number, opts?: MedyaAyar) => void;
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

  // Sabitlenen bağlantılar (en çok 15); son sabitlenen başta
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

  // Sayfalama ve kanal: ikisi de adreste durur (?page=, ?kanal=), Geri tuşu ve yenileme aynı yere döner
  const POSTS_PER_PAGE = 6;
  const [{ sayfa: currentPage, kanal }, setYer] = useState(adresten);
  /* kanal bu açılışta seçildiyse "Tümü" geçmişte bir adım geri gider, araya fazladan kayıt girmez */
  const secildi = useRef(false);

  // SAVED logosu veya harici Home tetiklendiğinde ilk sayfaya ve "Tümü"ne dön
  const ilkTetik = useRef(resetPageTrigger);
  useEffect(() => {
    if (resetPageTrigger !== ilkTetik.current) { secildi.current = false; setYer({ sayfa: 1, kanal: '' }); }
  }, [resetPageTrigger]);

  // URL değişikliklerini dinle
  useEffect(() => {
    const handleUrlChange = () => {
      if (donuyor()) return;
      const y = adresten();
      if (!y.kanal) secildi.current = false;
      setYer(y);
    };
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  /* dar ekranda üst çubuk sayfayla birlikte kayar. transform değil top: çubuğun içindeki sabit pencereler çubuğa hapsolmasın */
  useEffect(() => {
    const k = kap(), u = document.querySelector<HTMLElement>('.svUst0'), m = window.matchMedia?.(DAR);
    if (!k || !u || !m) return;
    let boy = u.offsetHeight;
    const kay = () => { const y = m.matches ? Math.min(k.scrollTop, boy) : 0; u.style.top = y > 0 ? `${-y}px` : ''; };
    const olc = () => { boy = u.offsetHeight; kay(); };
    kay();
    k.addEventListener('scroll', kay, { passive: true });
    window.addEventListener('resize', olc);
    return () => { k.removeEventListener('scroll', kay); window.removeEventListener('resize', olc); u.style.top = ''; };
  }, []);

  const { yazi, forum, bitti } = useAkis();
  const kanallar = useMemo(() => kanalla(yazi), [yazi]);
  const acik = kanallar.find((k) => k.et === kanal);
  const kanalSec = (k: string) => {
    if (k === '#bag') { onViewAllRecent(); return; }
    if (k === (acik?.et ?? '')) { kap()?.scrollTo({ top: 0, behavior: azHareket() ? 'instant' : 'smooth' }); return; }
    if (!k && secildi.current) {
      /* sayfanın eski yeri değil başı istenir */
      window.addEventListener('popstate', () => window.setTimeout(() => kap()?.scrollTo({ top: 0, behavior: 'instant' }), 60), { once: true });
      window.history.back();
      return;
    }
    try {
      const u = new URL(window.location.href);
      if (k) u.searchParams.set('kanal', k); else u.searchParams.delete('kanal');
      const a = u.pathname + u.search + u.hash;
      if (acik && k) yerine({ view: 'dashboard' }, a); else { ilerle(null, a); secildi.current = Boolean(k); }
    } catch { /* adres yazılamıyorsa kanal yine açılır */ }
    setYer((y) => ({ ...y, kanal: k }));
    kap()?.scrollTo({ top: 0, behavior: 'instant' });
  };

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
    setYer((y) => ({ ...y, sayfa: newPage }));
    try {
      const url = new URL(window.location.href);
      if (newPage === 1) {
        url.searchParams.delete('page');
      } else {
        url.searchParams.set('page', String(newPage));
      }
      ilerle(null, url.pathname + url.search + url.hash);
    } catch {}

    document.getElementById('latestPostsAnchor')?.scrollIntoView({ behavior: azHareket() ? 'instant' : 'smooth', block: 'start' });
  };

  const simdi = new Date();
  const saat = simdi.getHours();
  const selam = saat < 5 ? 'İyi geceler' : saat < 11 ? 'Günaydın' : saat < 18 ? 'İyi günler' : 'İyi akşamlar';
  const rastgele = () => { const l = activeLinks[Math.floor(Math.random() * activeLinks.length)]; if (l) onOpenPostPage(l); };
  const koleksiyonlar = useMemo(
    () => collections.map(c => ({ c, n: (c.id && linksByCollection[c.id]?.length) || 0 })).sort((x, y) => y.n - x.n).slice(0, 9),
    [collections, linksByCollection]
  );
  const populer = activeLinks.slice(0, 8);
  const disi = yazi.filter((y) => y.d), oteki = yazi.filter((y) => !y.d).slice(0, 12);
  /* koleksiyon boşken gösterilen yedek bağlantılar, blogdan yazı geldiyse gerekmez */
  const konuKart = !konuGercek && disi.length ? [] : konuLinks;
  const kart = (l: LinkItem, c = l.collectionId ? collectionMap.get(l.collectionId) : undefined) => <LinkCard key={`b${l.id}`} link={l} collection={c} onOpenPostPage={onOpenPostPage} onTogglePin={onTogglePin} />;
  const kare: [string, string, () => void, string?][] = [
    ['Yeni bağlantı', 'arti', onOpenNewLink, '1'],
    ['Şansıma aç', 'simsek', rastgele, '1'],
    ['Tümü', 'kristal', () => onNavigateTab?.('links')],
    ['Sabit', 'bayrak', () => onNavigateTab?.('pinned')],
    ['Koleksiyon', 'kup', () => onNavigateTab?.('collections_list')],
    ['Etiket', 'hedef', () => onNavigateTab?.('tags_list')]
  ];
  const TAM: Record<string, string> = { 'Tümü': `Tüm bağlantılar: ${activeLinks.length}`, Sabit: `Sabitlenenler: ${pinnedCount}`, Koleksiyon: `Koleksiyonlar: ${collections.length}`, Etiket: `Etiketler: ${tagsCount}` };

  return (
    <div className="svAna svEv" data-kn={acik ? 'et' : undefined}>
      <h1 className="sr-only">SAVED</h1>
      <Kanallar L={[['', 'Tümü'], ['#bag', 'Bağlantılar'], ...kanallar.map((k): [string, string] => [k.et, k.ad])]} bu={acik?.et ?? ''} sec={kanalSec} />

      {/* Seçilen kanalın bütün yazıları; ana sayfa altında gizli durur, yeri kaybolmaz */}
      {acik && (
        <section className="vt-iz" aria-label={acik.ad}>
          <div className="vt-ib"><h2>{acik.ad}</h2><span>{acik.L.length} yazı</span></div>
          <div className="vt-ig">{acik.L.map((x) => <YaziKarti key={x.href} x={x} />)}</div>
        </section>
      )}

      <Sahne yazi={yazi} bitti={bitti} />

      {/* Çapa: sayfa değişince buraya kayılır */}
      <div id="latestPostsAnchor" />
      <section className="vt-raf" aria-label="En son eklenenler">
        <div className="vt-rb"><h2>En son eklenenler</h2><button type="button" className="vt-tm" aria-label="Tümü: En son eklenenler" onClick={onViewAllRecent}>Tümü</button></div>
        <div className="vt-ig svAlti">{latestPosts.map((p) => kart(p))}</div>
        <BloggerPager current={currentPage} total={totalPages} onChange={handlePageChange} />
      </section>

      <section className="vt-raf" aria-label="Araçlar">
        <div className="vt-rb"><h2>Araçlar</h2></div>
        <div className="vt-ks">
          {kare.map(([ad, cz, f, g], i) => <button key={ad} type="button" className={`vt-q${i ? '' : ' dolu'}`} data-cz={cz} data-g={g} onClick={f} disabled={cz === 'simsek' && !activeLinks.length} title={TAM[ad]?.split(':')[0]} aria-label={TAM[ad]}><b>{ad}</b></button>)}
        </div>
      </section>

      <Raf id="rfSabit" baslik="Sabitlenenler" bicim="uc" adet={pinned.length} say={pinnedCount > 1 ? `${pinnedCount} bağlantı` : ''} tumu={() => onNavigateTab?.('pinned')}>{pinned.map((l) => kart(l))}</Raf>
      <Raf id="akYazi" baslik="Yazılar" bicim="iki" adet={oteki.length}>{oteki.map((x) => <YaziKarti key={x.href} x={x} />)}</Raf>
      <Raf id="rfPop" baslik="Popüler" bicim="sira" adet={populer.length}>{populer.map((l) => kart(l))}</Raf>

      <BloggerHeroSlider collections={collections} onSelectCollection={onViewCollection} onFilterTag={onSelectTag} onOpenMedia={onOpenMedia} />

      {/* key: blog yazıları sonradan başa eklenince raf ortadan değil baştan açılır */}
      <Raf key={disi.length ? 'dolu' : 'bos'} id="akKonu" baslik={konuCollection?.name || 'Konu Dışı'} bicim="iri" adet={disi.length + konuKart.length} say={disi.length > 1 ? `${disi.length} yazı` : ''}
        tumu={konuKart.length ? () => (konuGercek && konuCollection?.id ? onViewCollection(konuCollection.id) : onViewAllRecent()) : undefined}>
        {[...disi.map((x) => <YaziKarti key={x.href} x={x} />), ...konuKart.map((l) => kart(l, konuGercek ? konuCollection : undefined))]}
      </Raf>
      <Raf id="akForum" baslik="Forum" bicim="uc" adet={forum.length}>{forum.map((x) => <KonuKarti key={x.href + x.ad} x={x} />)}</Raf>

      {koleksiyonlar.length > 0 && (
        <section className="vt-raf" data-b="et" aria-label="Koleksiyonlar">
          <div className="vt-rb"><h2>Koleksiyonlar</h2><button type="button" className="vt-tm" aria-label="Tümü: Koleksiyonlar" onClick={() => onNavigateTab?.('collections_list')}>Tümü</button></div>
          <Doseme L={koleksiyonlar.map(({ c, n }) => ({ ad: c.name, n, src: koleksiyonResmi(c.name), is: () => { if (c.id) onViewCollection(c.id); } }))} />
        </section>
      )}

      <BloggerNotificationBar onOpenContact={onOpenContact} />
      <div className="svSlm">
        <p><Cizim ad={saat >= 5 && saat < 18 ? 'gunes' : 'ay'} /><b>{selam}</b><span>{simdi.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}</span></p>
        <div className="pnSay">
          {([[activeLinks.length, 'bağlantı'], [collections.length, 'koleksiyon'], [tagsCount, 'etiket']] as const).map(([n, ad]) => <div key={ad}><b>{n}</b><span>{ad}</span></div>)}
        </div>
      </div>
      <Siteler />
    </div>
  );
};
