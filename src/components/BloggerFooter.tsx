import React, { useState } from 'react';
import { BloggerBIcon } from './BloggerIcons';
import { Cizim } from './Kare';
import { FEED_SAYFA, TARTISMA } from '../utils/akis';

interface BloggerFooterProps {
  onOpenPrivacy: () => void;
}

const DIS = { target: '_blank', rel: 'noopener noreferrer' } as const;
const RESIM = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjuF5-IgFBevlNcBbXMSdl7Egn34HcWcPccvcujWL1XU0r_22ZPQIFUySo7l_YmmIwpzmkppKZUPJVAl0ipZ-HHB4LyzCQgq39Ii7PPcvvcTbBWkPa2Z2_fYvD57BQrq9yNckevGtzc79XFgbfi9QZQ9wKVIJfVA1R3cmj98A4Ce9jxeDU4R4lvggThYP4/s150/minimize%20nsw.png';
const HESAP: [string, string, string][] = [
  ['Youtube', 'oynat', 'https://www.youtube.com/@ngronn/post'],
  ['Whatsapp', 'sohbet', 'https://www.wa.me/+905446412904'],
  ['Haritalar', 'harita', 'https://asgardia.space/en/social/users/1166609']
];
const SUTUN: { ad: string; oge: [string, string][] }[] = [
  { ad: 'Forum', oge: [['Hakkında', ''], ['İstekler', TARTISMA + '/?pli=1'], ['Topluluk', 'https://matrix.to/#/#negronn-show:matrix.org']] },
  { ad: 'Servis', oge: [['Öneriler', 'https://negronshow.blogspot.com/p/muhabbet.html'], ['İçerikler', 'https://negronshow.blogspot.com/search'], ['Döküman', 'https://classroom.google.com/c/ODg5NDgxOTk3NTUx?cjc=3jmlj4w2']] },
  { ad: 'Ödeme', oge: [['Bağışlar', 'https://negronshow.blogspot.com/p/odeme.html'], ['LinkedIn', 'https://www.linkedin.com/in/ali-yildiz-5531a5285/'], ['Cüzdan', 'https://minepi.com/?u=Aleyyulala']] }
];

/** Kişi resmi: gelmezse yerinde çizim durur, boş halka kalmaz. */
const Resim: React.FC = () => {
  const [yok, setYok] = useState(false);
  return <span className="svDipR">{yok ? <Cizim ad="kristal" /> : <img src={RESIM} alt="" width={104} height={104} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setYok(true)} />}</span>;
};

/** Sayfanın en altı: Feed ve Görünümü düzenle kareleri, profil kartı (sayfadaki tek resim ve ad) ve üç liste. */
export const BloggerFooter: React.FC<BloggerFooterProps> = ({ onOpenPrivacy }) => (
  <footer className="mainF svDip">
    <div className="svDipK">
      <a className="svKr" href={FEED_SAYFA} {...DIS}><Cizim ad="gazete" /><b>Feed</b><small>Bütün yazılar tek yerde</small></a>
      <button type="button" className="svKr" onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new Event('saved:gorunum')); }}><Cizim ad="ayar" /><b>Görünümü düzenle</b><small>Renk, aydınlık, karanlık</small></button>
    </div>
    <section className="svDipP" aria-label="NEGRONN">
      <Resim />
      <div>
        <b>NEGRONN</b>
        <a className="svDipT" href="https://www.blogger.com/followers/follow/1915278968279215939?hl=tr" target="_blank" rel="nofollow noreferrer noopener" title="Blogger'da takip et"><BloggerBIcon className="" />Takip et</a>
      </div>
      <nav className="svDipB" aria-label="Hesaplar">
        {HESAP.map(([ad, cz, u]) => <a key={ad} href={u} {...DIS}><Cizim ad={cz} />{ad}</a>)}
      </nav>
    </section>
    <div className="svDipA">
      {SUTUN.map((s) => (
        <nav key={s.ad} aria-label={s.ad}>
          <h2>{s.ad}</h2>
          {s.oge.map(([ad, u]) => u ? <a key={ad} href={u} {...DIS}>{ad}</a> : <button key={ad} type="button" onClick={onOpenPrivacy}>{ad}</button>)}
        </nav>
      ))}
    </div>
  </footer>
);
