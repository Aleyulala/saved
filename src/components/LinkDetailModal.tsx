import React, { useState } from 'react';
import { FullscreenModal } from './FullscreenModal';
import { Copy, Check, Pencil, Star, Trash2, Undo2 } from 'lucide-react';
import { CollectionItem, LinkItem } from '../types';
import { formatBlogDate, getDomain } from '../utils/favicon';
import { SiteLogo } from './BrandLogoCard';
import { ozNot } from '../utils/kayit';

interface LinkDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  link: LinkItem | null;
  collection?: CollectionItem;
  onUpdateNotes: (id: number, notes: string) => Promise<void>;
  onTogglePin: (id: number, current: boolean) => void;
  onToggleRead: (id: number, current: boolean) => void;
  onToggleArchive: (id: number, current: boolean) => void;
  onMoveToTrash: (id: number) => void;
  onEdit?: (link: LinkItem) => void;
  onRestore?: (id: number) => void;
  onPermanentDelete?: (id: number) => void;
}

export const LinkDetailModal: React.FC<LinkDetailModalProps> = (p) => (p.isOpen && p.link ? <Ayrinti key={p.link.id ?? p.link.url} {...p} link={p.link} /> : null);

const Ayrinti: React.FC<LinkDetailModalProps & { link: LinkItem }> = ({
  onClose,
  link,
  collection,
  onUpdateNotes,
  onTogglePin,
  onMoveToTrash,
  onEdit,
  onRestore,
  onPermanentDelete
}) => {
  const [notes, setNotes] = useState(ozNot(link.notes));
  const [copied, setCopied] = useState(false);
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const domain = getDomain(link.url);

  const handleCopy = () => {
    navigator.clipboard.writeText(link.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveNotes = async () => {
    if (!link.id) return;
    try {
      setIsSavingNotes(true);
      await onUpdateNotes(link.id, notes);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } finally {
      setIsSavingNotes(false);
    }
  };

  const not = ozNot(link.notes);

  return (
    <FullscreenModal id="linkDetailModal" title="Ayrıntı" ariaLabel="Bağlantı ayrıntısı" maxWidth="max-w-2xl" onClose={onClose}>
      <div className="svAyr">
        <a className="svIsA" href={link.url} target="_blank" rel="noopener noreferrer"><SiteLogo url={link.url} /><span><b>{link.title || link.url}</b><small>{domain}</small></span></a>
        <div className="svIs1">
          <button type="button" onClick={handleCopy}>{copied ? <Check /> : <Copy />}<span>{copied ? 'Kopyalandı' : 'Kopyala'}</span></button>
          {link.isTrash ? (<>
            {onRestore && <button type="button" onClick={() => { if (link.id) onRestore(link.id); onClose(); }}><Undo2 /><span>Geri al</span></button>}
            {onPermanentDelete && <button type="button" className="sil" onClick={() => { if (link.id && window.confirm(`"${link.title || link.url}" kalıcı olarak silinsin mi? Bu geri alınamaz.`)) { onPermanentDelete(link.id); onClose(); } }}><Trash2 /><span>Sil</span></button>}
          </>) : (<>
            <button type="button" aria-pressed={Boolean(link.isPinned)} onClick={() => link.id && onTogglePin(link.id, link.isPinned)}><Star /><span>{link.isPinned ? 'Sabit' : 'Sabitle'}</span></button>
            {onEdit && <button type="button" onClick={() => onEdit(link)}><Pencil /><span>Düzenle</span></button>}
            <button type="button" className="sil" onClick={() => { if (link.id) onMoveToTrash(link.id); onClose(); }}><Trash2 /><span>Çöpe at</span></button>
          </>)}
        </div>
        <dl>
          <div><dt>Koleksiyon</dt><dd>{collection ? collection.name : 'Yok'}</dd></div>
          <div><dt>Eklendi</dt><dd>{formatBlogDate(link.createdAt, true)}</dd></div>
          <div className="tam"><dt>Adres</dt><dd className="select-text">{link.url}</dd></div>
          {link.description && <div className="tam"><dt>Açıklama</dt><dd className="select-text">{link.description}</dd></div>}
          {link.rss && <div className="tam"><dt>Akış</dt><dd><a href={link.rss} target="_blank" rel="noopener noreferrer">{link.rss}</a></dd></div>}
        </dl>
        {link.tags?.length > 0 && <div className="svEtk kck">{link.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
        <label className="svAyrN"><b>Notum</b>
          <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notunuzu buraya yazın" />
        </label>
        <button type="button" className="svDg" onClick={handleSaveNotes} disabled={isSavingNotes || notes === not}>{saveSuccess ? 'Kaydedildi' : isSavingNotes ? 'Kaydediliyor' : 'Notu kaydet'}</button>
      </div>
    </FullscreenModal>
  );
};
