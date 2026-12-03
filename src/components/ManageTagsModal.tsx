import React, { useState } from 'react';
import { FullscreenModal } from './FullscreenModal';
import { StBody, StTop, StCard, StGroup, StAct, StRow } from './SettingsKit';
import { TagItem } from '../types';

interface ManageTagsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tags: TagItem[];
  tagCounts: Record<string, number>;
  onAddTag: (name: string) => Promise<void>;
  onDeleteTag: (name: string) => Promise<void>;
}

/** #Etiketler — Class › Ayarlar düzeni: yeni etiket bölümü + simge karolu etiket satırları */
export const ManageTagsModal: React.FC<ManageTagsModalProps> = ({ isOpen, onClose, tags, tagCounts, onAddTag, onDeleteTag }) => {
  const [newTagName, setNewTagName] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTagName.trim().toLowerCase().replace(/^#/, '');
    if (!clean) return;
    try {
      setIsSubmitting(true);
      await onAddTag(clean);
      setNewTagName('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const q = filterQuery.trim().toLowerCase().replace(/^#/, '');
  const filtered = tags.filter((t) => t.name.toLowerCase().includes(q));

  return (
    <FullscreenModal id="manageTagsModal" title="#Etiketler" ariaLabel="Etiketleri yönet" maxWidth="max-w-[720px]" onClose={onClose}>
      <StBody>
        <StTop
          title="Etiketler"
          text="Bağlantılarını konuya göre işaretle. Bir etiketi silmek bağlantıları silmez."
          nav={[['new', 'Yeni'], ['list', `Etiketler (${tags.length})`]]}
        />

        <StCard id="new" icon="hash" title="Yeni etiket">
          <form className="stForm" onSubmit={handleAdd}>
            <StRow col htmlFor="tagName" label="Etiket adı" sub="Küçük harfe çevrilir; başındaki # yazılmasa da olur">
              <div className="stInline">
                <input
                  id="tagName"
                  className="stIn"
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="Ör. okunacak"
                />
                <button type="submit" className="stBtn pri" disabled={isSubmitting || !newTagName.trim()}>
                  Ekle
                </button>
              </div>
            </StRow>
          </form>
        </StCard>

        <StCard id="list" icon="tag" title={`Etiketler (${tags.length})`}>
          {tags.length > 5 && (
            <input
              className="stIn"
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Etiketlerde ara…"
              aria-label="Etiketlerde ara"
            />
          )}
          {filtered.length === 0 ? (
            <p className="stEmpty">{tags.length ? 'Aramaya uyan etiket yok.' : 'Henüz etiket yok.'}</p>
          ) : (
            <StGroup>
              {filtered.map((tag) => {
                const n = tagCounts[tag.name] || 0;
                return (
                  <div key={tag.name} className="stItem stStatic">
                    <span className="tIc">#</span>
                    <span className="t">
                      <b>#{tag.name}</b>
                      <small>{n} bağlantı</small>
                    </span>
                    <span className="stActs">
                      <StAct icon="trash" danger label={`#${tag.name} etiketini sil`} onClick={() => onDeleteTag(tag.name)} />
                    </span>
                  </div>
                );
              })}
            </StGroup>
          )}
        </StCard>
      </StBody>
    </FullscreenModal>
  );
};

