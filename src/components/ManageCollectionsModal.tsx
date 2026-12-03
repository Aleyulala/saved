import React, { useState } from 'react';
import { FullscreenModal } from './FullscreenModal';
import { StBody, StTop, StCard, StGroup, StAct, StRow, Ico, scrollToSection } from './SettingsKit';
import { CollectionItem } from '../types';

interface ManageCollectionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  collections: CollectionItem[];
  onAddCollection: (data: { name: string; description?: string; color: string }) => Promise<void>;
  onUpdateCollection: (id: number, data: { name: string; description?: string; color: string }) => Promise<void>;
  onDeleteCollection: (id: number) => Promise<void>;
}

const PRESET_COLORS: [string, string][] = [
  ['#38bdf8', 'Gök'],
  ['#fbbf24', 'Kehribar'],
  ['#4ade80', 'Yeşil'],
  ['#a78bfa', 'Mor'],
  ['#f472b6', 'Pembe'],
  ['#f87171', 'Kırmızı'],
  ['#2dd4bf', 'Turkuaz'],
  ['#fb923c', 'Turuncu']
];

/** #Koleksiyonlar — Class › Ayarlar düzeni: üstte form bölümü, altında simge karolu koleksiyon satırları */
export const ManageCollectionsModal: React.FC<ManageCollectionsModalProps> = ({
  isOpen,
  onClose,
  collections,
  onAddCollection,
  onUpdateCollection,
  onDeleteCollection
}) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0][0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const startEdit = (col: CollectionItem) => {
    setEditingId(col.id!);
    setName(col.name);
    setDescription(col.description || '');
    setColor(col.color || PRESET_COLORS[0][0]);
    scrollToSection('form');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setColor(PRESET_COLORS[0][0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setIsSubmitting(true);
      const data = { name: name.trim(), description: description.trim(), color };
      if (editingId) await onUpdateCollection(editingId, data);
      else await onAddCollection(data);
      cancelEdit();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <FullscreenModal id="manageCollectionsModal" title="#Koleksiyonlar" ariaLabel="Koleksiyonları yönet" maxWidth="max-w-[720px]" onClose={onClose}>
      <StBody>
        <StTop
          title="Koleksiyonlar"
          text="Bağlantılarını klasörler gibi grupla; her koleksiyona bir renk ve kısa açıklama verebilirsin."
          nav={[['form', editingId ? 'Düzenle' : 'Yeni'], ['list', `Koleksiyonlar (${collections.length})`]]}
        />

        <StCard id="form" icon={editingId ? 'edit' : 'folderPlus'} title={editingId ? 'Koleksiyonu düzenle' : 'Yeni koleksiyon'}>
          <form className="stForm" onSubmit={handleSubmit}>
            <StRow col htmlFor="colName" label="Ad">
              <input
                id="colName"
                className="stIn"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ör. Araştırma, Teknoloji, Tarifler"
              />
            </StRow>
            <StRow col htmlFor="colDesc" label="Açıklama" sub="İsteğe bağlı">
              <input
                id="colDesc"
                className="stIn"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Kısa açıklama"
              />
            </StRow>
            <StRow label="Renk">
              <div className="stSwatches" role="radiogroup" aria-label="Renk">
                {PRESET_COLORS.map(([c, label]) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={color === c}
                    aria-label={label}
                    title={label}
                    className={'stSwatch' + (color === c ? ' on' : '')}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  >
                    {color === c && <Ico name="check" size={14} />}
                  </button>
                ))}
              </div>
            </StRow>
            <div className="stBtns">
              {editingId && (
                <button type="button" className="stBtn" onClick={cancelEdit}>
                  Vazgeç
                </button>
              )}
              <button type="submit" className="stBtn pri" disabled={isSubmitting || !name.trim()}>
                {editingId ? 'Kaydet' : 'Koleksiyon oluştur'}
              </button>
            </div>
          </form>
        </StCard>

        <StCard id="list" icon="folder" title={`Koleksiyonlar (${collections.length})`}>
          {collections.length === 0 ? (
            <p className="stEmpty">Henüz koleksiyon yok. Yukarıdan ilkini oluştur.</p>
          ) : (
            <StGroup>
              {collections.map((col) => {
                const c = col.color || '#38bdf8';
                return (
                  /* Satırda iç içe düğme olmasın diye satırın kendisi düğme değil; düzenle / sil ayrı düğmeler */
                  <div key={col.id} className="stItem stStatic">
                    <span className="tIc" style={{ color: c, background: `color-mix(in srgb, ${c} 16%, transparent)` }}>
                      <Ico name="folder" />
                    </span>
                    <span className="t">
                      <b>{col.name}</b>
                      <small>{col.description || 'Açıklama yok'}</small>
                    </span>
                    <span className="stActs">
                      <StAct icon="edit" label={`${col.name} koleksiyonunu düzenle`} onClick={() => startEdit(col)} />
                      <StAct icon="trash" danger label={`${col.name} koleksiyonunu sil`} onClick={() => col.id && onDeleteCollection(col.id)} />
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
