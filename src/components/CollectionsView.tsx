import React from 'react';
import { Plus } from 'lucide-react';
import { CollectionItem } from '../types';
import { Cizim, bloklar, cizimSec } from './Kare';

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
      <div className="svPano">
        {bloklar(sirali).map((k, i) => (
          <div className="svBlok" key={i}>{k.map(({ boy, x }) => {
            const n = (x.id && counts[x.id]) || 0;
            return (
              <button key={x.id} type="button" className={`svKr ${boy}${boy === 'kucuk' ? '' : ' hafif'}`} onClick={() => x.id && onSelectCollection(x.id)} title={x.description || x.name} aria-label={`${x.name}: ${n} bağlantı`}>
                <Cizim ad={cizimSec(x.name)} /><i>{n}</i><b>{x.name}</b>{boy === 'genis' && x.description && <small>{x.description}</small>}
              </button>
            );
          })}</div>
        ))}
      </div>
    </div>
  );
};
