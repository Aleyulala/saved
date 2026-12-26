import React, { useState } from 'react';
import { AkisOge, SITELER, kapak, konuCizimi, useAkis } from '../utils/akis';
import { formatBlogDate } from '../utils/favicon';
import { Cizim, Serit } from './Kare';

const DIS = { target: '_blank', rel: 'noopener noreferrer' } as const;

const Kart: React.FC<{ x: AkisOge; cz: string }> = ({ x, cz }) => (
  <a className={`svK${x.dolu ? ' dolu' : ''}`} href={x.href} {...DIS} draggable={false}>
    <Cizim ad={x.cz || cz} />
    <span className="svA"><span>{x.alt}</span>{x.t ? <time>{formatBlogDate(x.t, new Date(x.t).getFullYear() !== new Date().getFullYear())}</time> : null}</span>
    <b>{x.ad}</b>
    {x.ozet && <p>{x.ozet}</p>}
  </a>
);

/** Yazı kartı (bloglardakiyle aynı): üstte bütün kapak, altında başlık, iki satır özet, en altta solda etiket kutusu ve sağda tarih.
    Kapağın üstüne hiçbir şey konmaz; resim gelmezse yerinde yazının konusunun çizimi durur. Etiketi olmayan yazıda yerinde blogun adı yazar. */
const YaziKarti: React.FC<{ x: AkisOge }> = ({ x }) => {
  const [yok, setYok] = useState(false);
  const src = kapak(x.r);
  return (
    <a className="svYz" href={x.href} {...DIS} draggable={false}>
      <span className="svYzR">
        {src && !yok
          ? <img src={src} alt="" width={640} height={360} loading="lazy" decoding="async" referrerPolicy="no-referrer" draggable={false} onError={() => setYok(true)} />
          : <Cizim ad={konuCizimi(x.et)} />}
      </span>
      <b>{x.ad}</b>
      {x.ozet && <p>{x.ozet}</p>}
      <span className="svYzA">{x.et ? <span className="svYzE">{x.et}</span> : <span>{x.alt}</span>}{x.t ? <time>{formatBlogDate(x.t, new Date(x.t).getFullYear() !== new Date().getFullYear())}</time> : null}</span>
    </a>
  );
};

/** "Konu dışı" rafının Saved'den gelen yarısı: okurun aynı adlı koleksiyonu */
export interface KonuDisi { ad: string; ek?: React.ReactNode; kart: React.ReactNode[]; yedek: boolean }

/** Ana sayfanın altı: iki blogun son yazıları, "Konu dışı" rafı, forum ve bütün siteler. */
export const Akis: React.FC<{ konu: KonuDisi }> = ({ konu }) => {
  const { yazi, disi, forum } = useAkis();
  /* koleksiyon boşken gösterilen yedek bağlantılar, blogdan yazı geldiyse gerekmez */
  const kart = konu.yedek && disi.length ? [] : konu.kart;
  return (
    <>
      <Serit id="akYazi" baslik="Yazılar" cz="gazete" adet={yazi.length}>{yazi.map((x) => <YaziKarti key={x.href} x={x} />)}</Serit>
      {/* key: blog yazıları sonradan başa eklenince raf ortadan değil baştan açılır */}
      <Serit key={disi.length ? 'dolu' : 'bos'} id="akKonu" baslik={konu.ad} cz="sohbet" adet={disi.length + kart.length} ek={kart.length ? konu.ek : undefined}>{[...disi.map((x) => <YaziKarti key={x.href} x={x} />), ...kart]}</Serit>
      <Serit id="akForum" baslik="Forum" cz="forum" adet={forum.length}>{forum.map((x) => <Kart key={x.href + x.ad} x={x} cz="forum" />)}</Serit>
      <section id="akSite" className="svBol" aria-label="Sitelerimiz">
        <div className="svB"><Cizim ad="kol" /><h2>Sitelerimiz</h2></div>
        <div className="svS">
          {SITELER.map((x) => x.burada
            ? <div key={x.ad} className="svK burada" aria-current="page"><Cizim ad={x.cz!} /><b>{x.ad}</b></div>
            : <a key={x.ad} className="svK" href={x.href} {...DIS} aria-label={`${x.ad} (yeni sekmede açılır)`}><Cizim ad={x.cz!} /><b>{x.ad}</b>{x.alt && <span className="svA">{x.alt}</span>}</a>)}
        </div>
      </section>
    </>
  );
};
