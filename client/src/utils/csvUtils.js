export function escapeCSV(value) {
  const str = value == null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCSV(rows, columns) {
  const header = columns.map((col) => escapeCSV(col.label)).join(',');
  const body = rows
    .map((row) => columns.map((col) => escapeCSV(row[col.key])).join(','))
    .join('\n');
  return `\uFEFF${header}\n${body}`;
}

export function downloadCSV(content, filename = 'export.csv') {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportCheckinList(entries, eventName) {
  const columns = [
    { key: 'name', label: 'Имя' },
    { key: 'company', label: 'Компания' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Телефон' },
    { key: 'position', label: 'Должность' },
    { key: 'checkedInAt', label: 'Время входа' },
    { key: 'badge_id', label: 'ID бейджа' },
  ];
  const csv = generateCSV(entries, columns);
  const safeName = (eventName || 'checkin').replace(/[^\wа-яА-ЯёЁ\s-]/gi, '').trim() || 'checkin';
  downloadCSV(csv, `${safeName}-checkin.csv`);
}
