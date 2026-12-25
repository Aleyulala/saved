import React from 'react';
import { BloggerBIcon } from './BloggerIcons';
import { Cizim } from './Kare';
import { FEED_SAYFA, TARTISMA } from '../utils/akis';

interface BloggerFooterProps {
  onOpenPrivacy: () => void;
}

const DIS = { target: '_blank', rel: 'noopener noreferrer' } as const;
const SUTUN: { ad: string; oge: [string, string][] }[] = [
  { ad: 'Forum', oge: [['Hakkında', ''], ['İstekler', TARTISMA + '/?pli=1'], ['Topluluk', 'https://matrix.to/#/#negronn-show:matrix.org']] },
  { ad: 'Servis', oge: [['Öneriler', 'https://negronshow.blogspot.com/p/muhabbet.html'], ['İçerikler', 'https://negronshow.blogspot.com/search'], ['Döküman', 'https://classroom.google.com/c/ODg5NDgxOTk3NTUx?cjc=3jmlj4w2']] },
  { ad: 'Ödeme', oge: [['Bağışlar', 'https://negronshow.blogspot.com/p/odeme.html'], ['LinkedIn', 'https://www.linkedin.com/in/ali-yildiz-5531a5285/'], ['Cüzdan', 'https://minepi.com/?u=Aleyyulala']] }
];

/** Sayfanın en altı: Feed ve Görünümü düzenle kareleri, marka kutusu ve üç sütun bağlantı. */
export const BloggerFooter: React.FC<BloggerFooterProps> = ({ onOpenPrivacy }) => (
  <footer className="mainF svDip">
    <div className="svDipK">
      <a className="svKr" href={FEED_SAYFA} {...DIS}><Cizim ad="gazete" /><b>Feed</b><small>Bütün yazılar tek yerde</small></a>
      <button type="button" className="svKr" onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new Event('saved:gorunum')); }}><Cizim ad="ayar" /><b>Görünümü düzenle</b><small>Renk, aydınlık, karanlık</small></button>
    </div>
    <div className="svDipA">
      <div className="svDipM">
        <img src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjuF5-IgFBevlNcBbXMSdl7Egn34HcWcPccvcujWL1XU0r_22ZPQIFUySo7l_YmmIwpzmkppKZUPJVAl0ipZ-HHB4LyzCQgq39Ii7PPcvvcTbBWkPa2Z2_fYvD57BQrq9yNckevGtzc79XFgbfi9QZQ9wKVIJfVA1R3cmj98A4Ce9jxeDU4R4lvggThYP4/s150/minimize%20nsw.png" alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        <b>NEGRONN</b>
        <a className="svDipT" href="https://www.blogger.com/followers/follow/1915278968279215939?hl=tr" target="_blank" rel="nofollow noreferrer noopener" title="Blogger'da takip et"><BloggerBIcon className="" />SHOW</a>
        <p><a href="https://www.youtube.com/@ngronn/post" {...DIS}>Youtube</a> / <a href="https://www.wa.me/+905446412904" {...DIS}>Whatsapp</a> / <a href="https://asgardia.space/en/social/users/1166609" {...DIS}>Haritalar</a></p>
      </div>
      {SUTUN.map((s) => (
        <nav key={s.ad} aria-label={s.ad}>
          <h2>{s.ad}</h2>
          {s.oge.map(([ad, u]) => u ? <a key={ad} href={u} {...DIS}>{ad}</a> : <button key={ad} type="button" onClick={onOpenPrivacy}>{ad}</button>)}
        </nav>
      ))}
    </div>
  </footer>
);
