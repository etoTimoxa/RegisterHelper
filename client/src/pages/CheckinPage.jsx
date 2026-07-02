import { useSearchParams, Link } from 'react-router-dom';
import { useState, useMemo, useCallback } from 'react';
import { FiCamera } from 'react-icons/fi';
import QRScanner from '../components/QRScanner';
import CheckinResult from '../components/CheckinResult';
import CheckedList from '../components/CheckedList';
import ExportCSV from '../components/ExportCSV';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { parseBadgeQRData } from '../utils/qrUtils';
import { verifyCheckin, getCheckinStorageKey } from '../utils/eventStore';
import './AdminPage.css';

function formatDateTime(date) {
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export default function CheckinPage() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('eventId') || '';
  const token = searchParams.get('token') || '';

  const event = useMemo(
    () => (eventId && token ? verifyCheckin(eventId, token) : null),
    [eventId, token],
  );

  const storageKey = event ? getCheckinStorageKey(eventId) : '';
  const [entries, setEntries] = useLocalStorage(storageKey, []);

  const [scannerActive, setScannerActive] = useState(false);
  const [result, setResult] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [flash, setFlash] = useState(null);

  const eventName = event?.settings?.eventName || '';

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => new Date(b.checkedInAtRaw) - new Date(a.checkedInAtRaw)),
    [entries],
  );

  const triggerFlash = (type) => {
    setFlash(type);
    setTimeout(() => setFlash(null), 1500);
  };

  const handleScan = useCallback(
    (text) => {
      const data = parseBadgeQRData(text);

      if (!data) {
        setResult({ status: 'error', message: 'QR-код не содержит данных участника' });
        triggerFlash('error');
        return;
      }

      const existing = entries.find((e) => e.badge_id === data.badge_id);

      if (existing) {
        setResult({
          status: 'duplicate',
          data,
          checkedInAt: existing.checkedInAt,
        });
        triggerFlash('warning');
        return;
      }

      const now = new Date();
      const entry = {
        badge_id: data.badge_id,
        name: data.name,
        email: data.email || '',
        company: data.company || '',
        phone: data.phone || '',
        position: data.position || '',
        checkedInAt: formatDateTime(now),
        checkedInAtRaw: now.toISOString(),
      };

      setEntries((prev) => [...prev, entry]);
      setResult({ status: 'success', data });
      triggerFlash('success');
    },
    [entries, setEntries],
  );

  const handleClear = () => {
    setEntries([]);
    setResult(null);
  };

  if (!event) {
    return (
      <div className="host-page">
        <div className="host-container">
          <section className="host-section host-denied">
            <h1>Доступ запрещён</h1>
            <p>Откройте чек-ин по ссылке из панели организатора.</p>
            <Link to="/" className="host-btn host-btn--primary">
              ← На главную
            </Link>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className={`host-page checkin-page ${flash ? `flash-${flash}` : ''}`}>
      <div className="host-container">
        <header className="host-header">
          <h1>Чек-ин</h1>
          <p className="host-hint" style={{ margin: 0 }}>{eventName}</p>
        </header>

        <section className="host-section">
          <button
            type="button"
            className="host-btn host-btn--primary"
            onClick={() => setScannerActive(true)}
          >
            <FiCamera aria-hidden />
            Сканировать QR
          </button>
        </section>

        <CheckinResult result={result} />

        <section className="host-section">
          <CheckedList
            entries={sortedEntries}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          <ExportCSV entries={sortedEntries} eventName={eventName} onClear={handleClear} />
        </section>

        <Link to="/" className="host-back">← На главную</Link>

        <QRScanner
          isActive={scannerActive}
          onScan={handleScan}
          onClose={() => setScannerActive(false)}
        />
      </div>
    </div>
  );
}
