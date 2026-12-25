import { createPortal } from 'react-dom';
import { useSheet, SheetGrip } from '../utils/sheet';
import React, { useState, useEffect, useMemo } from 'react';
import { PostReactions } from './PostReactions';
import { PostMediaSlider } from './PostMediaSlider';
import { getCategoryFallbackImages } from '../utils/mediaExtractor';
import { Check, Copy, Mail, Link2 as LinkIcon2 } from 'lucide-react';
import { ozNot } from '../utils/kayit';
import { CollectionItem, LinkItem } from '../types';
import { formatBlogDate, getDomain } from '../utils/favicon';
import { ArchiveAddIcon, ArchiveTickIcon, BloggerEyeIcon, ChatBloggerIcon, Share1Icon, CloseIcon, FacebookIcon, WhatsappIcon, TwitterIcon, TelegramIcon } from './BloggerIcons';
import { MediaItem } from './UniversalMediaModal';
import { getAuthorData } from '../utils/bloggerAuthors';
import { extractPostMedia } from '../utils/mediaExtractor';
import { LinkCard } from './LinkCard';
import { SiteLogo } from './BrandLogoCard';
import { Ok, bloklar } from './Kare';
import { openContact } from '../utils/contact';

interface BloggerPostViewProps {
  link: LinkItem;
  allLinks: LinkItem[];
  collection?: CollectionItem;
  onBack: () => void;
  onNavigatePost: (link: LinkItem) => void;
  onTogglePin: (id: number, current: boolean) => void;
  onToggleRead: (id: number, current: boolean) => void;
  onToggleArchive: (id: number, current: boolean) => void;
  onMoveToTrash: (id: number) => void;
  onEdit: (link: LinkItem) => void;
  onOpenMedia?: (items: MediaItem[], initialIndex?: number, opts?: { floating?: boolean }) => void;
  /** Etikete basınca o etiketli bağlantıları listeler */
  onSelectTag?: (tag: string) => void;
}

