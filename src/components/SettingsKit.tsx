import React from 'react';

/**
 * Ayar düzeni — Class › Ayarlar ile birebir (UI eşliği).
 * Sol vurgu çizgili bölümler (StCard), üstte başlık + bölüm düğmeleri (StTop),
 * bilgi kutusu (StMeter), başlıklı listeler (StGroup) ve simge karolu satırlar (StItem).
 * Ayarlar, Veri ve yedek, Koleksiyonlar, Etiketler ve Düzenle pencereleri bunu kullanır.
 * Stiller: index.css › "Ayar düzeni".
 */

/* Class'taki simge yolları (docs/settings.js › ICO) + Saved'e özgü birkaç ek; hepsi 24×24, 1.5 çizgi */
export const P = {
  data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
  folderPlus: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M12 10.5v6M9 13.5h6"/>',
  folderIn: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M12 10.5v6M9.5 14l2.5 2.5 2.5-2.5"/>',
  folderOut: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M12 16.5v-6M9.5 13l2.5-2.5 2.5 2.5"/>',
  folderX: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="m10 11.5 4 4M14 11.5l-4 4"/>',
  disk: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 14h18M7 17h.01M11 17h.01"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2"/>',
  trash: '<path d="M4 7h16M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2M6 7l1 12.2A2 2 0 0 0 9 21h6a2 2 0 0 0 2-1.8L18 7M10 11v6M14 11v6"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  /* Saved ekleri */
  file: '<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  rss: '<path d="M5 5a14 14 0 0 1 14 14M5 11a8 8 0 0 1 8 8"/><circle cx="6" cy="18" r="1.2"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-4.5-4.5L8 20"/>',
  hash: '<path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18"/>',
  tag: '<path d="M3 12.6V5a2 2 0 0 1 2-2h7.6a2 2 0 0 1 1.4.6l7.4 7.4a2 2 0 0 1 0 2.8l-7.6 7.6a2 2 0 0 1-2.8 0L3.6 14A2 2 0 0 1 3 12.6z"/><circle cx="8" cy="8" r="1.3"/>',
  note: '<path d="M5 4h14a1 1 0 0 1 1 1v10l-5 5H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M15 20v-5h5M8 9h8M8 13h5"/>',
  pin: '<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v6"/>',
  spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l2 2M15 8l2 2"/>',
  bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
} as const;
export type IconName = keyof typeof P;

/** Çizgi simge (yollar sabit metindir; kullanıcı girdisi değildir) */
export const Ico: React.FC<{ name: IconName; size?: number }> = ({ name, size = 18 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: P[name] }}
  />
);

/** Bölüme kaydır (pencerenin kendi kaydırma alanında) */
export const scrollToSection = (id: string) => {
  document.getElementById('st-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/** Üst kısım: başlık, kısa açıklama ve bölümlere atlayan düğmeler */
export const StTop: React.FC<{ title: string; text?: string; nav?: [string, string][] }> = ({ title, text, nav }) => (
  <div className="stTop">
    <h2>{title}</h2>
    {text && <p>{text}</p>}
    {nav && nav.length > 0 && (
      <nav className="stNav" aria-label={title + ' bölümleri'}>
        {nav.map(([id, label]) => (
          <button key={id} type="button" onClick={() => scrollToSection(id)}>
            {label}
          </button>
        ))}
      </nav>
    )}
  </div>
);

/** Sol vurgu çizgili bölüm */
export const StCard: React.FC<{ id: string; icon: IconName; title: React.ReactNode; children?: React.ReactNode }> = ({ id, icon, title, children }) => (
  <section className="stCard" id={'st-' + id}>
    <h3 className="stH">
      <span><Ico name={icon} /></span>
      {title}
    </h3>
    {children}
  </section>
);

/** Bilgi kutusu: simge karosu, kalın başlık, küçük açıklama, sağda değer; altta çubuk ve çipler */
export const StMeter: React.FC<{
  icon: IconName;
  title: React.ReactNode;
  sub?: React.ReactNode;
  value?: React.ReactNode;
  bar?: number | null;
  chips?: React.ReactNode;
}> = ({ icon, title, sub, value, bar, chips }) => (
  <div className="stMeter">
    <div className="stMeterH">
      <span className="tIc"><Ico name={icon} /></span>
      <span className="t">
        <b>{title}</b>
        {sub != null && <small>{sub}</small>}
      </span>
      {value != null && <b className="stPct">{value}</b>}
    </div>
    {bar != null && (
      <div className="stBar" role="presentation">
        <i style={{ width: Math.max(1.5, Math.min(100, bar)) + '%' }} />
      </div>
    )}
    {chips && <div className="stChips">{chips}</div>}
  </div>
);

export const StChip: React.FC<{ on?: boolean; children: React.ReactNode }> = ({ on, children }) => (
  <span className={'stChip' + (on ? ' on' : '')}>{children}</span>
);

/** Küçük başlıklı liste */
export const StGroup: React.FC<{ label?: string; children?: React.ReactNode }> = ({ label, children }) => (
  <div className="stGroup">
    {label && <small className="stGl">{label}</small>}
    <div className="stList">{children}</div>
  </div>
);

type ItemProps = {
  icon: IconName;
  title: React.ReactNode;
  sub?: React.ReactNode;
  danger?: boolean;
  /** Simge karosunun rengi (ör. koleksiyon rengi) */
  tint?: string;
  /** Sağdaki ok yerine gösterilecek öğe */
  end?: React.ReactNode;
  disabled?: boolean;
  hint?: string;
} & (
  | { onClick: () => void; href?: undefined; file?: undefined }
  | { href: string; onClick?: undefined; file?: undefined }
  | { file: { accept: string; onPick: (f: File) => void }; onClick?: undefined; href?: undefined }
);

/** Simge karolu satır: düğme, yeni sekmede bağlantı ya da dosya seçici */
export const StItem: React.FC<ItemProps> = (props) => {
  const { icon, title, sub, danger, tint, end, disabled } = props;
  const cls = 'stItem' + (danger ? ' danger' : '');
  const inner = (
    <>
      <span className="tIc" style={tint ? { color: tint, background: `color-mix(in srgb, ${tint} 16%, transparent)` } : undefined}>
        <Ico name={icon} />
      </span>
      <span className="t">
        <b>{title}</b>
        {sub != null && <small>{sub}</small>}
      </span>
      {end ?? <span className="stChev"><Ico name="chev" size={16} /></span>}
    </>
  );
  if (props.href) {
    return (
      <a className={cls} href={props.href} target="_blank" rel="noopener noreferrer" title={props.hint}>
        {inner}
      </a>
    );
  }
  if (props.file) {
    const { accept, onPick } = props.file;
    return (
      <label className={cls + (disabled ? ' off' : '')} title={props.hint}>
        {inner}
        <input
          type="file"
          accept={accept}
          hidden
          disabled={disabled}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) onPick(f);
          }}
        />
      </label>
    );
  }
  return (
    <button type="button" className={cls} onClick={props.onClick} disabled={disabled} title={props.hint}>
      {inner}
    </button>
  );
};

