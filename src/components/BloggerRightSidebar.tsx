import React, { useRef, useState, useEffect, useMemo } from 'react';
import { FullscreenModal } from './FullscreenModal';
import { createPortal } from 'react-dom';
import { CloseIcon, ChatBloggerIcon } from './BloggerIcons';
import { CollectionItem, LinkItem, TagItem } from '../types';
import { getDomain } from '../utils/favicon';
import { SiteLogo } from './BrandLogoCard';
import { APPS_SCRIPT_URL, CONTACT_WIDGET_URL } from '../config';

interface BloggerRightSidebarProps {
  pinnedLinks: LinkItem[];
  allLinks: LinkItem[];
  collections: CollectionItem[];
  tags: TagItem[];
  counts: {
    all: number;
    pinned: number;
    trash: number;
    collections: Record<number, number>;
    tags: Record<string, number>;
  };
  onSelectCollection: (id: number) => void;
  onSelectTag: (tag: string) => void;
  onOpenPostPage: (link: LinkItem) => void;
  onTogglePin?: (id: number, current: boolean) => void;
  // Mobile / Drawer props
  isDrawerOpen?: boolean;
  onCloseDrawer?: () => void;
  // #İletişim → Nsone Bot spotlight sinyali (her artış pencereyi açar)
  contactOpenSignal?: number;
}

