import React, { useState } from 'react';
import { FullscreenModal } from './FullscreenModal';
import { StBody, StTop, StCard, StMeter, StChip, StGroup, StItem, StRow } from './SettingsKit';
import { DataBackupCard } from './DataBackupCard';
import { resetDatabase } from '../db';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  storageInfo: {
    formattedUsed: string;
    formattedQuota: string;
    percentage: number;
  };
  totalLinks: number;
  totalCollections: number;
  totalTags: number;
  onRefreshData: () => void;
}

const BOOKMARKLET = `javascript:(function(){var u=encodeURIComponent(window.location.href);var t=encodeURIComponent(document.title);window.open('https://aleyulala.github.io/x/?url='+u+'&title='+t,'_blank');})();`;

/** #Ayarlar — Class › Ayarlar ile aynı düzen: üstte bölüm düğmeleri, aşağı kayan sol çizgili bölümler */
export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onRefreshData }) => {
  const [showLicense, setShowLicense] = useState(false);
  const [copied, setCopied] = useState(false);
  const [web3FormsKey, setWeb3FormsKey] = useState<string>(() => {
    try { return localStorage.getItem('nsone_web3forms_key') || ''; } catch { return ''; }
  });
  const [keySaved, setKeySaved] = useState(false);

  if (!isOpen) return null;

  const copyBookmarklet = async () => {
    try {
      await navigator.clipboard.writeText(BOOKMARKLET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* pano izni yok */ }
  };

  return (
    <FullscreenModal id="settingsModal" title="#Ayarlar" ariaLabel="Ayarlar" maxWidth="max-w-[720px]" onClose={onClose}>
      <StBody>
        <StTop
          title="Ayarlar"
          text="Veriler, iletişim servisi, hızlı kaydet düğmesi ve sürüm bilgisi. Her şey yalnızca bu cihazda saklanır."
          nav={[['data', 'Veri'], ['contact', 'İletişim'], ['quick', 'Hızlı kaydet'], ['about', 'Hakkında']]}
        />

        <DataBackupCard onDataChanged={onRefreshData} onReset={async () => { await resetDatabase(); onRefreshData(); }} />

        <StCard id="contact" icon="send" title="İletişim servisi">
          <StRow
            col
            htmlFor="w3fKey"
            label="Web3Forms erişim anahtarı"
            sub={<>Nsone Bot'tan gönderilen mesajlar doğrudan e-postana (<b>mrstar14155@gmail.com</b>) iletilsin. Anahtar yalnızca bu tarayıcıda saklanır.</>}
          >
            <input
              id="w3fKey"
              className="stIn mono"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={web3FormsKey}
              placeholder="Ör. a1b2c3d4-e5f6-7890-abcd-ef1234567890"
              onChange={(e) => {
                const v = e.target.value.trim();
                setWeb3FormsKey(v);
                try { localStorage.setItem('nsone_web3forms_key', v); } catch { /* yok say */ }
                setKeySaved(true);
                setTimeout(() => setKeySaved(false), 2000);
              }}
            />
            {keySaved && <small className="stOk">Kaydedildi</small>}
          </StRow>
          <StGroup>
            <StItem icon="key" title="Anahtar al" sub="web3forms.com · ücretsiz" href="https://web3forms.com" />
          </StGroup>
        </StCard>

        <StCard id="quick" icon="bookmark" title="Hızlı kaydet">
          <StRow
            col
            label="Yer imi düğmesi"
            sub="Aşağıdaki düğmeyi tarayıcının yer imleri çubuğuna sürükle. Herhangi bir sitedeyken tıklayınca Saved, sayfanın başlığı ve adresi dolu olarak açılır."
          >
            <div className="stBtns">
              <a
                href={BOOKMARKLET}
                onClick={(e) => e.preventDefault()}
                draggable
                className="stBtn pri"
                title="Yer imleri çubuğuna sürükle"
              >
                Saved'e kaydet
              </a>
              <button type="button" className="stBtn" onClick={copyBookmarklet}>
                {copied ? 'Kopyalandı' : 'Kodu kopyala'}
              </button>
            </div>
          </StRow>
        </StCard>

        <StCard id="about" icon="info" title="Hakkında">
          <StMeter
            icon="info"
            title="Saved v1.0.0"
            sub="Giriş gerektirmeyen, gizlilik öncelikli yer imi uygulaması · tamamen tarayıcıda (IndexedDB)"
            chips={
              <>
                <StChip>Yerel</StChip>
                <StChip>Gizli</StChip>
                <StChip>GPL-3.0</StChip>
                <StChip on>%100 tarayıcıda</StChip>
              </>
            }
          />
          <StGroup label="Lisans">
            <StItem
              icon="file"
              title="GNU GPL v3.0"
              sub={showLicense ? 'Lisans metnini gizle' : 'Özgür yazılım · lisans metnini göster'}
              onClick={() => setShowLicense((v) => !v)}
            />
          </StGroup>
          {showLicense && (
            <pre className="stPre">{`GNU GENERAL PUBLIC LICENSE
Version 3, 29 June 2007

Copyright (C) 2007 Free Software Foundation, Inc. <https://fsf.org/>
Everyone is permitted to copy and distribute verbatim copies
of this license document, but changing it is not allowed.

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.`}</pre>
          )}
          <StGroup label="Bağlantılar">
            <StItem icon="code" title="GitHub" sub="Aleyulala/saved · kaynak kodu, sürümler" href="https://github.com/Aleyulala/saved" />
          </StGroup>
        </StCard>
      </StBody>
    </FullscreenModal>
  );
};