export const BloggerPostView: React.FC<BloggerPostViewProps> = ({
  link,
  allLinks,
  collection,
  onBack,
  onNavigatePost,
  onTogglePin,
  onOpenMedia,
  onSelectTag
}) => {
  const [copied, setCopied] = useState(false);
  const [shareThumbFailed, setShareThumbFailed] = useState(false);
  // Otomatik Medya ve Video Çıkarıcı (Extractor: Asla Central Cinema fallback kullanmaz)
  const postMedia = useMemo(() => extractPostMedia(link), [link]);
  const primaryImage = postMedia.primaryImage;
  const mediaItems = postMedia.items;
  const hasRealMedia = mediaItems.some((it: MediaItem) => !!it.url && it.url.trim().length > 0) || (!!primaryImage && primaryImage.trim().length > 0);
  const [activeTab, setActiveTab] = useState<'medya' | 'yazi'>('medya');
  const [selectedMediaIndex, setSelectedMediaIndex] = useState<number>(0);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  /* #Paylaş: Class #Arama ile aynı alt pencere — tutamaçtan aşağı çekince, arka plana dokununca ya da Esc ile kapanır */
  const shareSheet = useSheet<HTMLDivElement>(() => setIsShareModalOpen(false));
  useEffect(() => {
    if (!isShareModalOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsShareModalOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isShareModalOpen]);

  const activeLinks = allLinks.filter(l => !l.isTrash && !l.isArchived);
  const currentIndex = activeLinks.findIndex(l => l.id === link.id);
  const prevLink = currentIndex > 0 ? activeLinks[currentIndex - 1] : (activeLinks.length > 1 ? activeLinks[1] : null);

  const currentAuthor = getAuthorData(link.authorName || 'Ali');
  const [authorImgError, setAuthorImgError] = useState(false);
  const authorInitial = (currentAuthor.name || 'A').charAt(0).toUpperCase();

  // Greeting
  // Blogdaki saat kuralı: <4 İyi uykular, <12 Günaydın, <17 İyi günler, <22 İyi akşamlar, sonrası İyi geceler
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 4) return 'İyi uykular!';
    if (h < 12) return 'Günaydın!';
    if (h < 17) return 'İyi günler!';
    if (h < 22) return 'İyi akşamlar!';
    return 'İyi geceler!';
  })();

  const handleCopy = () => {
    navigator.clipboard.writeText(link.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareUrl = encodeURIComponent(link.url);
  const shareTitle = encodeURIComponent(link.title);

  const fallbackMediaItems: MediaItem[] = useMemo(
    () => getCategoryFallbackImages(link.tags?.[0] || '', link.title, link.id, link.url, 3).map(u => ({ type: 'image' as const, url: u, title: link.title })),
    [link]
  );
  const currentMedia = mediaItems[selectedMediaIndex] || mediaItems[0] || (primaryImage ? { type: 'image' as const, url: primaryImage, title: link.title } : null);

  useEffect(() => {
    setActiveTab('medya');
    setSelectedMediaIndex(0);
    setShareThumbFailed(false);
  }, [link.id]);

  // Benzer Yazılar: Önce aynı kategori/etikete sahip yazılar, yetmezse diğer aktif yazılar
  const relatedPosts = useMemo(() => {
    const others = activeLinks.filter(l => l.id !== link.id);
    const primaryTag = link.tags && link.tags[0];
    if (!primaryTag) return others.slice(0, 3);

    const sameTag = others.filter(l => l.tags && l.tags.includes(primaryTag));
    const differentTag = others.filter(l => !l.tags || !l.tags.includes(primaryTag));
    return [...sameTag, ...differentTag].slice(0, 3);
  }, [activeLinks, link.id, link.tags]);

  const ekle = (t: number) => formatBlogDate(t, true);
  const degisti = link.updatedAt && link.updatedAt - link.createdAt > 864e5;
  const medya = hasRealMedia && mediaItems.length > 0;
  const seritOge = medya ? mediaItems : fallbackMediaItems;

  return (
    <article className="svAna svYazi">
      <div className="svYol1">
        <button type="button" onClick={onBack}><Ok yon={-1} />Ana sayfa</button>
        {link.tags[0] && (onSelectTag
          ? <button type="button" onClick={() => onSelectTag(link.tags[0])} title={`#${link.tags[0]} etiketli bağlantılar`}>{link.tags[0]}</button>
          : <span>{link.tags[0]}</span>)}
        {link.views ? <span><BloggerEyeIcon />{link.views}</span> : null}
        <span>{greeting}</span>
      </div>

      <header className="svYazB">
        <h1>{link.title}</h1>
        <div className="svYazK">
          {authorImgError ? <span className="svYazR">{authorInitial}</span> : <img className="svYazR" src={currentAuthor.avatar} alt="" onError={() => setAuthorImgError(true)} />}
          <span><b>{currentAuthor.name}</b><small>{ekle(link.createdAt)}{degisti ? ` · ${ekle(link.updatedAt)} güncellendi` : ''}</small></span>
        </div>
      </header>

      <div className="svIs1">
        <a className="svIsA" href={link.url} target="_blank" rel="noopener noreferrer"><SiteLogo url={link.url} /><span><b>Siteyi aç</b><small>{getDomain(link.url)}</small></span></a>
        <button type="button" aria-pressed={Boolean(link.isPinned)} onClick={() => link.id && onTogglePin(link.id, link.isPinned)}>{link.isPinned ? <ArchiveTickIcon className="" /> : <ArchiveAddIcon className="" />}<span>{link.isPinned ? 'Sabit' : 'Sabitle'}</span></button>
        <button type="button" onClick={() => setIsShareModalOpen(true)}><Share1Icon className="" /><span>Paylaş</span></button>
        <button type="button" onClick={openContact}><ChatBloggerIcon className="" /><span>Yorum</span></button>
      </div>

      <div>
        <div className="svSek" role="tablist" aria-label="Bağlantı içeriği">
          <button type="button" role="tab" aria-selected={activeTab === 'medya'} onClick={() => setActiveTab('medya')}>Medya</button>
          <button type="button" role="tab" aria-selected={activeTab === 'yazi'} onClick={() => setActiveTab('yazi')}>Yazı</button>
        </div>
        {activeTab === 'medya' ? (
          /* Fotoğrafı olmayan bağlantıda ilk kare sitenin kendisidir */
          <PostMediaSlider
            items={seritOge}
            brand={medya ? undefined : { url: link.url, title: link.title }}
            index={Math.min(selectedMediaIndex, seritOge.length - (medya ? 1 : 0))}
            onIndexChange={setSelectedMediaIndex}
            title={link.title}
            onOpenMedia={onOpenMedia}
          />
        ) : (
          <div className="svMet">
            <p>{link.description || 'Bu bağlantı için açıklama yazılmamış.'}</p>
            {ozNot(link.notes).trim() && <p className="not"><b>Not</b>{ozNot(link.notes)}</p>}
          </div>
        )}
      </div>

      {link.id != null && <PostReactions postKey={`post_${link.id}`} />}

      {link.tags.length > 0 && (
        <div className="svEtk kck">
          {link.tags.map((tag) => <button key={tag} type="button" disabled={!onSelectTag} onClick={() => onSelectTag?.(tag)} title={`#${tag} etiketli bağlantılar`}><b>{tag}</b></button>)}
        </div>
      )}

      {prevLink && (
        <button type="button" className="svSatA svOnc" onClick={() => onNavigatePost(prevLink)}>
          <Ok yon={-1} /><span><small>Önceki</small><b>{prevLink.title}</b></span>
        </button>
      )}

      {relatedPosts.length > 0 && (
        <section className="svBol" aria-label="Benzer bağlantılar">
          <div className="svB"><h2>Benzerleri</h2>{link.tags[0] && onSelectTag && <button type="button" className="svHep" onClick={() => onSelectTag(link.tags[0])}>Tümü</button>}</div>
          <div className="svPano">
            {bloklar(relatedPosts).map((k, i) => (
              <div className="svBlok" key={i}>{k.map(({ boy, x }) => <LinkCard key={x.id || x.url} link={x} boy={boy} onOpenPostPage={onNavigatePost} onTogglePin={onTogglePin} />)}</div>
            ))}
          </div>
        </section>
      )}

      {/* Paylaş: alttan açılan pencere */}
      {isShareModalOpen && createPortal(
        <div className="shBackdrop fixed inset-0 z-[999999] flex items-end justify-center animate-in fade-in duration-150" onClick={() => setIsShareModalOpen(false)}>
        <div
          id="ShareFullscreenModal"
          ref={shareSheet}
          role="dialog"
          aria-modal="true"
          aria-label="Paylaş"
          onClick={(e) => e.stopPropagation()}
          className="sh-fullscreen shSheet cSheet"
        >
          <SheetGrip />
          <div className="popH svPnH"><span>Paylaş</span><button type="button" className="svX" onClick={() => setIsShareModalOpen(false)} title="Kapat" aria-label="Kapat"><CloseIcon className="" /></button></div>
          <div className="shBody flex-1 w-full flex items-center justify-center py-6 px-[21px] overflow-y-auto">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[540px] text-yazi">
              <div className="shCard">
                {primaryImage && !shareThumbFailed ? (
                  <img src={primaryImage} alt="" referrerPolicy="no-referrer" className="shThumb" onError={() => setShareThumbFailed(true)} />
                ) : (
                  /* Fotoğraf yoksa ya da yüklenemezse sitenin logosu (bozuk resim yerine) */
                  <SiteLogo url={link.url} />
                )}
                <div className="min-w-0 flex-1">
                  <h4 className="shCardT">{link.title}</h4>
                  <span className="shCardS">{getDomain(link.url)}</span>
                </div>
              </div>

              <div className="shGrid">
                <a className="shBtn" target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}>
                  <span className="shCirc"><FacebookIcon className="w-[26px] h-[26px]" /></span>
                  <span>Facebook</span>
                </a>
                <a className="shBtn" target="_blank" rel="noreferrer" href={`https://api.whatsapp.com/send?text=${shareTitle}%20${shareUrl}`}>
                  <span className="shCirc"><WhatsappIcon className="w-[26px] h-[26px]" /></span>
                  <span>WhatsApp</span>
                </a>
                <a className="shBtn" target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareUrl}`}>
                  <span className="shCirc"><TwitterIcon className="w-[26px] h-[26px]" /></span>
                  <span>X</span>
                </a>
                <a className="shBtn" target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${shareUrl}&text=${shareTitle}`}>
                  <span className="shCirc"><TelegramIcon className="w-[26px] h-[26px]" /></span>
                  <span>Telegram</span>
                </a>
                <a className="shBtn" target="_blank" rel="noreferrer" href={`https://pinterest.com/pin/create/button/?url=${shareUrl}&description=${shareTitle}`}>
                  <span className="shCirc"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12.6 6.2c-3 0-4.6 2-4.6 4.1 0 1 .5 2.2 1.3 2.6.2.1.3 0 .3-.1l.2-.8c0-.2 0-.3-.1-.4-.4-.5-.7-1.100-.7-1.900 0-1.900 1.400-3.700 3.800-3.700 2.100 0 3.300 1.300 3.300 3 0 2.200-1 4.100-2.400 4.100-.8 0-1.400-.7-1.200-1.500.2-1 .7-2 .7-2.700 0-.6-.3-1.100-1-1.100-.8 0-1.500.8-1.500 2 0 .7.2 1.200.2 1.200l-1 4.100c-.2.900-.1 2 0 2.800 0 .1.100.1.200 0 .1-.1.900-1.200 1.200-2.300l.5-1.800c.3.500 1 .9 1.800.9 2.400 0 4-2.200 4-5.100 0-2.200-1.900-4.300-4.800-4.300z" /></svg></span>
                  <span>Pinterest</span>
                </a>
                <a className="shBtn" target="_blank" rel="noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}>
                  <span className="shCirc"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M4.500 9h3.200v10.500H4.500zM6.100 3.900a1.900 1.900 0 110 3.800 1.900 1.900 0 010-3.800zM9.800 9h3v1.400h.1c.4-.8 1.500-1.700 3.100-1.700 3.300 0 3.900 2.200 3.900 5v5.800h-3.200v-5.100c0-1.200 0-2.800-1.700-2.800s-2 1.300-2 2.700v5.200H9.800z" /></svg></span>
                  <span>LinkedIn</span>
                </a>
                <a className="shBtn" target="_blank" rel="noreferrer" href={`https://social-plugins.line.me/lineit/share?url=${shareUrl}`}>
                  <span className="shCirc"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 3C6.800 3 2.600 6.400 2.600 10.600c0 3.700 3.300 6.800 7.800 7.400.3.100.7.200.8.500.1.300.1.700 0 1l-.1.900c0 .3-.2 1 .9.500s5.800-3.400 7.900-5.800c1.400-1.600 2.100-3.200 2.100-4.500C20.000 6.400 16.800 3 12 3z" /><text x="12" y="12.600" textAnchor="middle" fontSize="5.200" fontWeight="800" fill="#2b2b2b" fontFamily="Arial,sans-serif">LINE</text></svg></span>
                  <span>Line</span>
                </a>
                <a className="shBtn" href={`mailto:?subject=${shareTitle}&body=${shareUrl}`}>
                  <span className="shCirc"><Mail className="shMail" /></span>
                  <span>E-posta</span>
                </a>
              </div>

              <div className="shOr">ya da bağlantıyı kopyala</div>
              <div className="shCopy">
                <LinkIcon2 className="w-5 h-5 shrink-0 opacity-70" />
                <input type="text" readOnly value={link.url} className="shUrl" />
                <button type="button" onClick={handleCopy} className="shCopyBtn" title="Kopyala" aria-label="Kopyala">
                  {copied ? <Check className="w-5 h-5 text-vurgu" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

        </div>
        </div>
      , document.body)}

    </article>
  );
};
