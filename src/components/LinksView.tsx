import { BloggerPager } from './BloggerPager';
import React, { useState, useEffect } from 'react';
import { Search, LayoutGrid, List, Plus, Trash2 } from 'lucide-react';
import { CollectionItem, LinkItem, SortOption, ViewMode } from '../types';
import { LinkCard } from './LinkCard';
import { MobileLinkItem } from './MobileLinkItem';
import { Cizim } from './Kare';

interface LinksViewProps {
  title: string;
  subtitle?: string;
  links: LinkItem[];
  collections: CollectionItem[];
  collectionMap: Map<number, CollectionItem>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (m: ViewMode) => void;
  sortBy: SortOption;
  onSortByChange: (s: SortOption) => void;
  onOpenNewLink: () => void;
  onOpenDetail: (link: LinkItem) => void;
  onTogglePin: (id: number, current: boolean) => void;
  onToggleRead: (id: number, current: boolean) => void;
  onToggleArchive: (id: number, current: boolean) => void;
  onMoveToTrash: (id: number) => void;
  onRestoreFromTrash?: (id: number) => void;
  onPermanentDelete?: (id: number) => void;
  onEditLink: (link: LinkItem) => void;
  isTrashView?: boolean;
  onEmptyTrash?: () => void;
}


export const LinksView: React.FC<LinksViewProps> = ({
  title,
  subtitle,
  links,
  collections,
  collectionMap,
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortByChange,
  onOpenNewLink,
  onOpenDetail,
  onTogglePin,
  onToggleRead,
  onToggleArchive,
  onMoveToTrash,
  onRestoreFromTrash,
  onPermanentDelete,
  onEditLink,
  isTrashView = false,
  onEmptyTrash
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 12;

  // Reset to page 1 whenever search, sort, or view changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortBy, title, links.length]);

  const totalPages = Math.ceil(links.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLinks = links.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    const container = document.getElementById('mainScrollContainer') || window;
    container.scrollTo({ top: 0, behavior: 'instant' });
  };

  const ikili = Array.from({ length: Math.ceil(paginatedLinks.length / 2) }, (_, i) => paginatedLinks.slice(i * 2, i * 2 + 2));
  const kol = (l: LinkItem) => (l.collectionId ? collectionMap.get(l.collectionId) : undefined);

  return (
    <div className="svAna svListe">
      <div>
        <div className="svB svBas">
          <h1>{title}</h1>
          <span className="svN">{links.length}</span>
          {isTrashView && onEmptyTrash && links.length > 0 && <button type="button" className="svYeni sil" onClick={onEmptyTrash} title="Çöpü boşalt" aria-label="Çöpü boşalt"><Trash2 /><span>Boşalt</span></button>}
          {!isTrashView && <button type="button" className="svYeni" onClick={onOpenNewLink} title="Yeni bağlantı"><Plus /><span>Yeni</span></button>}
        </div>
        {subtitle && <p className="svAlt1">{subtitle}</p>}
        <div className="svArac">
          <label className="svArk"><Search aria-hidden="true" /><input type="text" value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} placeholder="Başlık, adres ya da açıklama" aria-label="Bağlantılarda ara" /></label>
          <select value={sortBy} onChange={(e) => onSortByChange(e.target.value as SortOption)} aria-label="Sıralama">
            <option value="date_desc">En yeni</option>
            <option value="date_asc">En eski</option>
            <option value="title_asc">A'dan Z'ye</option>
            <option value="title_desc">Z'den A'ya</option>
            <option value="domain">Alan adı</option>
          </select>
          <button type="button" className={`svKd${viewMode === 'grid' ? ' on' : ''}`} aria-pressed={viewMode === 'grid'} onClick={() => onViewModeChange('grid')} title="Kareler" aria-label="Kareler"><LayoutGrid /></button>
          <button type="button" className={`svKd${viewMode === 'list' ? ' on' : ''}`} aria-pressed={viewMode === 'list'} onClick={() => onViewModeChange('list')} title="Liste" aria-label="Liste"><List /></button>
        </div>
      </div>

      {paginatedLinks.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="svPano">
            {ikili.map((k, i) => (
              <div className="svBlok" key={i}>
                {k.map((link) => (
                  <LinkCard key={link.id} link={link} boy={k.length > 1 ? 'orta' : 'genis'} collection={kol(link)} onTogglePin={onTogglePin} onRestoreFromTrash={onRestoreFromTrash} onPermanentDelete={onPermanentDelete} onOpenDetail={onOpenDetail} />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="svYer">
            {paginatedLinks.map((link) => <MobileLinkItem key={link.id} link={link} collection={kol(link)} onOpenDetail={onOpenDetail} onRestoreFromTrash={onRestoreFromTrash} onPermanentDelete={onPermanentDelete} />)}
          </div>
        )
      ) : (
        <div className="svBos">
          <Cizim ad={searchQuery ? 'hedef' : 'kristal'} />
          <p>{searchQuery ? 'Aramayla eşleşen bağlantı yok.' : isTrashView ? 'Çöp kutusu boş.' : 'Burada henüz bağlantı yok.'}</p>
          {!searchQuery && !isTrashView && <button type="button" className="svDg" onClick={onOpenNewLink}>Yeni bağlantı</button>}
        </div>
      )}

      <BloggerPager current={currentPage} total={totalPages} onChange={handlePageChange} />
    </div>
  );
};
