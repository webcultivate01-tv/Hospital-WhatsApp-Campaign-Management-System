// Admin auth + API client. Talks to the backend (/api/auth, /api/admins); the session token lives in localStorage.
const KEY = 'hwcms_admin_session';
export const SESSION_DAYS = 7;

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const write = (s) => localStorage.setItem(KEY, JSON.stringify(s));
const notify = () => window.dispatchEvent(new Event('hwcms-admin-updated'));

// ---- low-level request helper ----
// Resolves with the JSON body; rejects with an Error whose message is safe to show the user.
export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = `Bearer ${read()?.token ?? ''}`;
  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new Error('Cannot reach the server. Please check your connection.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth) { // session ended or the account was deactivated/deleted
    logoutAdmin();
    window.location.assign('/admin');
  }
  if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}

// ---- session ----
// Returns the logged-in admin ({ id, name, email, role, expiresAt, token }), or null if none / expired.
export const getAdmin = () => {
  const s = read();
  if (!s) return null;
  if (!s.expiresAt || s.expiresAt <= Date.now()) { localStorage.removeItem(KEY); return null; }
  return s;
};
export const sessionExpiresAt = () => getAdmin()?.expiresAt ?? 0;
export const logoutAdmin = () => localStorage.removeItem(KEY);

export async function loginAdmin(email, password) {
  const { token, admin } = await api('/auth/login', { method: 'POST', auth: false, body: { email, password } });
  write({ token, ...admin, expiresAt: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000 });
}

// Re-checks the session with the server (role / deactivation changes show up immediately).
export async function refreshAdmin() {
  const { admin } = await api('/auth/me');
  write({ ...read(), ...admin });
  notify();
}

// ---- forgot password (emailed 6-digit code) ----
let resetToken = null;
export const requestResetCode = (email) => api('/auth/forgot-password', { method: 'POST', auth: false, body: { email } });
export async function verifyResetCode(email, code) {
  ({ resetToken } = await api('/auth/verify-code', { method: 'POST', auth: false, body: { email, code } }));
}
export async function setAdminPassword(newPassword) {
  await api('/auth/reset-password', { method: 'POST', auth: false, body: { resetToken, newPassword } });
  resetToken = null;
}

// ---- My Account ----
export async function updateProfile({ name, email }) {
  const { admin } = await api('/auth/me', { method: 'PUT', body: { name, email } });
  write({ ...read(), ...admin });
  notify();
  return admin;
}
export async function changePassword(currentPassword, newPassword) {
  const data = await api('/auth/password', { method: 'PUT', body: { currentPassword, newPassword } });
  if (data.token) write({ ...read(), token: data.token }); // old token stops working after a password change
  return data;
}

// ---- Admin Management (Super Admin only) ----
export const listAdmins = ({ search = '', role = '', status = '' } = {}) => {
  const q = new URLSearchParams();
  if (search) q.set('search', search);
  if (role) q.set('role', role);
  if (status) q.set('status', status);
  return api(`/admins?${q}`).then((d) => d.admins);
};
export const createAdmin = (data) => api('/admins', { method: 'POST', body: data }).then((d) => d.admin);
export const editAdmin = (id, data) => api(`/admins/${id}`, { method: 'PUT', body: data }).then((d) => d.admin);
export const setAdminActive = (id, isActive) => api(`/admins/${id}/status`, { method: 'PATCH', body: { isActive } }).then((d) => d.admin);
export const resetAdminPassword = (id, newPassword) => api(`/admins/${id}/password`, { method: 'PUT', body: { newPassword } });
export const deleteAdmin = (id) => api(`/admins/${id}`, { method: 'DELETE' });

// ---- Hospital Management ----
export const listHospitals = ({ search = '', status = '', type = '' } = {}) => {
  const q = new URLSearchParams({ limit: '100' });
  if (search) q.set('search', search);
  if (status) q.set('status', status);
  if (type) q.set('type', type);
  return api(`/hospitals?${q}`).then((d) => d.hospitals);
};
export const getHospital = (id) => api(`/hospitals/${id}`).then((d) => d.hospital);
export const createHospital = (data) => api('/hospitals', { method: 'POST', body: data }).then((d) => d.hospital);
export const editHospital = (id, data) => api(`/hospitals/${id}`, { method: 'PUT', body: data }).then((d) => d.hospital);
export const setHospitalStatus = (id, status) => api(`/hospitals/${id}/status`, { method: 'PATCH', body: { status } }).then((d) => d.hospital);
export const setHospitalAdmins = (id, adminIds) => api(`/hospitals/${id}/admins`, { method: 'PUT', body: { adminIds } }).then((d) => d.hospital);
export const deleteHospital = (id) => api(`/hospitals/${id}`, { method: 'DELETE' });
