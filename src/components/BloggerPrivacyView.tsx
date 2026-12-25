import React, { useState, useEffect, useMemo } from 'react';
import { PRIVACY_SECTIONS } from '../data/privacyContent';
import { PostMediaSlider } from './PostMediaSlider';
import { MediaItem } from './UniversalMediaModal';
import { getCategoryFallbackImages } from '../utils/mediaExtractor';
import { getAuthorData } from '../utils/bloggerAuthors';
import { Ok } from './Kare';

interface BloggerPrivacyViewProps {
  onBack: () => void;
  onGoHome?: () => void;
  onOpenMedia?: (items: MediaItem[], initialIndex?: number, opts?: { floating?: boolean }) => void;
}

export const BloggerPrivacyView: React.FC<BloggerPrivacyViewProps> = ({
  onBack,
  onGoHome,
  onOpenMedia
}) => {
  const [mediaIdx, setMediaIdx] = useState(0);
  const mediaItems: MediaItem[] = useMemo(
    () => getCategoryFallbackImages('guvenlik', 'Gizlilik Politikası', 'privacy', 'privacy', 3).map(u => ({ type: 'image' as const, url: u, title: 'Gizlilik Politikası' })),
    []
  );
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const authorData = getAuthorData('NEGRONN');

  // Generate direct canonical policy link for Blogger embedding
  const privacyDirectUrl = `${window.location.origin}${window.location.pathname}?view=privacy`;

  useEffect(() => {
    // If a hash or section is in URL, scroll to it smoothly
    const hash = window.location.hash.replace(/^#/, '');
    if (hash) {
      setActiveSectionId(hash);
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
    }
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(privacyDirectUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePillClick = (sectionId: string) => {
    setActiveSectionId(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    // Update URL hash without full reload
    const url = new URL(window.location.href);
    url.searchParams.set('view', 'privacy');
    url.hash = sectionId;
    window.history.replaceState(window.history.state, '', url.toString());
  };

  return (
    <div className="svAna svYazi svGiz select-text">
      <div className="svYol1">
        <button type="button" onClick={onBack}><Ok yon={-1} />Ana sayfa</button>
        <button type="button" onClick={handleCopyLink}>{copiedLink ? 'Bağlantı kopyalandı' : 'Bağlantıyı kopyala'}</button>
      </div>

      <header className="svYazB">
        <h1>Gizlilik, yayın ilkeleri ve GPLv3 lisansı</h1>
        <div className="svYazK">
          <img className="svYazR" src={authorData.avatar} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          <span><b>{authorData.name}</b><small>6 Kasım 2026 · 12 dakikalık okuma</small></span>
        </div>
      </header>

      {/* Medya slaydı + hikaye şeridi (Blogger sayfalarındaki gibi) */}
      <div>
        <PostMediaSlider items={mediaItems} index={mediaIdx} onIndexChange={setMediaIdx} title="Gizlilik Politikası" onOpenMedia={onOpenMedia} />
      </div>

      <nav className="svEtk kck" aria-label="Bölümler">
        {PRIVACY_SECTIONS.map((sec) => <button key={sec.id} type="button" aria-current={activeSectionId === sec.id || undefined} onClick={() => handlePillClick(sec.id)}><b>{sec.title}</b></button>)}
      </nav>

      {PRIVACY_SECTIONS.map((sec) => (
        <article key={sec.id} id={sec.id} className="svMet svGizB">
          {sec.subtitle && <small>{sec.subtitle}</small>}
          <h2>{sec.title}</h2>
          {sec.badge && <p className="svGizR">{sec.badge}</p>}
          <div className="svGizM" dangerouslySetInnerHTML={{ __html: sec.bodyHtml }} />
        </article>
      ))}

      <section className="svMet svGizY" id="author" aria-label="Yazar">
        <p><b>{authorData.name}</b> · {authorData.role}</p>
        <p>{authorData.bio}</p>
        <div className="svEtk kck">
          <a href={authorData.url} target="_blank" rel="noopener noreferrer"><b>Blogger</b></a>
          <a href={authorData.communityUrl} target="_blank" rel="noopener noreferrer"><b>Topluluk</b></a>
          <a href={authorData.telegram} target="_blank" rel="noopener noreferrer"><b>Telegram</b></a>
          <a href={authorData.vk} target="_blank" rel="noopener noreferrer"><b>VK</b></a>
          <a href={`mailto:${authorData.email}`}><b>E-posta</b></a>
        </div>
      </section>
    </div>
  );
};
