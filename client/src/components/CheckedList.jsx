import { FiSearch } from 'react-icons/fi';

export default function CheckedList({ entries, searchQuery, onSearchChange }) {
  const filtered = entries.filter((entry) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      entry.name?.toLowerCase().includes(q) ||
      entry.company?.toLowerCase().includes(q) ||
      entry.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="checked-list">
      <div className="checked-list-header">
        <h2>Прошедшие ({entries.length})</h2>
        <div className="search-box">
          <FiSearch aria-hidden />
          <input
            type="search"
            placeholder="Поиск по имени..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="empty-list">Пока никто не прошёл регистрацию на входе</p>
      ) : (
        <ul className="checked-items">
          {filtered.map((entry) => (
            <li key={entry.badge_id + entry.checkedInAt}>
              <div className="checked-item-main">
                <strong>{entry.name}</strong>
                {entry.company && <span className="checked-company">{entry.company}</span>}
              </div>
              <time className="checked-time">{entry.checkedInAt}</time>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
