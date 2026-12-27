import React from 'react';
import { Plus } from 'lucide-react';
import { CollectionItem } from '../types';
import { koleksiyonResmi } from './BloggerHeroSlider';
import { Doseme } from './Tv';

interface CollectionsViewProps {
  collections: CollectionItem[];
  counts: Record<number, number>;
  onSelectCollection: (id: number) => void;
  onOpenManageCollections: () => void;
}

export const CollectionsView: React.FC<CollectionsViewProps> = ({ collections, counts, onSelectCollection, onOpenManageCollections }) => {
  const sirali = [...collections].sort((a, b) => ((b.id && counts[b.id]) || 0) - ((a.id && counts[a.id]) || 0));
  return (
    <div className="svAna">
      <div className="svB svBas">
        <h1>Koleksiyonlar</h1>
        <span className="svN">{collections.length}</span>
        <button type="button" className="svYeni" onClick={onOpenManageCollections}><Plus /><span>Düzenle</span></button>
      </div>
      <div className="vt-raf" data-b="et"><Doseme L={sirali.map((x) => ({ ad: x.name, n: (x.id && counts[x.id]) || 0, src: koleksiyonResmi(x.name), is: () => { if (x.id) onSelectCollection(x.id); } }))} /></div>
    </div>
  );
};
