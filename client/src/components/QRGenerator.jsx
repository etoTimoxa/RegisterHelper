import { useEffect, useState } from 'react';
import { generateQRDataUrl } from '../utils/qrUtils';

export default function QRGenerator({ url, size = 256, label }) {
  const [dataUrl, setDataUrl] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;

    generateQRDataUrl(url, size)
      .then(setDataUrl)
      .catch((err) => setError(err.message));
  }, [url, size]);

  if (error) {
    return <p className="qr-error">Ошибка генерации QR: {error}</p>;
  }

  if (!dataUrl) {
    return <div className="qr-placeholder">Генерация QR-кода...</div>;
  }

  return (
    <div className="qr-generator">
      {label && <p className="qr-label">{label}</p>}
      <img src={dataUrl} alt="QR-код" className="qr-image" width={size} height={size} />
    </div>
  );
}
