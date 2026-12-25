import React, { useState } from 'react';
import { getDomain, getFaviconUrl } from '../utils/favicon';

interface BrandLogoCardProps {
  url: string;
  title?: string;
  size?: 'card' | 'detail';
}

interface BrandDefinition {
  name: string;
  svg: React.ReactNode;
}

// Crisp, razor-sharp SVGs for popular services
const BRAND_MAP: Record<string, BrandDefinition> = {
  'matrix.to': {
    name: 'Matrix',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-[#0dbd8b] fill-current">
        <path d="M.632.55v22.9H2.28V24H0V0h2.28v.55zm7.043 7.26v1.157h.058c.222-.446.543-.807.965-1.082.42-.275.931-.413 1.533-.413.65 0 1.228.163 1.735.488.508.326.87.801 1.087 1.427.254-.457.62-.835 1.099-1.134.48-.3 1.04-.45 1.68-.45.69 0 1.306.166 1.848.498.542.333.948.81 1.218 1.433.27.623.406 1.401.406 2.334V20.4H16.8v-6.07c0-.662-.058-1.192-.174-1.59-.117-.398-.328-.7-.633-.906-.305-.205-.72-.308-1.246-.308-.49 0-.904.108-1.243.324-.34.216-.582.527-.726.932-.145.405-.217.954-.217 1.647V20.4H10.1v-6.07c0-.648-.057-1.173-.17-1.576-.114-.403-.322-.708-.624-.914-.303-.207-.714-.31-1.233-.31-.504 0-.93.109-1.278.326-.348.217-.597.53-.746.938-.15.409-.224.965-.224 1.668V20.4H3.36V7.81zm15.693 15.64V.55H21.72V0H24v24h-2.28v-.55z" />
      </svg>
    )
  },
  'matrix.org': {
    name: 'Matrix',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-[#0dbd8b] fill-current">
        <path d="M.632.55v22.9H2.28V24H0V0h2.28v.55zm7.043 7.26v1.157h.058c.222-.446.543-.807.965-1.082.42-.275.931-.413 1.533-.413.65 0 1.228.163 1.735.488.508.326.87.801 1.087 1.427.254-.457.62-.835 1.099-1.134.48-.3 1.04-.45 1.68-.45.69 0 1.306.166 1.848.498.542.333.948.81 1.218 1.433.27.623.406 1.401.406 2.334V20.4H16.8v-6.07c0-.662-.058-1.192-.174-1.59-.117-.398-.328-.7-.633-.906-.305-.205-.72-.308-1.246-.308-.49 0-.904.108-1.243.324-.34.216-.582.527-.726.932-.145.405-.217.954-.217 1.647V20.4H10.1v-6.07c0-.648-.057-1.173-.17-1.576-.114-.403-.322-.708-.624-.914-.303-.207-.714-.31-1.233-.31-.504 0-.93.109-1.278.326-.348.217-.597.53-.746.938-.15.409-.224.965-.224 1.668V20.4H3.36V7.81zm15.693 15.64V.55H21.72V0H24v24h-2.28v-.55z" />
      </svg>
    )
  },
  'element.io': {
    name: 'Element',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-[#0dbd8b] fill-current">
        <path d="M.632.55v22.9H2.28V24H0V0h2.28v.55zm7.043 7.26v1.157h.058c.222-.446.543-.807.965-1.082.42-.275.931-.413 1.533-.413.65 0 1.228.163 1.735.488.508.326.87.801 1.087 1.427.254-.457.62-.835 1.099-1.134.48-.3 1.04-.45 1.68-.45.69 0 1.306.166 1.848.498.542.333.948.81 1.218 1.433.27.623.406 1.401.406 2.334V20.4H16.8v-6.07c0-.662-.058-1.192-.174-1.59-.117-.398-.328-.7-.633-.906-.305-.205-.72-.308-1.246-.308-.49 0-.904.108-1.243.324-.34.216-.582.527-.726.932-.145.405-.217.954-.217 1.647V20.4H10.1v-6.07c0-.648-.057-1.173-.17-1.576-.114-.403-.322-.708-.624-.914-.303-.207-.714-.31-1.233-.31-.504 0-.93.109-1.278.326-.348.217-.597.53-.746.938-.15.409-.224.965-.224 1.668V20.4H3.36V7.81zm15.693 15.64V.55H21.72V0H24v24h-2.28v-.55z" />
      </svg>
    )
  },
  'github.com': {
    name: 'GitHub',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-yazi fill-current">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    )
  },
  'telegram.org': {
    name: 'Telegram',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-[#229ed9] fill-current">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.19-.08-.05-.19-.02-.27 0-.12.03-1.99 1.27-5.62 3.72-.53.36-1.01.54-1.44.53-.47-.01-1.38-.27-2.06-.49-.83-.27-1.49-.42-1.43-.88.03-.24.37-.49 1.02-.75 3.98-1.73 6.64-2.88 7.97-3.44 3.8-1.58 4.59-1.86 5.1-1.87.11 0 .37.03.54.17.14.12.18.28.2.45-.02.07-.02.13-.03.22z" />
      </svg>
    )
  },
  'web.telegram.org': {
    name: 'Telegram',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-[#229ed9] fill-current">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.19-.08-.05-.19-.02-.27 0-.12.03-1.99 1.27-5.62 3.72-.53.36-1.01.54-1.44.53-.47-.01-1.38-.27-2.06-.49-.83-.27-1.49-.42-1.43-.88.03-.24.37-.49 1.02-.75 3.98-1.73 6.64-2.88 7.97-3.44 3.8-1.58 4.59-1.86 5.1-1.87.11 0 .37.03.54.17.14.12.18.28.2.45-.02.07-.02.13-.03.22z" />
      </svg>
    )
  },
  'reddit.com': {
    name: 'Reddit',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-[#ff4500] fill-current">
        <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.56 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.702zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.197-2.512-.73a.326.326 0 0 0-.232-.095z" />
      </svg>
    )
  },
  'eksisozluk.com': {
    name: 'Ekşi Sözlük',
    svg: (
      <div className="w-full h-full rounded-full bg-[#82bc41] flex items-center justify-center text-yazi font-serif font-black text-2xl select-none">
        e
      </div>
    )
  },
  'donanimhaber.com': {
    name: 'DonanımHaber',
    svg: (
      <div className="w-full h-full rounded-[4px] bg-gradient-to-tr from-[#0047ba] to-[#0072ff] flex items-center justify-center text-yazi font-sans font-black text-xs tracking-tighter">
        DH
      </div>
    )
  },
  'technopat.net': {
    name: 'Technopat',
    svg: (
      <div className="w-full h-full rounded-[4px] bg-gradient-to-tr from-[#0088cc] to-[#00bfff] flex items-center justify-center text-yazi font-sans font-black text-sm">
        TP
      </div>
    )
  },
  'mail.google.com': {
    name: 'Gmail',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <path fill="#4285F4" d="M1.5 5.5v13a2 2 0 0 0 2 2h3v-9.5L1.5 7.5z" />
        <path fill="#34A853" d="M22.5 5.5v13a2 2 0 0 1-2 2h-3v-9.5l5-3.5z" />
        <path fill="#EA4335" d="M6.5 11V4l5.5 4.5L17.5 4v7z" />
        <path fill="#FBBC04" d="M1.5 5.5l5 3.5V4l-3-2a2 2 0 0 0-2 2v1.5zM22.5 5.5l-5 3.5V4l3-2a2 2 0 0 1 2 2v1.5z" />
      </svg>
    )
  },
  'calendar.google.com': {
    name: 'Google Calendar',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <path fill="currentColor" d="M3 2h18a1 1 0 0 1 1 1v5H2V3a1 1 0 0 1 1-1z" />
        <path fill="currentColor" opacity=".28" d="M2 8h20v13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" />
        <text x="12" y="19" textAnchor="middle" fontSize="10" fontWeight="800" fill="currentColor">31</text>
      </svg>
    )
  },
  'turkiye.gov.tr': {
    name: 'e-Devlet',
    svg: (
      <div className="w-full h-full rounded-full bg-[#e30a17] flex items-center justify-center text-yazi text-base font-bold">
        ☪
      </div>
    )
  },
  'nextcloud.com': {
    name: 'Nextcloud',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-[#0082c9] fill-current">
        <path d="M12 4.5A7.5 7.5 0 0 0 4.5 12 7.5 7.5 0 0 0 12 19.5 7.5 7.5 0 0 0 19.5 12 7.5 7.5 0 0 0 12 4.5zm0 2A5.5 5.5 0 0 1 17.5 12 5.5 5.5 0 0 1 12 17.5 5.5 5.5 0 0 1 6.5 12 5.5 5.5 0 0 1 12 6.5zM3 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm18 0a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
      </svg>
    )
  },
  'feedly.com': {
    name: 'Feedly',
    svg: (
      <div className="w-full h-full rounded-[4px] bg-[#2bb24c] flex items-center justify-center text-yazi font-sans font-black text-base">
        f
      </div>
    )
  },
  'rss.app': {
    name: 'RSS',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-[#ff6600] fill-current">
        <path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19 7.38 20 6.18 20C5 20 4 19 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1z" />
      </svg>
    )
  },
  'x.com': {
    name: 'X',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-yazi fill-current">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    )
  },
  'twitter.com': {
    name: 'Twitter',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-yazi fill-current">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    )
  },
  'youtube.com': {
    name: 'YouTube',
    svg: (
      <svg viewBox="0 0 24 24" className="w-full h-full text-[#ff0000] fill-current">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    )
  }
};