/** Satırın sağında küçük işlem düğmesi (düzenle / sil) */
export const StAct: React.FC<{ icon: IconName; label: string; onClick: () => void; danger?: boolean }> = ({ icon, label, onClick, danger }) => (
  <button
    type="button"
    className={'stAct' + (danger ? ' danger' : '')}
    title={label}
    aria-label={label}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
  >
    <Ico name={icon} size={16} />
  </button>
);

/** Etiket + denetim satırı (Class › row); col=true ise denetim alta geçer */
export const StRow: React.FC<{ label: React.ReactNode; sub?: React.ReactNode; col?: boolean; htmlFor?: string; children?: React.ReactNode }> = ({ label, sub, col, htmlFor, children }) => (
  <div className={'stRow' + (col ? ' stCol' : '')}>
    <span className="stL">
      {htmlFor ? <label htmlFor={htmlFor}><b>{label}</b></label> : <b>{label}</b>}
      {sub != null && <small>{sub}</small>}
    </span>
    {children}
  </div>
);

/** Aç / kapa anahtarı (Class › sw) */
export const StSwitch: React.FC<{ label: React.ReactNode; sub?: React.ReactNode; checked: boolean; onChange: (v: boolean) => void }> = ({ label, sub, checked, onChange }) => (
  <label className="stRow stSw">
    <span className="stL">
      <b>{label}</b>
      {sub != null && <small>{sub}</small>}
    </span>
    <span className="stTg">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i />
    </span>
  </label>
);

/** Durum iletisi (başarılı / hata) */
export const StMsg: React.FC<{ msg: { type: 'ok' | 'er'; text: string } | null }> = ({ msg }) =>
  msg ? (
    <div className={'stMsg ' + msg.type} role="status">
      <Ico name={msg.type === 'ok' ? 'check' : 'info'} size={16} />
      <span>{msg.text}</span>
    </div>
  ) : null;

/** Ayar gövdesi (pencere içeriği) */
export const StBody: React.FC<{ children: React.ReactNode; as?: 'div' | 'form'; onSubmit?: (e: React.FormEvent) => void }> = ({ children, as = 'div', onSubmit }) =>
  as === 'form' ? (
    <form className="stBody" onSubmit={onSubmit}>
      {children}
    </form>
  ) : (
    <div className="stBody">{children}</div>
  );

/** Türkçe yüzde ve boyut biçimleri (Class ile aynı) */
export const fmtPct = (r: number) => (r && r < 0.001 ? '<%0,1' : '%' + (r * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 }));
export const fmtMb = (b: number) =>
  b >= 1e9 ? (b / 1e9).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' GB'
  : b >= 1e6 ? (b / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' MB'
  : Math.max(0, Math.round(b / 1e3)) + ' KB';
