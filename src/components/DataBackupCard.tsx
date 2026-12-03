import React, { useCallback, useEffect, useState } from 'react';
import { StCard, StMeter, StChip, StGroup, StItem, StMsg, fmtMb, fmtPct } from './SettingsKit';
import {
  downloadJsonBackup,
  restoreJsonBackup,
  downloadHtmlBookmarks,
  importHtmlBookmarks,
  storageStatus,
  recordCounts
} from '../utils/backup';
import { exportDatabaseToJson, importDatabaseFromJson } from '../utils/exportImport';
import {
  BACKUP_NAME,
  storeStatus,
  pickFolder,
  useOpfs,
  clearFolder,
  requestPersistent,
  writeFile,
  readFile,
  type StoreStatus
} from '../utils/folderStorage';

/**
 * Veri ve yedek — Class › Ayarlar › "Veri ve yedek" bölümünün birebir Saved karşılığı:
 * üstte kullanım kutusu (çubuk + depolama yeri ve kalıcılık çipleri), altında
 * Yedek / Yer imleri (HTML) / Depolama yeri / Tehlikeli satırları.
 * Ayarlar penceresinde ve #İçe/Dışa Aktar penceresinde aynı bölüm kullanılır.
 */
export const DataBackupCard: React.FC<{
  onDataChanged: () => void;
  /** Verilirse "Tehlikeli › Veritabanını sıfırla" satırı görünür */
  onReset?: () => Promise<void>;
}> = ({ onDataChanged, onReset }) => {
  const [st, setSt] = useState<{ used: number; quota: number; persisted: boolean | null } | null>(null);
  const [store, setStore] = useState<StoreStatus | null>(null);
  const [counts, setCounts] = useState<{ links: number; collections: number; tags: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'er'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const refresh = useCallback(async () => {
    const [s, c, f] = await Promise.all([storageStatus(), recordCounts().catch(() => null), storeStatus().catch(() => null)]);
    setSt(s);
    setCounts(c);
    setStore(f);
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  /** changed=false: yalnızca ayar değişti, veriler aynı */
  const run = async (fn: () => Promise<string>, changed = true) => {
    if (busy) return;
    setBusy(true);
    try {
      setMsg({ type: 'ok', text: await fn() });
      if (changed) onDataChanged();
      await refresh();
    } catch (e: any) {
      if (e?.name === 'AbortError') setMsg(null); // klasör seçici kapatıldı
      else setMsg({ type: 'er', text: e?.message || String(e) });
    } finally {
      setBusy(false);
    }
  };

  const restored = (r: { linksCount: number; collectionsCount: number }) => `${r.linksCount} bağlantı ve ${r.collectionsCount} koleksiyon geri yüklendi.`;
  const r = st && st.quota ? st.used / st.quota : 0;
  const persisted = !!(store?.persistent || st?.persisted);
  const storeLabel =
    store?.mode === 'folder'
      ? `Klasör: ${store.name}${store.permission && store.permission !== 'granted' ? ' · izin: ' + store.permission : ''}`
      : store?.mode === 'opfs'
        ? 'Tarayıcı dosya alanı (OPFS)'
        : 'Tarayıcıda (IndexedDB)';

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
            <StChip>{storeLabel}</StChip>
            <StChip on={persisted}>{persisted ? 'Kalıcı' : 'Kalıcı değil'}</StChip>
          </>
        }
      />

      <StGroup label="Yedek">
        <StItem
          icon="down"
          title="Yedeği indir"
          sub={counts ? `${counts.links} bağlantı, ${counts.collections} koleksiyon, ${counts.tags} etiket ve notlar · .json` : 'Tüm bağlantılar, koleksiyonlar, etiketler ve notlar · .json'}
          disabled={busy}
          onClick={() => run(async () => { await downloadJsonBackup(); return 'Yedek indirildi.'; }, false)}
        />
        <StItem
          icon="up"
          title="Yedeği yükle"
          sub="İndirdiğin .json yedeğini geri yükle (mevcut verilere eklenir)"
          disabled={busy}
          file={{ accept: '.json,application/json', onPick: (f) => run(async () => restored(await restoreJsonBackup(f, false))) }}
        />
        <StItem
          icon="folderOut"
          title="Klasöre yedekle"
          sub="Seçili depolama yerine yedek yaz"
          disabled={busy}
          onClick={() => run(async () => { const w = await writeFile(BACKUP_NAME, await exportDatabaseToJson()); return `Yedek yazıldı: ${w.name} (${w.mode === 'folder' ? 'klasör' : 'tarayıcı dosya alanı'}).`; }, false)}
        />
        <StItem
          icon="folderIn"
          title="Klasörden yedeği yükle"
          sub="Depolama yerindeki son yedeği geri yükle"
          disabled={busy}
          onClick={() => run(async () => restored(await importDatabaseFromJson(await readFile(BACKUP_NAME), false)))}
        />
      </StGroup>

      <StGroup label="Yer imleri (HTML)">
        <StItem
          icon="folderOut"
          title="Yer imlerini dışa aktar"
          sub="Netscape HTML · Chrome, Firefox, Safari ve Linkwarden uyumlu"
          disabled={busy}
          onClick={() => run(async () => { await downloadHtmlBookmarks(); return 'Yer imleri HTML olarak indirildi.'; }, false)}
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

      <StGroup label="Depolama yeri">
        {store?.canPick && (
          <StItem
            icon="folder"
            title="Klasör seç"
            sub="Yedekler bilgisayarındaki bir klasöre de yazılsın"
            disabled={busy}
            onClick={() => run(async () => {
              const s = await pickFolder();
              await writeFile(BACKUP_NAME, await exportDatabaseToJson());
              return `${s.name} kalıcı alan oldu; yedek klasöre yazıldı.`;
            }, false)}
          />
        )}
        {store?.canPick && store.mode === 'folder' && (
          <StItem
            icon="folderX"
            title="Klasörü kaldır"
            sub="Bağlantıyı kopar; veriler tarayıcıda kalır"
            disabled={busy}
            onClick={() => run(async () => { await clearFolder(); return 'Klasör bağlantısı kaldırıldı; veriler tarayıcıda kaldı.'; }, false)}
          />
        )}
        {store?.canOpfs && (
          <StItem
            icon="disk"
            title="Tarayıcı dosya alanını kullan"
            sub="OPFS: tarayıcının bu siteye ayırdığı özel alan"
            disabled={busy}
            onClick={() => run(async () => {
              await useOpfs();
              await writeFile(BACKUP_NAME, await exportDatabaseToJson());
              return 'Tarayıcı dosya alanı seçildi; yedek yazıldı.';
            }, false)}
          />
        )}
        <StItem
          icon="lock"
          title="Kalıcı depolama iste"
          sub="Tarayıcı yer açarken verilerini silmesin"
          disabled={busy}
          onClick={() => run(async () => ((await requestPersistent()) ? 'Tarayıcı verileri kalıcı tutacak.' : 'Tarayıcı izin vermedi (uygulamayı kurmak yardımcı olur).'), false)}
        />
      </StGroup>

      <StGroup label="Tehlikeli">
        <StItem
          icon="up"
          danger
          title="Yedekle değiştir"
          sub="Seçtiğin .json yedeği bu cihazdaki tüm bağlantıların, koleksiyonların ve etiketlerin yerine geçer · geri alınamaz"
          disabled={busy}
          file={{
            accept: '.json,application/json',
            onPick: (f) => {
              if (!window.confirm('Bu cihazdaki tüm bağlantılar, koleksiyonlar ve etiketler silinip yerine seçtiğin yedek yüklensin mi? Geri alınamaz.')) return;
              run(async () => restored(await restoreJsonBackup(f, true)));
            }
          }}
        />
        {onReset && (!confirmReset ? (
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
        ))}
      </StGroup>

      <StMsg msg={msg} />
    </StCard>
  );
};