/* Alan adından 1-2 harf */
function harfler(domain: string): string {
  const clean = domain.replace(/^www\./, '').split('.')[0] || domain;
  return clean.slice(0, 2).toLocaleUpperCase('en');
}

/** Sitenin kendi simgesi. Rengi, içinde durduğu karenin tonuna çevrilir (.svL); simge yoksa iki harf yazar. */
export const SiteLogo: React.FC<{ url: string; className?: string }> = ({ url, className = '' }) => {
  const [yok, setYok] = useState(false);
  const domain = getDomain(url).toLowerCase();
  const brand = Object.entries(BRAND_MAP).find(([k]) => domain === k || domain.endsWith('.' + k))?.[1];
  return (
    <span className={`svL ${className}`} aria-hidden="true">
      {brand ? brand.svg : yok
        ? <b>{harfler(domain)}</b>
        : <img src={getFaviconUrl(url)} alt="" loading="lazy" draggable={false} onError={() => setYok(true)} />}
    </span>
  );
};

/** Resmi olmayan bağlantının kapağı: düz zemin, ortada sitenin simgesi, altında alan adı. */
export const BrandLogoCard: React.FC<BrandLogoCardProps> = ({ url, title, size = 'card' }) => (
  <div className={`svKap${size === 'detail' ? ' iri' : ''}`}>
    <SiteLogo url={url} />
    <span className="svKapA">{getDomain(url).toLowerCase()}</span>
    {size === 'detail' && title && <span className="svKapT">{title}</span>}
  </div>
);
