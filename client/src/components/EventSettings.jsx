import { FiUpload } from 'react-icons/fi';
import { FIELD_OPTIONS } from '../constants';

export default function EventSettings({ settings, onChange }) {
  const handleFieldToggle = (fieldId) => {
    const current = settings.fields || [];
    const next = current.includes(fieldId)
      ? current.filter((f) => f !== fieldId)
      : [...current, fieldId];

    if (!next.includes('name')) return;

    onChange({ ...settings, fields: next });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500000) {
      alert('Логотип слишком большой. Максимум 500 КБ.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onChange({ ...settings, logo: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    onChange({ ...settings, logo: '' });
  };

  return (
    <div className="event-settings">
      <h2>Настройки мероприятия</h2>

      <div className="form-field">
        <label htmlFor="eventName">Название мероприятия</label>
        <input
          id="eventName"
          type="text"
          value={settings.eventName || ''}
          onChange={(e) => onChange({ ...settings, eventName: e.target.value })}
          placeholder="Конференция 2026"
        />
      </div>

      <div className="form-field">
        <label htmlFor="eventDate">Дата</label>
        <input
          id="eventDate"
          type="date"
          value={settings.date || ''}
          onChange={(e) => onChange({ ...settings, date: e.target.value })}
        />
      </div>

      <div className="form-field">
        <label htmlFor="badgeColor">Цвет бейджа</label>
        <div className="color-picker-row">
          <input
            id="badgeColor"
            type="color"
            value={`#${(settings.color || '1a365d').replace('#', '')}`}
            onChange={(e) => onChange({ ...settings, color: e.target.value.replace('#', '') })}
          />
          <input
            type="text"
            value={settings.color || '1a365d'}
            onChange={(e) => onChange({ ...settings, color: e.target.value.replace('#', '') })}
            placeholder="1a365d"
            className="color-hex-input"
          />
        </div>
      </div>

      <div className="form-field">
        <label>Логотип</label>
        <div className="logo-upload">
          {settings.logo ? (
            <div className="logo-preview">
              <img src={settings.logo} alt="Логотип" />
              <button type="button" className="btn btn-sm btn-secondary" onClick={removeLogo}>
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
      </div>

      <div className="form-field">
        <label>Поля формы регистрации</label>
        <div className="checkbox-group">
          {FIELD_OPTIONS.map((field) => (
            <label key={field.id} className="checkbox-label">
              <input
                type="checkbox"
                checked={(settings.fields || []).includes(field.id)}
                onChange={() => handleFieldToggle(field.id)}
                disabled={field.id === 'name'}
              />
              {field.label}
              {field.id === 'name' && ' (обязательно)'}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
