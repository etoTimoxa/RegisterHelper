import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiLogIn } from 'react-icons/fi';
import { createEvent, verifyHost, buildHostUrl } from '../utils/eventStore';
import { DEFAULT_EVENT_NAME } from '../constants';
import './HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();
  const [eventName, setEventName] = useState('');
  const [adminLink, setAdminLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const event = createEvent({ eventName: eventName.trim() || DEFAULT_EVENT_NAME });
      navigate(`/event/${event.eventId}/host/${event.adminToken}`);
    } catch {
      setError('Не удалось создать мероприятие');
      setLoading(false);
    }
  };

  const handleOpenAdmin = (e) => {
    e.preventDefault();
    setError('');

    const link = adminLink.trim();
    if (!link) return;

    try {
      const url = new URL(link, window.location.origin);
      const match = url.pathname.match(/^\/event\/([^/]+)\/host\/([^/]+)$/);
      if (!match) {
        setError('Неверная ссылка панели организатора');
        return;
      }

      const [, eventId, adminToken] = match;
      if (!verifyHost(eventId, adminToken)) {
        setError('Мероприятие не найдено или ссылка недействительна');
        return;
      }

      navigate(`/event/${eventId}/host/${adminToken}`);
    } catch {
      setError('Неверная ссылка панели организатора');
    }
  };

  return (
    <div className="home-page">
      <div className="home-container">
        <h1 className="home-title">QR-регистрация</h1>
        <p className="home-subtitle">
          Создайте мероприятие для регистрации участников или откройте панель организатора по ссылке
        </p>

        <form className="home-card" onSubmit={handleCreate}>
          <h2 className="home-card-title">
            <FiPlus size={20} />
            Создать мероприятие
          </h2>
          <label htmlFor="home-event-name">Название мероприятия</label>
          <input
            id="home-event-name"
            type="text"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            placeholder="Конференция 2026"
            maxLength={120}
          />
          <button type="submit" className="home-btn home-btn--primary" disabled={loading}>
            {loading ? 'Создание…' : 'Создать мероприятие'}
          </button>
        </form>

        <form className="home-card home-card--secondary" onSubmit={handleOpenAdmin}>
          <h2 className="home-card-title">
            <FiLogIn size={20} />
            Панель организатора
          </h2>
          <label htmlFor="home-admin-link">Ссылка на панель</label>
          <input
            id="home-admin-link"
            type="url"
            value={adminLink}
            onChange={(e) => setAdminLink(e.target.value)}
            placeholder={buildHostUrl('abc123', '…')}
          />
          <button type="submit" className="home-btn home-btn--secondary">
            Открыть панель
          </button>
        </form>

        {error && <p className="home-error">{error}</p>}
      </div>
    </div>
  );
}
