import React, { useMemo, useState } from 'react';
import { CollectionItem, LinkItem } from '../types';
import { formatBlogDate, formatDate, getDomain } from '../utils/favicon';
import { extractPostMedia, cleanMediaUrl } from '../utils/mediaExtractor';
import { ArchiveAddIcon, ArchiveTickIcon } from './BloggerIcons';
import { SiteLogo } from './BrandLogoCard';
import type { Boy } from './Kare';

interface LinkCardProps {
  link: LinkItem;
  collection?: CollectionItem;
  boy?: Boy | 'kapak';
  onOpenPostPage?: (link: LinkItem) => void;
  onOpenDetail?: (link: LinkItem) => void;
  onTogglePin?: (id: number, current: boolean) => void;
  onToggleRead?: (id: number, current: boolean) => void;
  onToggleArchive?: (id: number, current: boolean) => void;
  onMoveToTrash?: (id: number) => void;
  onRestoreFromTrash?: (id: number) => void;
  onPermanentDelete?: (id: number) => void;
  onEdit?: (link: LinkItem) => void;
  isCompact?: boolean;
}

/** Bağlantı karesi: küçük (simge + ad), orta (simge, ad, alan adı), geniş (açıklamayla) ya da kapak (yazı kartı gibi: üstte bütün resim, altında ad). */
export const LinkCard: React.FC<LinkCardProps> = ({ link, collection, boy = 'orta', onOpenPostPage, onOpenDetail, onTogglePin, onRestoreFromTrash, onPermanentDelete }) => {
  const [imgError, setImgError] = useState(false);
  const domain = getDomain(link.url);
  const ad = link.title || link.url;
  const ac = () => (onOpenPostPage ? onOpenPostPage(link) : onOpenDetail?.(link));

  // Kapak: bağlantının kendi resmi ya da içeriğindeki ilk resim/video karesi
  const kapak = useMemo(() => {
    if (boy === 'kucuk') return '';
    if (link.thumbnail) return cleanMediaUrl(link.thumbnail);
    const media = extractPostMedia(link);
    return media.primaryImage ? cleanMediaUrl(media.primaryImage) : '';
  }, [link, boy]);
  const resimli = Boolean(kapak && !imgError);

  return (
    <article className={`svLk ${boy}${resimli ? ' resimli' : ''}${link.isPinned ? ' sabit' : ''}`}>
      <button type="button" className="svLkA" onClick={ac} title={ad} aria-label={`${ad}, ${domain}`}>
        {resimli && <img className="svLkR" src={kapak} alt="" referrerPolicy="no-referrer" onError={() => setImgError(true)} loading="lazy" draggable={false} />}
        <SiteLogo url={link.url} />
        <span className="svLkT">
          {boy !== 'kucuk' && boy !== 'kapak' && <small>{collection?.name || link.tags[0] || domain}</small>}
          <b>{ad}</b>
          {boy === 'genis' && link.description && <em>{link.description}</em>}
          {boy === 'kapak' && <em>{domain}{link.description && ` · ${link.description}`}</em>}
          {boy === 'kapak' && <small>{collection?.name || link.tags[0] || domain}</small>}
          {boy === 'kapak' && <i>{formatBlogDate(link.createdAt, new Date(link.createdAt).getFullYear() !== new Date().getFullYear())}</i>}
          {boy !== 'kucuk' && boy !== 'kapak' && <i>{domain}<span>{formatDate(link.createdAt)}</span></i>}
        </span>
      </button>
      {link.isTrash && link.id != null && onRestoreFromTrash && (
        <span className="svLkC">
          <button type="button" onClick={() => onRestoreFromTrash(link.id!)} aria-label={`${ad}: geri al`}>Geri al</button>
          {onPermanentDelete && <button type="button" onClick={() => { if (window.confirm(`"${ad}" kalıcı olarak silinsin mi? Bu geri alınamaz.`)) onPermanentDelete(link.id!); }} aria-label={`${ad}: kalıcı olarak sil`}>Sil</button>}
        </span>
      )}
      {boy !== 'kucuk' && !link.isTrash && onTogglePin && link.id != null && (
        <button type="button" className={`svLkP${link.isPinned ? ' on' : ''}`} onClick={() => onTogglePin(link.id!, link.isPinned)}
          title={link.isPinned ? 'Sabitlemeyi kaldır' : 'Sabitle'} aria-label={`${ad}: ${link.isPinned ? 'sabitlemeyi kaldır' : 'sabitle'}`} aria-pressed={Boolean(link.isPinned)}>
          {link.isPinned ? <ArchiveTickIcon className="" /> : <ArchiveAddIcon className="" />}
        </button>
      )}
    </article>
  );
};
