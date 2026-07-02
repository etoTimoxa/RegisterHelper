import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FiExternalLink,
  FiCopy,
  FiDownload,
  FiTrash2,
  FiRefreshCw,
  FiMonitor,
  FiClipboard,
} from 'react-icons/fi';
import QRGenerator from '../components/QRGenerator';
import {
  verifyHost,
  updateEventSettings,
  deleteEvent,
  clearCheckinList,
  getCheckinCount,
  buildHostUrl,
} from '../utils/eventStore';
import { buildRegisterUrl, buildCheckinUrl } from '../utils/urlUtils';
import { downloadQRAsPNG } from '../utils/qrUtils';
import { FIELD_OPTIONS, DEFAULT_FIELDS } from '../constants';
import { FiUpload } from 'react-icons/fi';
import './AdminPage.css';

export default function AdminPage() {
  const { eventId, hostToken } = useParams();
  const navigate = useNavigate();

  const event = verifyHost(eventId, hostToken);

  const [settings, setSettings] = useState(event?.settings || {});
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState('');
  const [checkinCount, setCheckinCount] = useState(0);

  useEffect(() => {
    if (event) {
      setSettings(event.settings);
      setCheckinCount(getCheckinCount(eventId));
    }
  }, [event, eventId]);

  const registerUrl = useMemo(
    () =>
      buildRegisterUrl('/register', {
        event: settings.eventName,
        color: settings.color,
        fields: settings.fields,
        logo: settings.logo,
        date: settings.date,
      }),
    [settings],
  );

  const checkinUrl = useMemo(
    () => (event ? buildCheckinUrl(eventId, event.checkinToken) : ''),
    [event, eventId],
  );

  const hostUrl = useMemo(
    () => (event ? buildHostUrl(eventId, hostToken) : ''),
    [event, eventId, hostToken],
  );

  const copy = async (text, label) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    updateEventSettings(eventId, settings);
    setStatus('Настройки сохранены');
    setLoading(false);
  };

  const handleDownloadQR = () => {
    downloadQRAsPNG(registerUrl, `qr-${settings.eventName || eventId}.png`, 1024);
    setStatus('QR-код скачан');
  };

  const handleClearCheckins = () => {
    if (!confirm('Очистить список прошедших на входе? Это действие нельзя отменить.')) return;
    clearCheckinList(eventId);
    setCheckinCount(0);
    setStatus('Список чек-ина очищен');
  };

  const handleDelete = () => {
    if (!confirm('Удалить мероприятие навсегда? Ссылка на панель перестанет работать.')) return;
    setLoading(true);
    deleteEvent(eventId);
    clearCheckinList(eventId);
    navigate('/');
  };

  const handleFieldToggle = (fieldId) => {
    const current = settings.fields || DEFAULT_FIELDS;
    const next = current.includes(fieldId)
      ? current.filter((f) => f !== fieldId)
      : [...current, fieldId];
    if (!next.includes('name')) return;
    setSettings({ ...settings, fields: next });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500000) {
      setStatus('Логотип слишком большой. Максимум 500 КБ.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSettings({ ...settings, logo: reader.result });
    };
    reader.readAsDataURL(file);
  };

  if (!event) {
    return (
      <div className="host-page">
        <div className="host-container">
          <section className="host-section host-denied">
            <h1>Доступ запрещён</h1>
            <p>Мероприятие не найдено или ссылка на панель недействительна.</p>
            <Link to="/" className="host-btn host-btn--primary">
              ← На главную
            </Link>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="host-page">
      <div className="host-container">
        <header className="host-header">
          <h1>Панель организатора</h1>
          <div className="host-room-badge">
            Мероприятие: <strong>{eventId}</strong>
            <button type="button" onClick={() => copy(eventId, 'code')} title="Копировать код">
              <FiCopy size={14} />
            </button>
          </div>
          {copied === 'code' && <span className="host-copied">Скопировано!</span>}
        </header>

        <section className="host-section">
          <h2><FiMonitor size={18} /> Ссылки</h2>
          <div className="host-links">
            <div className="host-link-row">
              <span>Регистрация</span>
              <a href={registerUrl} target="_blank" rel="noreferrer">
                Открыть <FiExternalLink size={14} />
              </a>
              <button type="button" onClick={() => copy(registerUrl, 'register')}>Копировать</button>
            </div>
            <div className="host-link-row">
              <span>Чек-ин на входе</span>
              <a href={checkinUrl} target="_blank" rel="noreferrer">
                Открыть <FiExternalLink size={14} />
              </a>
              <button type="button" onClick={() => copy(checkinUrl, 'checkin')}>Копировать</button>
            </div>
            <div className="host-link-row">
              <span>Панель организатора</span>
              <a href={hostUrl} target="_blank" rel="noreferrer">
                Открыть <FiExternalLink size={14} />
              </a>
              <button type="button" onClick={() => copy(hostUrl, 'host')}>Копировать</button>
            </div>
          </div>
          {(copied === 'register' || copied === 'checkin' || copied === 'host') && (
            <span className="host-copied">Ссылка скопирована!</span>
          )}
        </section>

        <section className="host-section host-qr-section">
          <h2>QR-код для стойки регистрации</h2>
          <div className="host-qr">
            <QRGenerator url={registerUrl} size={160} />
            <p>Участники сканируют и заполняют форму регистрации</p>
          </div>
          <button
            type="button"
            className="host-btn host-btn--secondary"
            onClick={handleDownloadQR}
            style={{ marginTop: '0.75rem' }}
          >
            <FiDownload size={16} /> Скачать QR для печати (1024×1024)
          </button>
        </section>

        <section className="host-section">
          <h2><FiClipboard size={18} /> Управление</h2>
          <form onSubmit={handleSave} className="host-form">
            <label htmlFor="host-event-name">Название мероприятия</label>
            <input
              id="host-event-name"
              type="text"
              value={settings.eventName || ''}
              onChange={(e) => setSettings({ ...settings, eventName: e.target.value })}
              maxLength={120}
            />

            <label htmlFor="host-event-date">Дата</label>
            <input
              id="host-event-date"
              type="date"
              value={settings.date || ''}
              onChange={(e) => setSettings({ ...settings, date: e.target.value })}
            />

            <label htmlFor="host-badge-color">Цвет бейджа</label>
            <div className="color-picker-row">
              <input
                id="host-badge-color"
                type="color"
                value={`#${(settings.color || '1a365d').replace('#', '')}`}
                onChange={(e) => setSettings({ ...settings, color: e.target.value.replace('#', '') })}
              />
              <input
                type="text"
                value={settings.color || '1a365d'}
                onChange={(e) => setSettings({ ...settings, color: e.target.value.replace('#', '') })}
                placeholder="1a365d"
              />
            </div>

            <label>Логотип</label>
            <div className="logo-upload">
              {settings.logo ? (
                <div className="logo-preview">
                  <img src={settings.logo} alt="Логотип" />
                  <button
                    type="button"
                    className="host-btn host-btn--secondary"
                    onClick={() => setSettings({ ...settings, logo: '' })}
                  >
                    Удалить
                  </button>
                </div>
              ) : (
                <label className="upload-btn">
                  <FiUpload aria-hidden />
                  Загрузить логотип
                  <input type="file" accept="image/*" onChange={handleLogoUpload} hidden />
                </label>
              )}
            </div>

            <label>Поля формы регистрации</label>
            <div className="checkbox-group">
              {FIELD_OPTIONS.map((field) => (
                <label key={field.id} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={(settings.fields || DEFAULT_FIELDS).includes(field.id)}
                    onChange={() => handleFieldToggle(field.id)}
                    disabled={field.id === 'name'}
                  />
                  {field.label}
                  {field.id === 'name' && ' (обязательно)'}
                </label>
              ))}
            </div>

            <button type="submit" className="host-btn host-btn--primary" disabled={loading}>
              Сохранить настройки
            </button>
          </form>

          <div className="host-stats">
            <span>Прошли на вход: {checkinCount}</span>
            <span>Мероприятие: {settings.eventName}</span>
          </div>

          <p className="host-hint">
            Сохраните ссылку на панель организатора — без неё доступ к настройкам будет потерян.
          </p>

          <div className="host-actions">
            <button
              type="button"
              className="host-btn host-btn--danger"
              onClick={handleClearCheckins}
              disabled={loading || checkinCount === 0}
            >
              <FiRefreshCw size={16} /> Очистить список чек-ина
            </button>
            <button
              type="button"
              className="host-btn host-btn--delete"
              onClick={handleDelete}
              disabled={loading}
            >
              <FiTrash2 size={16} /> Удалить мероприятие
            </button>
          </div>
        </section>

        {status && <p className="host-status">{status}</p>}

        <Link to="/" className="host-back">← На главную</Link>
      </div>
    </div>
  );
}
