import {
  DEFAULT_EVENT_COLOR,
  DEFAULT_EVENT_NAME,
  DEFAULT_FIELDS,
  EVENTS_STORAGE_KEY,
} from '../constants';

function readEvents() {
  try {
    const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeEvents(events) {
  localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
}

export function generateEventId() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

export function generateToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function createEvent({ eventName = DEFAULT_EVENT_NAME } = {}) {
  const eventId = generateEventId();
  const adminToken = generateToken();
  const checkinToken = generateToken();

  const event = {
    eventId,
    adminToken,
    checkinToken,
    settings: {
      eventName: eventName.trim() || DEFAULT_EVENT_NAME,
      date: '',
      color: DEFAULT_EVENT_COLOR,
      logo: '',
      fields: [...DEFAULT_FIELDS],
    },
    createdAt: new Date().toISOString(),
  };

  const events = readEvents();
  events[eventId] = event;
  writeEvents(events);

  return event;
}

export function getEvent(eventId) {
  return readEvents()[eventId] || null;
}

export function verifyHost(eventId, adminToken) {
  const event = getEvent(eventId);
  if (!event || event.adminToken !== adminToken) return null;
  return event;
}

export function verifyCheckin(eventId, checkinToken) {
  const event = getEvent(eventId);
  if (!event || event.checkinToken !== checkinToken) return null;
  return event;
}

export function updateEventSettings(eventId, settings) {
  const events = readEvents();
  const event = events[eventId];
  if (!event) return null;

  event.settings = { ...event.settings, ...settings };
  events[eventId] = event;
  writeEvents(events);
  return event;
}

export function deleteEvent(eventId) {
  const events = readEvents();
  if (!events[eventId]) return false;
  delete events[eventId];
  writeEvents(events);
  return true;
}

export function getCheckinStorageKey(eventId) {
  return `qr_checkin_list_${eventId}`;
}

export function getCheckinCount(eventId) {
  try {
    const raw = localStorage.getItem(getCheckinStorageKey(eventId));
    const entries = raw ? JSON.parse(raw) : [];
    return Array.isArray(entries) ? entries.length : 0;
  } catch {
    return 0;
  }
}

export function clearCheckinList(eventId) {
  localStorage.removeItem(getCheckinStorageKey(eventId));
}

export function buildHostUrl(eventId, adminToken) {
  return `${window.location.origin}/event/${eventId}/host/${adminToken}`;
}
