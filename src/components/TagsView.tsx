import React from 'react';
import { Plus } from 'lucide-react';
import { TagItem } from '../types';
import { Cizim, cizimSec } from './Kare';

interface TagsViewProps {
  tags: TagItem[];
  counts: Record<string, number>;
  onSelectTag: (tag: string) => void;
  onOpenManageTags: () => void;
}

export const TagsView: React.FC<TagsViewProps> = ({ tags, counts, onSelectTag, onOpenManageTags }) => {
  const sirali = [...tags].sort((a, b) => (counts[b.name] || 0) - (counts[a.name] || 0));
  return (
    <div className="svAna">
      <div className="svB svBas">
        <h1>Etiketler</h1>
        <span className="svN">{tags.length}</span>
        <button type="button" className="svYeni" onClick={onOpenManageTags}><Plus /><span>Düzenle</span></button>
      </div>
      <div className="svEtk">
        {sirali.map((t, i) => (
          <button key={t.name} type="button" className={i < 4 ? 'iri' : ''} onClick={() => onSelectTag(t.name)}>{i < 4 && <Cizim ad={cizimSec(t.name)} />}<b>{t.name}</b><i>{counts[t.name] || 0}</i></button>
        ))}
      </div>
    </div>
  );
};
