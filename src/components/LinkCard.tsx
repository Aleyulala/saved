import React, { useMemo } from 'react';
import { CollectionItem, LinkItem } from '../types';
import { getDomain } from '../utils/favicon';
import { extractPostMedia, cleanMediaUrl } from '../utils/mediaExtractor';
import { ArchiveAddIcon, ArchiveTickIcon } from './BloggerIcons';
import { SiteLogo } from './BrandLogoCard';
import { Kapak, bagSatiri } from './Tv';

interface LinkCardProps {
  link: LinkItem;
  collection?: CollectionItem;
  onOpenPostPage?: (link: LinkItem) => void;
  onOpenDetail?: (link: LinkItem) => void;
  onTogglePin?: (id: number, current: boolean) => void;
  onRestoreFromTrash?: (id: number) => void;
  onPermanentDelete?: (id: number) => void;
}

/** Bağlantı kartı, yazı kartının aynısıdır: bütün kapak (yoksa sitenin logosu), ad ve "koleksiyon · site". Kapağın üstüne hiçbir şey gelmez. */
export const LinkCard: React.FC<LinkCardProps> = ({ link, collection, onOpenPostPage, onOpenDetail, onTogglePin, onRestoreFromTrash, onPermanentDelete }) => {
  const domain = getDomain(link.url);
  const ad = link.title || link.url;
  const ac = () => (onOpenPostPage ? onOpenPostPage(link) : onOpenDetail?.(link));

  // Kapak: bağlantının kendi resmi ya da içeriğindeki ilk resim/video karesi
  const kapak = useMemo(() => {
    if (link.thumbnail) return cleanMediaUrl(link.thumbnail);
    const media = extractPostMedia(link);
    return media.primaryImage ? cleanMediaUrl(media.primaryImage) : '';
  }, [link]);

  return (
    <article className={`vt-c svLk${link.isPinned ? ' sabit' : ''}`}>
      <Kapak src={kapak}><SiteLogo url={link.url} /></Kapak>
      <b>{ad}</b>
      <small>{bagSatiri(link, collection, domain)}</small>
      <button type="button" className="svLkA" onClick={ac} title={ad} aria-label={`${ad}, ${domain}`} />
      {link.isTrash && link.id != null && onRestoreFromTrash && (
        <span className="svLkC">
          <button type="button" onClick={() => onRestoreFromTrash(link.id!)} aria-label={`${ad}: geri al`}>Geri al</button>
          {onPermanentDelete && <button type="button" onClick={() => { if (window.confirm(`"${ad}" kalıcı olarak silinsin mi? Bu geri alınamaz.`)) onPermanentDelete(link.id!); }} aria-label={`${ad}: kalıcı olarak sil`}>Sil</button>}
        </span>
      )}
      {!link.isTrash && onTogglePin && link.id != null && (
        <button type="button" className={`svLkP${link.isPinned ? ' on' : ''}`} onClick={() => onTogglePin(link.id!, link.isPinned)}
          title={link.isPinned ? 'Sabitlemeyi kaldır' : 'Sabitle'} aria-label={`${ad}: ${link.isPinned ? 'sabitlemeyi kaldır' : 'sabitle'}`} aria-pressed={Boolean(link.isPinned)}>
          {link.isPinned ? <ArchiveTickIcon className="" /> : <ArchiveAddIcon className="" />}
        </button>
      )}
    </article>
  );
};