export const BloggerRightSidebar: React.FC<BloggerRightSidebarProps> = ({
  pinnedLinks,
  allLinks,
  collections,
  tags,
  counts,
  onSelectCollection,
  onSelectTag,
  onOpenPostPage,
  onTogglePin,
  isDrawerOpen = false,
  onCloseDrawer,
  contactOpenSignal = 0
}) => {
  // Nsone Bot Carousel Slider states
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [shakeStep, setShakeStep] = useState<number | null>(null);

  // Nsone Bot Spotlight (Blogger #ContactForm2 .cf-spotlight 1:1)
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [typingDone, setTypingDone] = useState(true);

  const openSpotlight = () => {
    setSentSuccess(false);
    setTypingDone(false);
    setIsSpotlightOpen(true);
    // 'Yazıyor...' animasyonu: 700ms sonra baloncuklar sırayla belirir
    setTimeout(() => setTypingDone(true), 700);
    // nsone.xml 1:1: açılırken ilk giriş alanına odaklan
    setTimeout(() => nameInputRef.current?.focus(), 150);
  };

  const closeSpotlight = () => {
    setIsSpotlightOpen(false);
    setSentSuccess(false);
  };

  // #İletişim bağlantıları spotlight'ı açar (nsone.xml openSpotlight 1:1)
  useEffect(() => {
    if (contactOpenSignal > 0) {
      openSpotlight();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactOpenSignal]);

  // Global tıklama ve postMessage dinleyicileri (Direk linke gitmeyi engeller ve modalı açar)
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (ev.data && (ev.data.action === 'close_contact_widget' || ev.data.type === 'topicroom_contact_close')) {
        closeSpotlight();
      }
    };
    window.addEventListener('message', onMsg);

    const onGlobalClick = (ev: MouseEvent) => {
      const target = (ev.target as HTMLElement)?.closest('a');
      // "Sitelerimiz" karesi sitenin kendisini yeni sekmede açar; öbür Chat bağlantıları pencereyi açar
      if (!target || target.closest('#akSite')) return;
      const href = target.getAttribute('href') || '';
      if (
        href === '#ContactForm2' ||
        href === '#contact' ||
        href === '#iletisim' ||
        href.includes('AKfycby2BbaRplWrOLZDiTba4Wnn9LAy6m2IuIBDmhFS6aSYr-fagSGVKbw_PYb9aajK39jZ') || href.includes(APPS_SCRIPT_URL)
      ) {
        ev.preventDefault();
        ev.stopPropagation();
        openSpotlight();
      }
    };
    document.addEventListener('click', onGlobalClick, true);

    return () => {
      window.removeEventListener('message', onMsg);
      document.removeEventListener('click', onGlobalClick, true);
    };
  }, []);

  // Esc ile kapatma + gövde kaydırma kilidi + iframe tema senkronizasyonu (negron-v3.xml 1:1)
  const syncContactIframeTheme = () => {
    try {
      const ifr = document.getElementById('bttContactWidgetIframeGithub') as HTMLIFrameElement | null;
      if (!ifr || !ifr.contentWindow) return;
      const htmlEl = document.documentElement;
      const isLight = htmlEl.classList.contains('lgT') || htmlEl.classList.contains('light');
      const cs = window.getComputedStyle(htmlEl);
      const accent = (cs.getPropertyValue('--linkC') || cs.getPropertyValue('--linkB') || '#9aa0a6').trim();
      ifr.contentWindow.postMessage(
        {
          type: 'topicroom_theme_sync',
          theme: isLight ? 'light' : 'dark',
          accent: accent || '#9aa0a6',
        },
        '*'
      );
    } catch {
      // ignore cross-origin frame warning
    }
  };

  useEffect(() => {
    if (!isSpotlightOpen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' || ev.keyCode === 27) closeSpotlight();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t1 = setTimeout(syncContactIframeTheme, 120);
    const t2 = setTimeout(syncContactIframeTheme, 550);
    const obs = new MutationObserver(syncContactIframeTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      clearTimeout(t1);
      clearTimeout(t2);
      obs.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSpotlightOpen]);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const msgInputRef = useRef<HTMLTextAreaElement>(null);
  const submitBtnRef = useRef<HTMLButtonElement>(null);

  // Prepare popular posts (top 5 Linkwarden links)
  const popularPosts = useMemo(() => {
    return [...allLinks].filter(l => !l.isTrash && !l.isArchived).slice(0, 5);
  }, [allLinks]);

  const listPosts = popularPosts;

  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  const triggerShake = (step: number, errorText: string) => {
    setErrorMessage(errorText);
    setShakeStep(step);
    setTimeout(() => {
      setShakeStep(null);
    }, 350);
  };

  const goToStep = (step: number) => {
    setCurrentStep(step);
    setErrorMessage('');
    setTimeout(() => {
      if (step === 0) nameInputRef.current?.focus();
      else if (step === 1) emailInputRef.current?.focus();
      else if (step === 2) {
        if (msgInputRef.current) {
          msgInputRef.current.focus();
          msgInputRef.current.style.height = 'auto';
          const scrollH = msgInputRef.current.scrollHeight;
          const newH = Math.min(220, Math.max(48, scrollH));
          msgInputRef.current.style.height = `${newH}px`;
          msgInputRef.current.style.overflowY = scrollH > 220 ? 'auto' : 'hidden';
        }
      } else if (step === 3) {
        submitBtnRef.current?.focus();
      }
    }, 120);
  };

  const handleNext0 = () => {
    const n = contactName.trim();
    if (!n || n.length < 2) {
      triggerShake(0, 'Lütfen adınızı girin.');
      nameInputRef.current?.focus();
      return;
    }
    goToStep(1);
  };

  const handleNext1 = () => {
    const em = contactEmail.trim();
    if (!em || !validateEmail(em)) {
      triggerShake(1, 'Lütfen geçerli bir e-posta adresi girin.');
      emailInputRef.current?.focus();
      return;
    }
    goToStep(2);
  };

  const handleNext2 = () => {
    const msg = contactMessage.trim();
    if (!msg || msg.length < 2) {
      triggerShake(2, 'Lütfen mesajınızı yazın.');
      msgInputRef.current?.focus();
      return;
    }
    goToStep(3);
  };

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContactMessage(e.target.value);
    if (errorMessage) setErrorMessage('');
    const target = e.target;
    target.style.height = 'auto';
    const scrollH = target.scrollHeight;
    const newH = Math.min(220, Math.max(48, scrollH));
    target.style.height = `${newH}px`;
    target.style.overflowY = scrollH > 220 ? 'auto' : 'hidden';
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim()) {
      goToStep(0);
      triggerShake(0, 'Lütfen adınızı girin.');
      return;
    }
    if (!contactEmail.trim() || !validateEmail(contactEmail.trim())) {
      goToStep(1);
      triggerShake(1, 'Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (!contactMessage.trim()) {
      goToStep(2);
      triggerShake(2, 'Lütfen mesajınızı yazın.');
      return;
    }

    setIsSending(true);
    setErrorMessage('');

    const accessKey = localStorage.getItem('nsone_web3forms_key') || '';

    const resetContactFormAfterSuccess = () => {
      setTimeout(() => {
        setSentSuccess(false);
        setContactName('');
        setContactEmail('');
        setContactMessage('');
        setCurrentStep(0);
        setErrorMessage('');
      }, 4000);
    };

    // Web3Forms anahtarı yoksa, süresi dolduysa (token bitince) veya gönderim
    // başarısız olursa otomatik olarak mailto yedeğine geçilir:
    const openMailtoFallback = () => {
      const mailtoUrl = `mailto:mrstar14155@gmail.com?subject=${encodeURIComponent(
        'SAVED Nsone Bot Mesajı - ' + contactName.trim()
      )}&body=${encodeURIComponent(
        `Ad: ${contactName.trim()}\nE-posta: ${contactEmail.trim()}\n\nMesaj:\n${contactMessage.trim()}`
      )}`;
      window.open(mailtoUrl, '_blank');
      setIsSending(false);
      setSentSuccess(true);
      resetContactFormAfterSuccess();
    };

    try {
      if (accessKey) {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            access_key: accessKey,
            name: contactName.trim(),
            email: contactEmail.trim(),
            message: contactMessage.trim(),
            from_name: 'SAVED - Nsone Bot',
            subject: `SAVED Nsone Bot - Yeni Mesaj: ${contactName.trim()}`
          })
        });

        const data = await response.json().catch(() => ({ success: false as boolean, message: '' }));
        if (data.success) {
          setIsSending(false);
          setSentSuccess(true);
          resetContactFormAfterSuccess();
          return;
        }

        // Anahtar geçersiz veya süresi dolmuşsa kayıtlı anahtarı temizle
        const failMsg = String(data.message || '').toLowerCase();
        if (
          !response.ok ||
          failMsg.includes('key') ||
          failMsg.includes('token') ||
          failMsg.includes('invalid') ||
          failMsg.includes('unauthorized') ||
          failMsg.includes('expired')
        ) {
          try { localStorage.removeItem('nsone_web3forms_key'); } catch { /* yoksay */ }
        }
        throw new Error(data.message || 'Gönderim başarısız oldu.');
      } else {
        // Web3Forms anahtarı henüz girilmemişse, doğrudan mailto fallback'i çalıştır:
        openMailtoFallback();
      }
    } catch {
      // Web3Forms erişilemiyorsa (token bitti / ağ hatası) mailto yedeğine geç
      openMailtoFallback();
    }
  };

  // Nsone Bot iç paneli — spotlight modal içeriği (nsone.xml .cf-spotlight 1:1)
  const nsoneBotPanel = (
    <>
      {/* Nsone Bot Başlığı */}
      <div className="flex items-center gap-3 pb-3 mb-3 pr-10">
        <div className="relative w-10 h-10 rounded-full bg-hafif flex items-center justify-center text-vurgu shrink-0">
          <ChatBloggerIcon className="w-5 h-5" />
          <span
            className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-hafif border-2 border-transparent"
            title="Çevrimiçi"
          />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-yazi text-sm leading-tight">Nsone Bot</span>
          <span className="text-vurgu text-[12px] font-medium leading-tight">{typingDone ? 'Çevrimiçi' : 'yazıyor...'}</span>
        </div>
      </div>

      {/* Nsone Bot Tane Tane Mesaj Baloncukları (yazıyor... → sırayla belirir) */}
      <div className="flex flex-col gap-1.5 max-w-[96%] mb-3.5">
        {!typingDone && (
          <div className="cf-typing rounded-[4px] bg-kutu px-3.5 py-3 w-fit">
            <i /><i /><i />
          </div>
        )}
        <div
          style={{ transitionDelay: typingDone ? '0ms' : '0ms' }}
          className={`rounded-[4px] bg-kutu p-2.5 px-3.5 text-xs text-yazi leading-relaxed transition-all duration-300 ${
            typingDone ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          Merhaba! 👋
        </div>
        <div
          style={{ transitionDelay: typingDone ? '120ms' : '0ms' }}
          className={`rounded-[4px] bg-kutu p-2.5 px-3.5 text-xs text-yazi leading-relaxed transition-all duration-300 ${
            typingDone ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          Bir sorunuz, öneriniz veya mesajınız varsa lütfen aşağıdaki formu doldurarak bize iletin.
        </div>
        <div
          style={{ transitionDelay: typingDone ? '240ms' : '0ms' }}
          className={`rounded-[4px] bg-kutu p-2.5 px-3.5 text-xs text-yazi leading-relaxed transition-all duration-300 ${
            typingDone ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          <div>Size e-posta adresinizden en kısa sürede dönüş yapacağız.</div>
          <div className="flex items-center justify-end gap-1 text-[12px] text-yazi mt-1">
            <span>Şimdi</span>
            <svg className="w-3.5 h-3.5 stroke-current fill-none" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M18 6L7 17l-5-5M22 10l-7.5 7.5L13 16" />
            </svg>
          </div>
        </div>
      </div>

      {sentSuccess ? (
        <div className="p-3.5 rounded-[4px] bg-hafif text-vurgu text-xs text-center font-medium animate-in fade-in">
          Mesajınız başarıyla iletildi! En kısa sürede dönüş yapacağız.
        </div>
      ) : (
        <form onSubmit={handleContactSubmit}>
          <div className="ns-slider-container">
            {/* 0. Ad (İsim) Slaytı */}
            <div className={`ns-slide ${currentStep === 0 ? 'active' : currentStep > 0 ? 'passed' : ''} ${shakeStep === 0 ? 'ns-shake' : ''}`}>
              <div className="ns-input-wrap">
                <input
                  ref={nameInputRef}
                  type="text"
                  value={contactName}
                  onChange={(e) => {
                    setContactName(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleNext0();
                    }
                  }}
                  placeholder=" "
                  autoComplete="name"
                />
                <label>İsim</label>
              </div>
              <button
                type="button"
                onClick={handleNext0}
                className="ns-btn-next"
                title="İleri"
                aria-label="İleri"
              >
                <svg viewBox="0 0 24 24">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </div>

            {/* 1. E-posta Slaytı */}
            <div className={`ns-slide ${currentStep === 1 ? 'active' : currentStep > 1 ? 'passed' : ''} ${shakeStep === 1 ? 'ns-shake' : ''}`}>
              <div className="ns-input-wrap">
                <input
                  ref={emailInputRef}
                  type="email"
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleNext1();
                    }
                  }}
                  placeholder=" "
                  autoComplete="email"
                />
                <label>E-posta</label>
              </div>
              <button
                type="button"
                onClick={handleNext1}
                className="ns-btn-next"
                title="İleri"
                aria-label="İleri"
              >
                <svg viewBox="0 0 24 24">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </div>

            {/* 2. Mesaj Slaytı */}
            <div className={`ns-slide ns-slide-msg ${currentStep === 2 ? 'active' : currentStep > 2 ? 'passed' : ''} ${shakeStep === 2 ? 'ns-shake' : ''}`}>
              <div className="ns-input-wrap ns-msg-field">
                <textarea
                  ref={msgInputRef}
                  rows={1}
                  value={contactMessage}
                  onChange={handleMessageChange}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleNext2();
                    }
                  }}
                  placeholder=" "
                />
                <label>Mesajınız</label>
              </div>
              <button
                type="button"
                onClick={handleNext2}
                className="ns-btn-next"
                title="İleri"
                aria-label="İleri"
              >
                <svg viewBox="0 0 24 24">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </div>

            {/* 3. Gönder Butonu Slaytı */}
            <div className={`ns-slide ${currentStep === 3 ? 'active' : ''} ${shakeStep === 3 ? 'ns-shake' : ''}`}>
              <button
                ref={submitBtnRef}
                type="submit"
                disabled={isSending}
                className="ns-btn-submit"
              >
                <svg viewBox="0 0 24 24">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                <span>{isSending ? 'Gönderiliyor...' : 'Mesajı Gönder'}</span>
              </button>
            </div>
          </div>

          {/* Hata Bildirimi */}
          {errorMessage && (
            <div className="mt-2.5 p-2 rounded-[4px] bg-hatah text-hata text-xs text-center font-medium">
              {errorMessage}
            </div>
          )}
        </form>
      )}
    </>
  );

  const kapa = () => onCloseDrawer?.();
  const etiketler = [...tags].map((t) => ({ ad: t.name, n: counts.tags[t.name] || 0 })).filter((t) => t.n > 0).sort((x, y) => y.n - x.n).slice(0, 14);
  const icerik = (
    <div className="svAna">
      <section className="svBol" aria-label="Popüler">
        <div className="svB"><h2>Popüler</h2></div>
        <ol className="svPop">
          {listPosts.map((post, i) => (
            <li key={post.id || i}>
              <button type="button" onClick={() => { onOpenPostPage(post); kapa(); }}>
                <i>{i + 1}</i><span><b>{post.title}</b><small>{getDomain(post.url)}</small></span><SiteLogo url={post.url} />
              </button>
            </li>
          ))}
        </ol>
      </section>
      <section className="svBol" aria-label="Etiketler">
        <div className="svB"><h2>Etiketler</h2></div>
        <div className="svEtk kck">
          {etiketler.map((t) => <button key={t.ad} type="button" onClick={() => { onSelectTag(t.ad); kapa(); }}><b>{t.ad}</b><i>{t.n}</i></button>)}
        </div>
      </section>
    </div>
  );

  return (
    <>
      {/* 1. Masaüstü Sağ Bar: Sayfayla Birlikte Kayar! (Ayrı kaydırma çubuğu YOK) */}
      <div className="w-full block">
        {icerik}
      </div>

      {/* 2. Mobil / Tablet Sağ Çekmece */}
      {isDrawerOpen && onCloseDrawer && typeof window !== 'undefined' && window.innerWidth < 1024 && (
        <FullscreenModal title="Yan bölüm" ariaLabel="Yan bölüm" maxWidth="max-w-xl" onClose={onCloseDrawer}>
          {icerik}
        </FullscreenModal>
      )}

      {/* 3. Topicroom Ortak İletişim Tam Ekran Sekmesi (#ContactForm2 — negron-v3.xml & saved ortak kullanım 1:1) */}
      {isSpotlightOpen &&
        createPortal(
          <section
            id="ContactForm2Spotlight"
            role="dialog"
            aria-modal="true"
            aria-label="Bize Ulaşın — Topicroom İletişim"
            className="cf-spotlight fixed inset-0 z-[999999] w-screen h-[100dvh] overflow-hidden bg-zemin p-0 border-0 flex flex-col justify-between animate-in fade-in duration-150"
          >
            <div className="flex-1 w-full min-h-0 flex flex-col overflow-hidden">
              <iframe
                id="bttContactWidgetIframeGithub"
                src={CONTACT_WIDGET_URL}
                onLoad={syncContactIframeTheme}
                className="w-full h-full flex-1 border-0 rounded-none bg-transparent block"
                title="Topicroom Sohbet & İletişim"
                allow="clipboard-write"
              />
            </div>

            {/* Başlık: üstte ad, sağda kapatma karesi */}
            <div className="cf-bottom-bar svPnB">
              <span>İletişim</span>
              <button type="button" onClick={closeSpotlight} className="svX" title="Kapat (Esc)" aria-label="Kapat (Esc)"><CloseIcon className="" /></button>
            </div>
          </section>,
          document.body
        )}
    </>
  );
};
