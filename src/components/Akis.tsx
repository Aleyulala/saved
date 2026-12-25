import React from 'react';
import { AkisOge, SITELER, useAkis } from '../utils/akis';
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

/** Ana sayfanın altı: iki blogun son yazıları, forum ve bütün siteler. */
export const Akis: React.FC<{ arada?: React.ReactNode }> = ({ arada }) => {
  const { yazi, forum } = useAkis();
  return (
    <>
      <Serit id="akYazi" baslik="Yazılar" adet={yazi.length}>{yazi.map((x) => <Kart key={x.href} x={x} cz="gazete" />)}</Serit>
      <Serit id="akForum" baslik="Forum" adet={forum.length}>{forum.map((x) => <Kart key={x.href + x.ad} x={x} cz="forum" />)}</Serit>
      {arada}
      <section id="akSite" className="svBol" aria-label="Sitelerimiz">
        <div className="svB"><h2>Sitelerimiz</h2></div>
        <div className="svS">
          {SITELER.map((x) => x.burada
            ? <div key={x.ad} className="svK burada" aria-current="page"><Cizim ad={x.cz!} /><b>{x.ad}</b></div>
            : <a key={x.ad} className="svK" href={x.href} {...DIS} aria-label={`${x.ad} (yeni sekmede açılır)`}><Cizim ad={x.cz!} /><b>{x.ad}</b>{x.alt && <span className="svA">{x.alt}</span>}</a>)}
        </div>
      </section>
    </>
  );
};
