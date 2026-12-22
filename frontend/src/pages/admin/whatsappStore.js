// Front-end-only store for WhatsApp API connections (localStorage). Swap for backend calls later.
const KEY = 'hwcms_wa_connections';

export const DEMO_HOSPITALS = [
  { id: 'h1', name: 'City Care Hospital' },
  { id: 'h2', name: 'Sunrise Multispeciality' },
  { id: 'h3', name: 'Lifeline Medical Centre' },
  { id: 'h4', name: 'Green Valley Hospital' },
  { id: 'h5', name: 'Apollo Heights Clinic' },
];

const SEED = [{
  id: 'wa1', name: 'Primary WhatsApp API', provider: 'meta', displayPhone: '+91 98765 43210',
  phoneNumberId: '109876543210987', businessAccountId: '204567891234567',
  accessToken: 'EAAGm0PX4ZCpsBO7xDemoTokenDemoTokenDemoToken', apiVersion: 'v20.0',
  verifyToken: 'hwcms_verify_2026', status: 'active', hospitalIds: ['h1', 'h2'],
  updatedAt: Date.now(),
}];

export const loadConnections = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) return s; } catch { /* ignore */ }
  return SEED;
};
export const saveConnections = (list) => localStorage.setItem(KEY, JSON.stringify(list));
export const newId = () => 'wa' + Math.random().toString(36).slice(2, 8);
export const maskToken = (t) => (t ? t.slice(0, 6) + '••••••••••••' + t.slice(-4) : '—');
