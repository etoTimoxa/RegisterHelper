import { useRef, useCallback, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export function useQRScanner(onScan) {
  const scannerRef = useRef(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(null);
  const lastScanRef = useRef('');

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === 2) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch {
        // ignore stop errors
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const startScanner = useCallback(
    async (elementId) => {
      setError(null);
      lastScanRef.current = '';

      try {
        await stopScanner();

        const html5QrCode = new Html5Qrcode(elementId);
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            if (decodedText === lastScanRef.current) return;
            lastScanRef.current = decodedText;
            onScan(decodedText);
            setTimeout(() => {
              lastScanRef.current = '';
            }, 2000);
          },
          () => {},
        );

        setIsScanning(true);
      } catch (err) {
        setError(err.message || 'Не удалось запустить камеру');
        setIsScanning(false);
      }
    },
    [onScan, stopScanner],
  );

  return { startScanner, stopScanner, isScanning, error };
}
