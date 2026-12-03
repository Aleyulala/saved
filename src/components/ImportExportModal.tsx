import React from 'react';
import { FullscreenModal } from './FullscreenModal';
import { StBody, StTop, StChip } from './SettingsKit';
import { DataBackupCard } from './DataBackupCard';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged: () => void;
}

/** #İçe/Dışa Aktar — Class › Ayarlar › Veri ve yedek ile aynı düzen (aşağı kayan tek sayfa) */
export const ImportExportModal: React.FC<ImportExportModalProps> = ({ isOpen, onClose, onDataChanged }) => {
  if (!isOpen) return null;
  return (
    <FullscreenModal id="importExportModal" title="#İçe/Dışa Aktar" ariaLabel="İçe ve dışa aktarma" maxWidth="max-w-[720px]" onClose={onClose}>
      <StBody>
        <StTop
          title="Veri ve yedek"
          text="Yedek al, geri yükle ya da Chrome, Firefox ve Linkwarden yer imlerini taşı. Her şey yalnızca bu cihazda kalır."
        />
        <DataBackupCard onDataChanged={onDataChanged} />
        <div className="stChips">
          <StChip on>%100 tarayıcıda</StChip>
          <StChip>Hiçbir veri sunucuya gönderilmez</StChip>
        </div>
      </StBody>
    </FullscreenModal>
  );
};
