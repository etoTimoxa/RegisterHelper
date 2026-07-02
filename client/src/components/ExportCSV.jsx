import { FiDownload, FiTrash2 } from 'react-icons/fi';
import { exportCheckinList } from '../utils/csvUtils';

export default function ExportCSV({ entries, eventName, onClear }) {
  const handleExport = () => {
    exportCheckinList(entries, eventName);
  };

  const handleClear = () => {
    if (window.confirm('Очистить весь список прошедших? Это действие нельзя отменить.')) {
      onClear();
    }
  };

  return (
    <div className="export-csv">
      <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={!entries.length}>
        <FiDownload aria-hidden />
        Экспорт CSV
      </button>
      <button type="button" className="btn btn-danger-outline" onClick={handleClear} disabled={!entries.length}>
        <FiTrash2 aria-hidden />
        Очистить список
      </button>
    </div>
  );
}
