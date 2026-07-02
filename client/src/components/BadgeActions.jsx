import { useState } from 'react';
import { FiDownload, FiPrinter, FiShare2, FiSmartphone, FiEdit2 } from 'react-icons/fi';
import { downloadCanvas } from '../utils/canvasUtils';
import { buildBadgeUrl } from '../utils/urlUtils';

export default function BadgeActions({ canvasRef, badgeData, registerUrl }) {
  const [shareMessage, setShareMessage] = useState('');
  const [showPwaHint, setShowPwaHint] = useState(false);

  const getCanvas = () => canvasRef?.current;

  const handleDownload = () => {
    const canvas = getCanvas();
    if (!canvas) return;
    const safeName = (badgeData.name || 'badge').replace(/[^\wа-яА-ЯёЁ\s-]/gi, '').trim();
    downloadCanvas(canvas, `${safeName || 'badge'}.png`);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const url = buildBadgeUrl(badgeData);
    setShareMessage('');

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Бейдж — ${badgeData.event || 'мероприятие'}`,
          text: `${badgeData.name} — ${badgeData.event}`,
          url,
        });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setShareMessage('Ссылка скопирована в буфер обмена');
    } catch {
      setShareMessage(url);
    }
  };

  const handleSaveHint = () => {
    setShowPwaHint((prev) => !prev);
  };

  const handleEdit = () => {
    if (registerUrl) {
      window.location.href = registerUrl;
    }
  };

  return (
    <div className="badge-actions">
      <div className="badge-actions-grid">
        <button type="button" className="btn btn-action" onClick={handleDownload}>
          <FiDownload aria-hidden />
          <span>Скачать PNG</span>
        </button>
        <button type="button" className="btn btn-action" onClick={handlePrint}>
          <FiPrinter aria-hidden />
          <span>Распечатать</span>
        </button>
        <button type="button" className="btn btn-action" onClick={handleShare}>
          <FiShare2 aria-hidden />
          <span>Поделиться</span>
        </button>
        <button type="button" className="btn btn-action" onClick={handleSaveHint}>
          <FiSmartphone aria-hidden />
          <span>Сохранить в телефон</span>
        </button>
        {registerUrl && (
          <button type="button" className="btn btn-action" onClick={handleEdit}>
            <FiEdit2 aria-hidden />
            <span>Редактировать</span>
          </button>
        )}
      </div>

      {shareMessage && <p className="action-message">{shareMessage}</p>}

      {showPwaHint && (
        <div className="pwa-hint">
          <h3>Как сохранить бейдж на телефон</h3>
          <ul>
            <li>Нажмите «Скачать PNG» и сохраните изображение в галерею</li>
            <li>Или сделайте скриншот страницы с бейджем</li>
            <li>На iPhone: «Поделиться» → «На экран Домой» (PWA)</li>
            <li>На Android: меню браузера → «Установить приложение» или «Добавить на главный экран»</li>
          </ul>
        </div>
      )}
    </div>
  );
}
