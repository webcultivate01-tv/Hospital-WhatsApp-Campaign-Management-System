// Temporary front-end-only admin auth (replace with the backend /auth API later).
const KEY = 'hwcms_admin_session';
const PROFILE_KEY = 'hwcms_admin_profile';
const PW_KEY = 'hwcms_admin_pw';
const DEFAULT = { email: 'admin@gmail.com', password: 'admin123', name: 'Tejas Mehar' };

const profile = () => {
  try { return { name: DEFAULT.name, email: DEFAULT.email, ...JSON.parse(localStorage.getItem(PROFILE_KEY)) }; } catch { return { name: DEFAULT.name, email: DEFAULT.email }; }
};
const currentPassword = () => localStorage.getItem(PW_KEY) || DEFAULT.password;
export const SESSION_DAYS = 7;
const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000;
// Starts a new 7-day session on login; profile edits keep the original expiry.
const saveSession = (p, expiresAt = Date.now() + SESSION_MS) =>
  localStorage.setItem(KEY, JSON.stringify({ email: p.email, name: p.name, expiresAt }));

export function loginAdmin(email, password) {
  const p = profile();
  if (email.trim().toLowerCase() === p.email.toLowerCase() && password === currentPassword()) {
    saveSession(p);
    return true;
  }
  return false;
}
// Returns the logged-in admin, or null if there is none or the 7-day session has expired.
export const getAdmin = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!s) return null;
    if (!s.expiresAt || s.expiresAt <= Date.now()) { localStorage.removeItem(KEY); return null; }
    return s;
  } catch { return null; }
};
export const sessionExpiresAt = () => getAdmin()?.expiresAt ?? 0;
export const logoutAdmin = () => localStorage.removeItem(KEY);

// ---- Forgot-password (front-end simulation; swap for backend OTP endpoints later) ----
const DEMO_CODE = '123456';
export const adminEmail = () => profile().email;
export const requestResetCode = (email) => email.trim().toLowerCase() === profile().email.toLowerCase();
export const verifyResetCode = (code) => code === DEMO_CODE;
export const setAdminPassword = (pw) => localStorage.setItem(PW_KEY, pw);

// ---- My Account ----
export const getProfile = profile;
export function updateProfile({ name, email }) {
  const p = { name: name.trim(), email: email.trim() };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  saveSession(p, sessionExpiresAt() || undefined);
  window.dispatchEvent(new Event('hwcms-admin-updated'));
  return p;
}
export const checkPassword = (pw) => pw === currentPassword();
