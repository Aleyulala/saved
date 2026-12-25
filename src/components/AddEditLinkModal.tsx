import React, { useState, useEffect } from 'react';
import { FullscreenModal } from './FullscreenModal';
import { StBody, StTop, StCard, StGroup, StItem, StRow, StSwitch, Ico } from './SettingsKit';
import { ozNot } from '../utils/kayit';
import { CollectionItem, LinkItem, TagItem } from '../types';
import { getDomain } from '../utils/favicon';
import { resolveRss, discoverRss, getCandidateRssUrls } from '../utils/rssResolver';

interface AddEditLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (linkData: Partial<LinkItem>) => Promise<void>;
  editingLink?: LinkItem | null;
  collections: CollectionItem[];
  allTags: TagItem[];
  defaultCollectionId?: number | null;
}

export const AddEditLinkModal: React.FC<AddEditLinkModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingLink,
  collections,
  allTags,
  defaultCollectionId
}) => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [rss, setRss] = useState('');
  const [rssFound, setRssFound] = useState(false);
  const [isFindingRss, setIsFindingRss] = useState(false);
  const [rssNotFound, setRssNotFound] = useState(false);
  const [showCandidates, setShowCandidates] = useState(false);
  const [collectionId, setCollectionId] = useState<number | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [notes, setNotes] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingLink) {
      setUrl(editingLink.url);
      setTitle(editingLink.title);
      setDescription(editingLink.description || '');
      setThumbnail(editingLink.thumbnail || '');
      setRss(editingLink.rss || '');
      setRssFound(!!editingLink.rss);
      setShowCandidates(false);
      setCollectionId(editingLink.collectionId);
      setTags(editingLink.tags || []);
      setNotes(ozNot(editingLink.notes));
      setIsPinned(editingLink.isPinned || false);
    } else {
      setUrl('');
      setTitle('');
      setDescription('');
      setThumbnail('');
      setRss('');
      setRssFound(false);
      setRssNotFound(false);
      setShowCandidates(false);
      setCollectionId(defaultCollectionId ?? (collections[0]?.id || null));
      setTags([]);
      setNotes('');
      setIsPinned(false);
    }
  }, [editingLink, isOpen, defaultCollectionId, collections]);

  if (!isOpen) return null;

  const handleAutoFindRss = async (targetUrl?: string) => {
    const toCheck = targetUrl || url;
    if (!toCheck.trim() || isFindingRss) return;
    setIsFindingRss(true);
    setRssNotFound(false);
    try {
      // Bilinen kurallar -> sayfadaki <link rel="alternate"> -> yaygın adreslerin doğrulanması
      const detected = await discoverRss(toCheck);
      if (detected) {
        setRss(detected);
        setRssFound(true);
        setShowCandidates(false);
      } else {
        setRssFound(false);
        setRssNotFound(true);
        setShowCandidates(true);
      }
    } finally {
      setIsFindingRss(false);
    }
  };

  const handleUrlBlur = () => {
    if (url && !title) {
      const domain = getDomain(url);
      setTitle(domain.charAt(0).toUpperCase() + domain.slice(1));
    }
    if (url && !rss) {
      // Odak kaybında yalnızca ağ kullanmayan kurallara bakılır; sayfa taraması "RSS Bul" düğmesiyle yapılır
      const quick = resolveRss(url);
      if (quick) {
        setRss(quick);
        setRssFound(true);
      }
    }
  };

  const handleAddTag = (tagToAdd: string) => {
    const clean = tagToAdd.trim().toLowerCase().replace(/^#/, '');
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = 'https://' + formattedUrl;
    }

    try {
      setIsSubmitting(true);
      await onSave({
        url: formattedUrl,
        title: title.trim() || formattedUrl,
        description: description.trim(),
        thumbnail: thumbnail.trim() || undefined,
        rss: rss.trim() || undefined,
        collectionId: collectionId ? Number(collectionId) : null,
        tags,
        notes: notes.trim(),
        isPinned,
        isRead: false,
        isArchived: false
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const domain = url.trim() ? getDomain(url.trim().startsWith('http') ? url.trim() : 'https://' + url.trim()) : '';

  return (
    <FullscreenModal id="editLinkModal" title={editingLink ? 'Düzenle' : 'Yeni bağlantı'} ariaLabel={editingLink ? 'Bağlantıyı düzenle' : 'Yeni bağlantı'} maxWidth="max-w-[720px]" onClose={onClose}>
      <StBody as="form" onSubmit={handleSubmit}>
        <StTop
          title={editingLink ? 'Bağlantıyı düzenle' : 'Yeni bağlantı'}
          text={domain ? `${domain} · adres, akış, görsel, koleksiyon ve etiketler` : 'Adres, akış, görsel, koleksiyon ve etiketler. Yalnızca adres zorunlu.'}
          nav={[['link', 'Bağlantı'], ['rss', 'Akış'], ['image', 'Görsel'], ['org', 'Koleksiyon'], ['notes', 'Not']]}
        />

        <StCard id="link" icon="link" title="Bağlantı">
          <StRow col htmlFor="lnkUrl" label="Adres *">
            <input
              id="lnkUrl"
              className="stIn"
              type="text"
              inputMode="url"
              required
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onBlur={handleUrlBlur}
              placeholder="https://ornek.com"
            />
          </StRow>
          <StRow col htmlFor="lnkTitle" label="Başlık" sub="Boş bırakırsan alan adı kullanılır">
            <input id="lnkTitle" className="stIn" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sayfa başlığı" />
          </StRow>
          <StRow col htmlFor="lnkDesc" label="Açıklama">
            <textarea id="lnkDesc" className="stIn" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Kısa özet…" />
          </StRow>
        </StCard>

        <StCard id="rss" icon="rss" title="RSS / Atom akışı">
          <StRow col htmlFor="lnkRss" label="Akış adresi" sub="İsteğe bağlı · yazılar ve yeni içerikler buradan okunur">
            <div className="stInline">
              <input
                id="lnkRss"
                className="stIn mono"
                type="text"
                value={rss}
                onChange={(e) => {
                  setRss(e.target.value);
                  setRssFound(false);
                  setRssNotFound(false);
                }}
                placeholder="https://ornek.com/feed"
              />
              {rssFound && <span className="stChip on">Bulundu</span>}
            </div>
          </StRow>
          <StGroup>
            <StItem
              icon="spark"
              title={isFindingRss ? 'Aranıyor…' : 'RSS bul'}
              sub="Adresten akışı kendiliğinden bul (bilinen kurallar, sayfadaki bağlantılar, yaygın adresler)"
              disabled={isFindingRss || !url.trim()}
              onClick={() => handleAutoFindRss()}
            />
          </StGroup>
          {showCandidates && url.trim() && (
            <div className="stRow stCol">
              <span className="stL">
                <b>{rssNotFound ? 'Akış bulunamadı' : 'Önerilen akış adresleri'}</b>
                <small>{rssNotFound ? 'Olası adreslerden birini seç ya da kendin yaz' : 'Birini seçmek için dokun'}</small>
              </span>
              <div className="stChips">
                {getCandidateRssUrls(url).slice(0, 6).map((cand) => (
                  <button
                    key={cand}
                    type="button"
                    className="stChip stChipBtn mono"
                    title={cand}
                    onClick={() => {
                      setRss(cand);
                      setRssFound(true);
                      setShowCandidates(false);
                    }}
                  >
                    {cand.replace(/^https?:\/\/[^/]+/, '') || cand}
                  </button>
                ))}
                <button type="button" className="stChip stChipBtn" onClick={() => setShowCandidates(false)}>
                  Kapat
                </button>
              </div>
            </div>
          )}
        </StCard>

        <StCard id="image" icon="image" title="Kapak görseli">
          <StRow col htmlFor="lnkImg" label="Görsel adresi" sub="İsteğe bağlı · doğrudan görsel ya da kapak fotoğrafı bağlantısı">
            <input id="lnkImg" className="stIn" type="url" value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} placeholder="https://…/kapak.jpg" />
          </StRow>
          {thumbnail.trim() && (
            <>
              <div className="stThumb">
                <img
                  src={thumbnail}
                  alt="Önizleme"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <StGroup>
                <StItem icon="trash" danger title="Görseli kaldır" sub="Kart, sitenin simgesiyle gösterilir" onClick={() => setThumbnail('')} />
              </StGroup>
            </>
          )}
        </StCard>

        <StCard id="org" icon="folder" title="Koleksiyon ve etiketler">
          <StRow htmlFor="lnkCol" label="Koleksiyon">
            <select
              id="lnkCol"
              className="stIn stSel"
              value={collectionId || ''}
              onChange={(e) => setCollectionId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Koleksiyon yok</option>
              {collections.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </select>
          </StRow>
          <StRow col htmlFor="lnkTag" label="Etiketler" sub="Yazıp Enter'a ya da virgüle bas">
            {tags.length > 0 && (
              <div className="stChips">
                {tags.map((tag) => (
                  <span key={tag} className="stChip on">
                    #{tag}
                    <button type="button" className="stChipX" aria-label={`#${tag} etiketini kaldır`} onClick={() => handleRemoveTag(tag)}>
                      <Ico name="x" size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="stInline">
              <input
                id="lnkTag"
                className="stIn"
                type="text"
                list="lnkTagList"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    handleAddTag(tagInput);
                  }
                }}
                placeholder="etiket"
              />
              <datalist id="lnkTagList">
                {allTags.filter((t) => !tags.includes(t.name)).map((t) => (
                  <option key={t.name} value={t.name} />
                ))}
              </datalist>
              <button type="button" className="stBtn" onClick={() => handleAddTag(tagInput)} disabled={!tagInput.trim()}>
                Ekle
              </button>
            </div>
          </StRow>
          <StSwitch label="Ana sayfaya sabitle" sub="Sabitlenmiş gönderi olarak en üstte görünür" checked={isPinned} onChange={setIsPinned} />
        </StCard>

        <StCard id="notes" icon="note" title="Notlar">
          <StRow col htmlFor="lnkNotes" label="Kişisel notlar" sub="Markdown yazabilirsin; yalnızca bu cihazda saklanır">
            <textarea id="lnkNotes" className="stIn mono" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notlar…" />
          </StRow>
        </StCard>

        <div className="stBtns stEnd">
          <button type="button" className="stBtn" onClick={onClose}>
            Vazgeç
          </button>
          <button type="submit" className="stBtn pri" disabled={isSubmitting || !url.trim()}>
            {editingLink ? 'Değişiklikleri kaydet' : 'Bağlantıyı ekle'}
          </button>
        </div>
      </StBody>
    </FullscreenModal>
  );
};
