import React, { useEffect, useRef, useState } from 'react';
import {
  HomeIcon, Hierarchy4Icon, FolderFavoriteIcon, Folder2Icon, TagBloggerIcon, PlusNavIcon, Link21Icon, CloseIcon,
  Edit3Icon, Profile2UserIcon, SmsEditIcon, ArrowSwapHorizontalIcon, SearchNormalIcon, SpeedometerIcon,
  InstagramIcon, TelegramIcon, MailIcon, VkIcon, MatrixIcon, WhatsappIcon, TiktokIcon, LabsIcon, ChatBloggerIcon, DocumentIcon, FolderCodeIcon, Verify1Icon
} from './BloggerIcons';
import { Settings, Trash2, HardDriveDownload } from 'lucide-react';
import { openContact } from '../utils/contact';
import { APPS_SCRIPT_URL } from '../config';
import { useKatman } from '../utils/katman';
import { Ok } from './Kare';
import { FEED_SAYFA, TARTISMA } from '../utils/akis';

interface BloggerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: string;
  onSelectTab: (tab: any) => void;
  onOpenNewLink: () => void;
  onOpenImportExport: () => void;
  onOpenSettings: () => void;
}

type Oge = { ad: string; I: React.ComponentType<{ className?: string }>; u?: string; f?: () => void; on?: boolean };
const DIS = { target: '_blank', rel: 'nofollow noreferrer noopener' } as const;

