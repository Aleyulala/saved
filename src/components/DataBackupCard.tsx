import React, { useCallback, useEffect, useState } from 'react';
import { StCard, StMeter, StChip, StGroup, StItem, StSwitch, StMsg, fmtMb, fmtPct } from './SettingsKit';
import {
  downloadJsonBackup,
  restoreJsonBackup,
  downloadHtmlBookmarks,
  importHtmlBookmarks,
  storageStatus,
  requestPersistentStorage,
  recordCounts
} from '../utils/backup';

/**
 * Veri ve yedek — Class › Ayarlar › "Veri ve yedek" bölümünün Saved karşılığı:
 * üstte kullanım kutusu (çubuk + çipler), altında Yedek / Yer imleri / Depolama / Tehlikeli satırları.
 * Ayarlar penceresinde ve #İçe/Dışa Aktar penceresinde aynı bölüm kullanılır.
 */
export const DataBackupCard: React.FC<{
  onDataChanged: () => void;
  /** Verilirse "Tehlikeli › Veritabanını sıfırla" satırı görünür */
  onReset?: () => Promise<void>;
}> = ({ onDataChanged, onReset }) => {
  const [st, setSt] = useState<{ used: number; quota: number; persisted: boolean | null } | null>(null);
  const [counts, setCounts] = useState<{ links: number; collections: number; tags: number } | null>(null);
  const [overwrite, setOverwrite] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'er'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const refresh = useCallback(async () => {
    const [s, c] = await Promise.all([storageStatus(), recordCounts().catch(() => null)]);
    setSt(s);
    setCounts(c);
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  const run = async (fn: () => Promise<string>) => {
    if (busy) return;
    setBusy(true);
    try {
      setMsg({ type: 'ok', text: await fn() });
      onDataChanged();
      await refresh();
    } catch (e: any) {
      setMsg({ type: 'er', text: e?.message || String(e) });
    } finally {
      setBusy(false);
    }
  };

  const r = st && st.quota ? st.used / st.quota : 0;

  return (
    <StCard id="data" icon="data" title="Veri ve yedek">
      <StMeter
        icon="disk"
        title="Bu cihazda"
        sub={!st ? 'Hesaplanıyor…' : `${fmtMb(st.used)} kullanılıyor · ${st.quota ? fmtMb(st.quota) + ' alan var' : 'kota bilinmiyor'}`}
        value={st && st.quota ? fmtPct(r) : '—'}
        bar={st && st.quota ? r * 100 : 0}
        chips={
          <>
            <StChip>Tarayıcıda (IndexedDB)</StChip>
            <StChip on={!!st?.persisted}>{st?.persisted ? 'Kalıcı' : 'Kalıcı değil'}</StChip>
            {counts && (
              <>
                <StChip>{counts.links} bağlantı</StChip>
                <StChip>{counts.collections} koleksiyon</StChip>
                <StChip>{counts.tags} etiket</StChip>
              </>
            )}
          </>
        }
      />

      <StGroup label="Yedek">
        <StItem
          icon="down"
          title="Yedeği indir"
          sub="Tüm bağlantılar, koleksiyonlar, etiketler ve notlar · .json"
          disabled={busy}
          onClick={() => run(async () => { await downloadJsonBackup(); return 'Yedek indirildi.'; })}
        />
        <StItem
          icon="up"
          title="Yedeği yükle"
          sub={overwrite ? 'İndirdiğin .json yedeği · önce bu cihazdaki veriler silinir' : 'İndirdiğin .json yedeğini mevcut verilere ekle'}
          disabled={busy}
          file={{
            accept: '.json,application/json',
            onPick: (f) => run(async () => {
              const res = await restoreJsonBackup(f, overwrite);
              return `${res.linksCount} bağlantı ve ${res.collectionsCount} koleksiyon geri yüklendi.`;
            })
          }}
        />
      </StGroup>
      <StSwitch
        label="Yüklerken mevcut verileri sil"
        sub="Açıkken yedek, bu cihazdaki bağlantıların, koleksiyonların ve etiketlerin yerine geçer"
        checked={overwrite}
        onChange={setOverwrite}
      />

      <StGroup label="Yer imleri (HTML)">
        <StItem
          icon="folderOut"
          title="Yer imlerini dışa aktar"
          sub="Netscape HTML · Chrome, Firefox, Safari ve Linkwarden uyumlu"
          disabled={busy}
          onClick={() => run(async () => { await downloadHtmlBookmarks(); return 'Yer imleri HTML olarak indirildi.'; })}
        />
        <StItem
          icon="folderIn"
          title="Yer imlerini içe aktar"
          sub="Chrome, Firefox, Raindrop veya Linkwarden · klasörler koleksiyona dönüşür"
          disabled={busy}
          file={{
            accept: '.html,.htm,text/html',
            onPick: (f) => run(async () => `${await importHtmlBookmarks(f)} yer imi içe aktarıldı.`)
          }}
        />
      </StGroup>

      <StGroup label="Depolama">
        <StItem
          icon="lock"
          title="Kalıcı depolama iste"
          sub="Tarayıcı yer açarken verilerini silmesin"
          disabled={busy}
          onClick={() => run(async () => ((await requestPersistentStorage()) ? 'Tarayıcı verileri kalıcı tutacak.' : 'Tarayıcı izin vermedi (uygulamayı kurmak yardımcı olur).'))}
        />
      </StGroup>

      {onReset && (
        <StGroup label="Tehlikeli">
          {!confirmReset ? (
            <StItem
              icon="trash"
              danger
              title="Veritabanını sıfırla"
              sub="Bu cihazdaki tüm bağlantılar örnek verilerle değiştirilir · geri alınamaz"
              onClick={() => setConfirmReset(true)}
            />
          ) : (
            <div className="stConfirm" role="alertdialog" aria-label="Sıfırlama onayı">
              <span>Emin misin? Tüm yerel veriler silinip örnek koleksiyonlar ve bağlantılar yüklenecek.</span>
              <div className="stBtns">
                <button type="button" className="stBtn" onClick={() => setConfirmReset(false)}>Vazgeç</button>
                <button
                  type="button"
                  className="stBtn danger"
                  disabled={busy}
                  onClick={() => run(async () => { await onReset(); setConfirmReset(false); return 'Veritabanı sıfırlandı, örnek veriler yüklendi.'; })}
                >
                  {busy ? 'Sıfırlanıyor…' : 'Evet, sıfırla'}
                </button>
              </div>
            </div>
          )}
        </StGroup>
      )}

      <StMsg msg={msg} />
    </StCard>
  );
};
