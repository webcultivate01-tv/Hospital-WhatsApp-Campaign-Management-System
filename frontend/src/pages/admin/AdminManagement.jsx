import { useCallback, useEffect, useState } from 'react';
import Icon from './icons.jsx';
import {
  getAdmin, listAdmins, createAdmin, editAdmin, setAdminActive, resetAdminPassword, deleteAdmin,
} from './adminAuth.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = {
  super_admin: { label: 'Super Admin', hint: 'Full access, and can manage other admins.' },
  admin: { label: 'Admin', hint: 'Full access to all modules. Cannot manage admins.' },
  viewer: { label: 'Viewer', hint: 'Read-only access.' },
};
const EMPTY = { name: '', email: '', role: 'admin', password: '' };

const when = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never');

function Modal({ children, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="wa-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-dialog am-dialog" role="dialog" aria-modal="true">
        <button type="button" className="am-close" onClick={onClose} aria-label="Close" title="Close"><Icon name="close" size={20} /></button>
        {children}
      </div>
    </div>
  );
}

function PasswordInput({ id, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="wa-secret">
      <input id={id} className="wa-input" type={show ? 'text' : 'password'} value={value} onChange={onChange}
        placeholder={placeholder} autoComplete="new-password" />
      <button type="button" className="eye" onClick={() => setShow(!show)} aria-label="Toggle password visibility">
        <Icon name={show ? 'eyeoff' : 'eye'} size={18} />
      </button>
    </div>
  );
}

// Add (no `admin`) or edit an admin.
function AdminForm({ admin, isSelf, onSaved, onClose }) {
  const [f, setF] = useState(admin ? { name: admin.name, email: admin.email, role: admin.role, password: '' } : EMPTY);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Name is required.');
    if (!EMAIL_RE.test(f.email.trim())) return setErr('Please enter a valid email address.');
    if (!admin && f.password.length < 8) return setErr('Password must be at least 8 characters.');
    setBusy(true);
    try {
      const saved = admin
        ? await editAdmin(admin.id, { name: f.name, email: f.email, role: f.role })
        : await createAdmin({ name: f.name, email: f.email, role: f.role, password: f.password });
      onSaved(saved, admin ? 'Admin updated.' : 'Admin added.');
    } catch (e2) { setErr(e2.message); setBusy(false); }
  };

  return (
    <form onSubmit={submit} noValidate>
      <h3>{admin ? 'Edit admin' : 'Add admin'}</h3>
      {err && <div className="login-error" role="alert">{err}</div>}
      <div className="wa-field"><label htmlFor="am-name">Full name</label>
        <input id="am-name" className="wa-input" value={f.name} onChange={set('name')} autoFocus /></div>
      <div className="wa-field"><label htmlFor="am-email">Email address</label>
        <input id="am-email" className="wa-input" type="email" value={f.email} onChange={set('email')} /></div>
      <div className="wa-field"><label htmlFor="am-role">Role</label>
        <select id="am-role" className="wa-input" value={f.role} onChange={set('role')} disabled={isSelf}>
          {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
        </select>
        <small>{isSelf ? 'You cannot change your own role.' : ROLES[f.role].hint}</small></div>
      {!admin && (
        <div className="wa-field"><label htmlFor="am-pw">Password</label>
          <PasswordInput id="am-pw" value={f.password} onChange={set('password')} placeholder="At least 8 characters" />
          <small>Share this with the new admin. They can change it in My Account.</small></div>
      )}
      <div className="wa-actions">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary wa-add" disabled={busy}>{busy ? 'Saving…' : admin ? 'Save changes' : 'Add admin'}</button>
      </div>
    </form>
  );
}

function ResetPassword({ admin, onDone, onClose }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (pw.length < 8) return setErr('Password must be at least 8 characters.');
    setBusy(true);
    try { await resetAdminPassword(admin.id, pw); onDone(`Password updated for ${admin.name}.`); }
    catch (e2) { setErr(e2.message); setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate>
      <h3>Reset password</h3>
      <p>Set a new password for <b>{admin.name}</b>. Share it with them securely.</p>
      {err && <div className="login-error" role="alert">{err}</div>}
      <div className="wa-field"><label htmlFor="am-newpw">New password</label>
        <PasswordInput id="am-newpw" value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} placeholder="At least 8 characters" /></div>
      <div className="wa-actions">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary wa-add" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
      </div>
    </form>
  );
}

function ConfirmDelete({ admin, onDone, onClose }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try { await deleteAdmin(admin.id); onDone(`${admin.name} was deleted.`); }
    catch (e) { setErr(e.message); setBusy(false); }
  };
  return (
    <>
      <h3>Delete admin?</h3>
      <p><b>{admin.name}</b> ({admin.email}) will be permanently deleted and signed out. To keep the record, deactivate the account instead.</p>
      {err && <div className="login-error" role="alert" style={{ marginTop: 12 }}>{err}</div>}
      <div className="wa-actions">
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn-primary wa-add wa-danger" onClick={go} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button>
      </div>
    </>
  );
}