export const SOSYAL: Oge[] = [
  { ad: 'Instagram', I: InstagramIcon, u: 'https://www.instagram.com/aleyul.ala/' },
  { ad: 'Telegram', I: TelegramIcon, u: 'https://t.me/aleyyulala' },
  { ad: 'TikTok', I: TiktokIcon, u: 'https://www.tiktok.com/@Aleyyu.Ala' },
  { ad: 'Matrix', I: MatrixIcon, u: 'https://matrix.to/#/#negronn-show:matrix.org' },
  { ad: 'VKontakte', I: VkIcon, u: 'https://vk.com/negronn' },
  { ad: 'WhatsApp', I: WhatsappIcon, u: 'tel:05446412904' }
];
export const UYGULAMA: Oge[] = [
  { ad: 'Class', I: Edit3Icon, u: 'https://aleyulala.github.io/class/' },
  { ad: 'Feed', I: DocumentIcon, u: FEED_SAYFA },
  { ad: 'Formlar', I: Profile2UserIcon, u: 'https://docs.google.com/forms/u/0/' }
];
export const TOPLULUK: Oge[] = [
  { ad: 'Chat', I: SmsEditIcon, u: APPS_SCRIPT_URL },
  { ad: 'Tartışmalar', I: ChatBloggerIcon, u: TARTISMA + '/?pli=1' },
  { ad: 'Labs', I: LabsIcon, u: 'https://labs.google.com/' }
];
export const ARAC: Oge[] = [
  { ad: 'SEO', I: SearchNormalIcon, u: 'https://search.google.com/test/rich-results' },
  { ad: 'Hız', I: SpeedometerIcon, u: 'https://pagespeed.web.dev/analysis' },
  { ad: 'Ayna', I: ArrowSwapHorizontalIcon, f: () => { const h = document.documentElement; h.setAttribute('dir', h.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl'); } }
];
export const BOLUM_SIMGE = { uygulama: Hierarchy4Icon, topluluk: Profile2UserIcon, arac: FolderCodeIcon };

/** Menünün altında kendi kendine dönen satır (bloglardaki gibi): simge, ad, sağda "sonraki". Yana kaydırınca da döner;
    üzerine gelince, odaktayken ve hareketi azaltta durur. Görünmeyen ögeler odak almaz. */
const Donen: React.FC<{ ad: string; L: Oge[]; sure: number; kapat: () => void }> = ({ ad, L, sure, kapat }) => {
  const [i, setI] = useState(0);
  const [dur, setDur] = useState(false);
  const x0 = useRef<number | null>(null), cekildi = useRef(false);
  const git = (d: number) => setI((n) => (n + d + L.length) % L.length);
  useEffect(() => {
    if (dur || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const z = window.setInterval(() => { if (!document.hidden) git(1); }, sure);
    return () => window.clearInterval(z);
  }, [dur, sure, i]);
  return (
    <div className="svDn" role="group" aria-label={ad} onMouseEnter={() => setDur(true)} onMouseLeave={() => setDur(false)} onFocusCapture={() => setDur(true)} onBlurCapture={() => setDur(false)}
      onPointerDown={(e) => { x0.current = e.clientX; cekildi.current = false; }}
      onPointerUp={(e) => { const d = x0.current === null ? 0 : e.clientX - x0.current; x0.current = null; if (Math.abs(d) > 40) { cekildi.current = true; git(d < 0 ? 1 : -1); } }}
      onPointerCancel={() => { x0.current = null; }}
      onClickCapture={(e) => { if (cekildi.current) { cekildi.current = false; e.preventDefault(); e.stopPropagation(); } }}>
      {L.map((o, n) => {
        const p = { className: n === i ? 'on' : '', tabIndex: n === i ? 0 : -1, 'aria-hidden': n !== i, title: o.ad, draggable: false, children: <><o.I className="" /><span>{o.ad}</span></> };
        return o.u ? <a key={o.ad} href={o.u} {...(/^https?:/.test(o.u) ? DIS : {})} {...p} /> : <button key={o.ad} type="button" onClick={() => { kapat(); o.f?.(); }} {...p} />;
      })}
      <button type="button" className="svDnS" title="Sonraki" aria-label={`${ad}: sonraki`} onClick={() => git(1)}><Ok yon={1} /></button>
    </div>
  );
};

/** Soldan açılan menü: başlık, kapatma karesi, hep açık bölümler, altta sayfalar ve hesaplar. */
export const BloggerDrawer: React.FC<BloggerDrawerProps> = ({ isOpen, onClose, currentTab, onSelectTab, onOpenNewLink, onOpenImportExport, onOpenSettings }) => {
  const kutu = useRef<HTMLElement>(null);
  useKatman(isOpen, () => kutu.current, onClose, '.svMnX');

  if (!isOpen) return null;
  const git = (tab: string) => () => onSelectTab(tab);
  const benim: Oge[] = [
    { ad: 'Yeni', I: PlusNavIcon, f: onOpenNewLink },
    { ad: 'Tümü', I: Link21Icon, f: git('links'), on: currentTab === 'links' },
    { ad: 'Sabit', I: FolderFavoriteIcon, f: git('pinned'), on: currentTab === 'pinned' },
    { ad: 'Koleksiyon', I: Folder2Icon, f: git('collections_list'), on: currentTab === 'collections_list' || currentTab === 'collection' },
    { ad: 'Etiket', I: TagBloggerIcon, f: git('tags_list'), on: currentTab === 'tags_list' || currentTab === 'tag' },
    { ad: 'Çöp', I: Trash2, f: git('trash'), on: currentTab === 'trash' }
  ];
  const ayar: Oge[] = [
    { ad: 'Ayarlar', I: Settings, f: onOpenSettings },
    { ad: 'Yedek', I: HardDriveDownload, f: onOpenImportExport }
  ];
  const Kr = ({ o }: { o: Oge }) => o.u
    ? <a href={o.u} {...DIS} title={o.ad} onClick={onClose}><o.I className="" /><span>{o.ad}</span></a>
    : <button type="button" title={o.ad} aria-current={o.on ? 'page' : undefined} onClick={() => { onClose(); o.f?.(); }}><o.I className="" /><span>{o.ad}</span></button>;
  const Bolum = ({ ad, L }: { ad: string; L: Oge[] }) => (
    <section aria-label={ad}><h3>{ad}</h3><div className="svMnK">{L.map((o) => <Kr key={o.ad} o={o} />)}</div></section>
  );
  return (
    <div className="svMn">
      <div className="svMnP" onClick={onClose} aria-hidden="true" />
      <aside ref={kutu} className="blogger-drawer svMnG" role="dialog" aria-modal="true" aria-label="Menü">
        <div className="svMnH"><b>NESCİONE</b><button type="button" className="svMnX" onClick={onClose} aria-label="Menüyü kapat" title="Kapat"><CloseIcon className="" /></button></div>
        <div className="svMnO">
          {currentTab !== 'dashboard' && <button type="button" className="svMnE" onClick={() => { onClose(); onSelectTab('dashboard'); }}><HomeIcon className="" /><span>Ana Sayfa</span></button>}
          <Bolum ad="Bağlantılarım" L={benim} />
          <Bolum ad="Uygulamalar" L={UYGULAMA} />
          <Bolum ad="Topluluk" L={TOPLULUK} />
          <Bolum ad="Araçlar" L={[...ARAC, ...ayar]} />
        </div>
        <div className="svMnF">
          <Donen ad="Sayfalar" sure={5000} kapat={onClose} L={[
            { ad: '#İletişim', I: SmsEditIcon, f: () => openContact() },
            { ad: 'Gizlilik', I: Verify1Icon, f: () => onSelectTab('privacy') },
            { ad: 'E-posta', I: MailIcon, u: 'mailto:mrstar14155@gmail.com' }
          ]} />
          <Donen ad="Sosyal hesaplar" sure={4000} kapat={onClose} L={SOSYAL} />
        </div>
      </aside>
    </div>
  );
};
