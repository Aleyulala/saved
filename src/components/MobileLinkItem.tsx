import React from 'react';
import { CollectionItem, LinkItem } from '../types';
import { formatDate, getDomain } from '../utils/favicon';
import { SiteLogo } from './BrandLogoCard';

interface MobileLinkItemProps {
  link: LinkItem;
  collection?: CollectionItem;
  onOpenDetail: (link: LinkItem) => void;
  onRestoreFromTrash?: (id: number) => void;
  onPermanentDelete?: (id: number) => void;
}

/** Liste görünümünde bir satır */
export const MobileLinkItem: React.FC<MobileLinkItemProps> = ({ link, collection, onOpenDetail, onRestoreFromTrash, onPermanentDelete }) => {
  const ad = link.title || link.url;
  const satir = (
    <button type="button" className="svSatA" onClick={() => onOpenDetail(link)}>
      <SiteLogo url={link.url} />
      <span><b>{ad}</b><small>{[collection?.name, getDomain(link.url), formatDate(link.createdAt)].filter(Boolean).join(' · ')}</small></span>
    </button>
  );
  if (!link.isTrash || link.id == null || !onRestoreFromTrash) return satir;
  return (
    <div className="svSat">
      {satir}
      <button type="button" className="svSatD" onClick={() => onRestoreFromTrash(link.id!)} aria-label={`${ad}: geri al`}>Geri al</button>
      {onPermanentDelete && <button type="button" className="svSatD" onClick={() => { if (window.confirm(`"${ad}" kalıcı olarak silinsin mi? Bu geri alınamaz.`)) onPermanentDelete(link.id!); }} aria-label={`${ad}: kalıcı olarak sil`}>Sil</button>}
    </div>
  );
};