export default function AdminManagement() {
  const me = getAdmin();
  const [admins, setAdmins] = useState([]);
  const [total, setTotal] = useState({ all: 0, active: 0, inactive: 0 });
  const [filters, setFilters] = useState({ search: '', role: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null); // { type: 'form' | 'password' | 'delete', admin? }

  const load = useCallback(async () => {
    try {
      const [rows, all] = await Promise.all([listAdmins(filters), listAdmins()]);
      setAdmins(rows);
      const active = all.filter((a) => a.isActive).length;
      setTotal({ all: all.length, active, inactive: all.length - active });
      setError('');
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, [filters]);

  // Reload from the database whenever a filter changes (search is debounced).
  useEffect(() => {
    const t = setTimeout(load, filters.search ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, filters.search]);

  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); }, [toast]);

  const done = (text) => { setModal(null); setToast({ ok: true, text }); load(); };
  const toggle = async (a) => {
    try { await setAdminActive(a.id, !a.isActive); setToast({ ok: true, text: `${a.name} ${a.isActive ? 'deactivated' : 'activated'}.` }); load(); }
    catch (e) { setToast({ text: e.message }); }
  };
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const filtered = filters.search || filters.role || filters.status;

  return (
    <div className="set-page am-page">
      <h1 className="page-title">Admin Management</h1>
      <p className="page-sub">Add admins, assign roles, and control who can sign in.</p>

      <section className="set-section">
        <div className="set-head">
          <div className="acc-ico"><Icon name="shield" size={20} /></div>
          <div><h3>Admin accounts</h3><p>Only Super Admins can see and manage this page.</p></div>
          <button className="btn-primary wa-add" onClick={() => setModal({ type: 'form' })}><Icon name="plus" size={16} /> Add admin</button>
        </div>

        <div className="wa-stats">
          <div><b>{total.all}</b><span>Total admins</span></div>
          <div><b>{total.active}</b><span>Active</span></div>
          <div><b>{total.inactive}</b><span>Deactivated</span></div>
        </div>

        {toast && <div className={toast.ok ? 'login-info acc-ok' : 'login-error'} role="status" style={{ marginBottom: 14 }}>{toast.text}</div>}
        {error && <div className="login-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}

        <div className="am-filters">
          <div className="am-search"><Icon name="search" size={16} />
            <input className="wa-input" placeholder="Search by name or email" value={filters.search} onChange={setF('search')} aria-label="Search admins" /></div>
          <select className="wa-input" value={filters.role} onChange={setF('role')} aria-label="Filter by role">
            <option value="">All roles</option>
            {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
          </select>
          <select className="wa-input" value={filters.status} onChange={setF('status')} aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Deactivated</option>
          </select>
        </div>

        <div className="am-table-wrap">
          <table className="am-table">
            <thead><tr><th className="am-no">No</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last login</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {loading && <tr><td colSpan="7" className="am-empty">Loading…</td></tr>}
              {!loading && admins.length === 0 && (
                <tr><td colSpan="7" className="am-empty">{filtered ? 'No admins match your filters.' : 'No admins yet.'}</td></tr>
              )}
              {admins.map((a, i) => {
                const self = a.id === me.id;
                return (
                  <tr key={a.id} className={a.isActive ? '' : 'off'}>
                    <td className="am-no">{i + 1}</td>
                    <td className="am-name"><b>{a.name}</b>{self && <em className="am-you">You</em>}{a.createdByName && <span>Added by {a.createdByName}</span>}</td>
                    <td className="am-muted">{a.email}</td>
                    <td><span className={`am-role ${a.role}`}>{ROLES[a.role].label}</span></td>
                    <td><span className={'wa-badge ' + (a.isActive ? 'ok' : 'off')}>{a.isActive ? 'Active' : 'Deactivated'}</span></td>
                    <td className="am-muted">{when(a.lastLoginAt)}</td>
                    <td>
                      <div className="am-actions">
                        <button className="am-icon" aria-label={`Edit ${a.name}`} title="Edit" onClick={() => setModal({ type: 'form', admin: a })}><Icon name="edit" size={16} /></button>
                        <button className="am-icon" aria-label={`Reset password for ${a.name}`} title={self ? 'Use My Account to change your password' : 'Reset password'} disabled={self} onClick={() => setModal({ type: 'password', admin: a })}><Icon name="key" size={16} /></button>
                        <button className={'am-icon ' + (a.isActive ? 'warn' : 'good')} aria-label={`${a.isActive ? 'Deactivate' : 'Activate'} ${a.name}`}
                          title={self ? 'You cannot deactivate yourself' : a.isActive ? 'Deactivate' : 'Activate'} disabled={self} onClick={() => toggle(a)}><Icon name="power" size={16} /></button>
                        <button className="am-icon danger" aria-label={`Delete ${a.name}`} title={self ? 'You cannot delete yourself' : 'Delete'} disabled={self} onClick={() => setModal({ type: 'delete', admin: a })}><Icon name="trash" size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <Modal onClose={() => setModal(null)}>
          {modal.type === 'form' && (
            <AdminForm admin={modal.admin} isSelf={modal.admin?.id === me.id} onClose={() => setModal(null)} onSaved={(_, text) => done(text)} />
          )}
          {modal.type === 'password' && <ResetPassword admin={modal.admin} onClose={() => setModal(null)} onDone={done} />}
          {modal.type === 'delete' && <ConfirmDelete admin={modal.admin} onClose={() => setModal(null)} onDone={done} />}
        </Modal>
      )}
    </div>
  );
}
