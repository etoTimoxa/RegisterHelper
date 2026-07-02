export function encodeParam(value) {
  if (value == null || value === '') return '';
  return encodeURIComponent(String(value));
}

export function decodeParam(value) {
  if (!value) return '';
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseFieldsParam(fieldsStr) {
  if (!fieldsStr) return null;
  return fieldsStr.split(',').map((f) => f.trim()).filter(Boolean);
}

export function buildFieldsParam(fields) {
  if (!fields?.length) return '';
  return fields.join(',');
}

export function parseRegisterParams(searchParams) {
  return {
    event: decodeParam(searchParams.get('event')) || '',
    color: decodeParam(searchParams.get('color')) || '',
    fields: parseFieldsParam(searchParams.get('fields')),
    logo: decodeParam(searchParams.get('logo')) || '',
    date: decodeParam(searchParams.get('date')) || '',
  };
}

export function parseBadgeParams(searchParams) {
  return {
    name: decodeParam(searchParams.get('name')) || '',
    email: decodeParam(searchParams.get('email')) || '',
    company: decodeParam(searchParams.get('company')) || '',
    phone: decodeParam(searchParams.get('phone')) || '',
    position: decodeParam(searchParams.get('position')) || '',
    event: decodeParam(searchParams.get('event')) || '',
    color: decodeParam(searchParams.get('color')) || '',
    logo: decodeParam(searchParams.get('logo')) || '',
    badge_id: decodeParam(searchParams.get('badge_id')) || '',
  };
}

export function buildRegisterUrl(basePath, params) {
  const url = new URL(basePath, window.location.origin);
  if (params.event) url.searchParams.set('event', params.event);
  if (params.color) url.searchParams.set('color', params.color.replace('#', ''));
  if (params.fields?.length) url.searchParams.set('fields', buildFieldsParam(params.fields));
  if (params.logo) url.searchParams.set('logo', params.logo);
  if (params.date) url.searchParams.set('date', params.date);
  return url.toString();
}

export function buildBadgeUrl(params) {
  const url = new URL('/badge', window.location.origin);
  Object.entries(params).forEach(([key, value]) => {
    if (value != null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
}

export function buildCheckinUrl(eventId, checkinToken) {
  const url = new URL('/checkin', window.location.origin);
  if (eventId) url.searchParams.set('eventId', eventId);
  if (checkinToken) url.searchParams.set('token', checkinToken);
  return url.toString();
}

export function normalizeColor(color) {
  if (!color) return '#1a365d';
  const hex = color.replace('#', '');
  return `#${hex}`;
}

export function getBaseUrl() {
  return window.location.origin + window.location.pathname.replace(/\/$/, '').replace(/\/[^/]+$/, '') || window.location.origin;
}
