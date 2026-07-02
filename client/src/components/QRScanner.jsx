import { useEffect } from 'react';
import { FiCamera, FiX } from 'react-icons/fi';
import { useQRScanner } from '../hooks/useQRScanner';

export default function QRScanner({ onScan, isActive, onClose }) {
  const scannerId = 'qr-scanner-region';
  const { startScanner, stopScanner, isScanning, error } = useQRScanner(onScan);

  useEffect(() => {
    if (isActive) {
      startScanner(scannerId);
    } else {
      stopScanner();
    }
    return () => stopScanner();
  }, [isActive, startScanner, stopScanner]);

  if (!isActive) return null;

  return (
    <div className="qr-scanner-overlay">
      <div className="qr-scanner-modal">
        <div className="qr-scanner-header">
          <h2><FiCamera aria-hidden /> Сканирование QR</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Закрыть">
            <FiX />
          </button>
        </div>
        <div id={scannerId} className="qr-scanner-region" />
        {error && <p className="scanner-error">{error}</p>}
        {!isScanning && !error && <p className="scanner-hint">Наведите камеру на QR-код бейджа</p>}
      </div>
    </div>
  );
}
