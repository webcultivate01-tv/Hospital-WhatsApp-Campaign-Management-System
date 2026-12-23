import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './icons.jsx';
import {
  getAdmin, listAdmins, listHospitals, createHospital, editHospital, setHospitalStatus, setHospitalAdmins, deleteHospital,
} from './adminAuth.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[0-9\s-]{7,15}$/;
const TYPES = {
  government: 'Government', private: 'Private', trust: 'Trust', clinic: 'Clinic', multi_speciality: 'Multi-speciality', other: 'Other',
};
const STATUSES = { active: 'Active', inactive: 'Inactive', suspended: 'Suspended' };
const BADGE = { active: 'ok', inactive: 'off', suspended: 'warn' };
const EMPTY = {
  name: '', type: 'private', registrationNumber: '', establishedYear: '', bedCount: '', specialities: '', description: '',
  email: '', phone: '', alternatePhone: '', website: '',
  addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', country: 'India',
  contactPersonName: '', contactPersonPhone: '', contactPersonEmail: '', status: 'active', notes: '',
};

function Modal({ children, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="wa-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-dialog am-dialog hm-dialog" role="dialog" aria-modal="true">{children}</div>
    </div>
  );
}

function HospitalForm({ hospital, canAssign, onSaved, onClose }) {
  const [f, setF] = useState(hospital ? {
    ...EMPTY, ...Object.fromEntries(Object.entries(hospital).map(([k, v]) => [k, v ?? ''])),
    specialities: (hospital.specialities || []).join(', '),
  } : EMPTY);
  const [adminIds, setAdminIds] = useState(hospital ? hospital.admins.map((a) => a.id) : []);
  const [allAdmins, setAllAdmins] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };

  useEffect(() => { if (canAssign) listAdmins({ status: 'active' }).then(setAllAdmins).catch(() => {}); }, [canAssign]);

  const field = (k, label, props = {}, cls = '') => (
    <div className={`wa-field ${cls}`}><label htmlFor={`hm-${k}`}>{label}</label>
      <input id={`hm-${k}`} className="wa-input" value={f[k]} onChange={set(k)} {...props} /></div>
  );

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Hospital name is required.');
    if (!EMAIL_RE.test(f.email.trim())) return setErr('Please enter a valid hospital email.');
    if (!PHONE_RE.test(f.phone.trim())) return setErr('Please enter a valid phone number.');
    if (!f.addressLine1.trim() || !f.city.trim() || !f.state.trim()) return setErr('Address, city and state are required.');
    if (!f.pincode.trim()) return setErr('Pincode is required.');
    const body = { ...f, specialities: f.specialities.split(',').map((s) => s.trim()).filter(Boolean) };
    if (canAssign) body.adminIds = adminIds;
    setBusy(true);
    try {
      const saved = hospital ? await editHospital(hospital.id, body) : await createHospital(body);
      if (hospital && canAssign) await setHospitalAdmins(hospital.id, adminIds);
      onSaved(saved, hospital ? 'Hospital updated.' : 'Hospital added.');
    } catch (e2) { setErr(e2.message); setBusy(false); }
  };

  const toggleAdmin = (id) => setAdminIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <form onSubmit={submit} noValidate className="hm-form">
      <div className="hm-head">
        <h3>{hospital ? 'Edit hospital' : 'Add hospital'}</h3>
        <button type="button" className="hm-close" onClick={onClose} aria-label="Close" title="Close"><Icon name="close" size={20} /></button>
      </div>
      <div className="hm-body">
      {err && <div className="login-error" role="alert">{err}</div>}

      <div className="hm-sub" style={{ marginTop: 4 }}>Hospital details</div>
      <div className="hm-grid">
        {field('name', 'Hospital name', { autoFocus: true }, 'full')}
        <div className="wa-field"><label htmlFor="hm-code">Hospital ID</label>
          <input id="hm-code" className="wa-input" value={hospital ? hospital.code : ''} placeholder="Generated automatically" disabled readOnly /></div>
        <div className="wa-field"><label htmlFor="hm-type">Type</label>
          <select id="hm-type" className="wa-input" value={f.type} onChange={set('type')}>
            {Object.entries(TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select></div>
        {field('registrationNumber', 'Registration / licence no.')}
        {field('establishedYear', 'Established year', { type: 'number', placeholder: 'e.g. 2005' })}
        {field('bedCount', 'Number of beds', { type: 'number', min: 0 })}
        <div className="wa-field"><label htmlFor="hm-status">Status</label>
          <select id="hm-status" className="wa-input" value={f.status} onChange={set('status')}>
            {Object.entries(STATUSES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select></div>
        {field('specialities', 'Specialities', { placeholder: 'Cardiology, Orthopedics, …' }, 'full')}
        <div className="wa-field full"><label htmlFor="hm-description">Description</label>
          <textarea id="hm-description" className="wa-input" value={f.description} onChange={set('description')} /></div>
      </div>

      <div className="hm-sub">Contact</div>
      <div className="hm-grid">
        {field('email', 'Hospital email', { type: 'email' })}
        {field('phone', 'Phone number')}
        {field('alternatePhone', 'Alternate phone')}
        {field('website', 'Website', { placeholder: 'https://' })}
      </div>

      <div className="hm-sub">Address</div>
      <div className="hm-grid">
        {field('addressLine1', 'Address line 1', {}, 'full')}
        {field('addressLine2', 'Address line 2', {}, 'full')}
        {field('city', 'City')}
        {field('state', 'State')}
        {field('pincode', 'Pincode')}
        {field('country', 'Country')}
      </div>

      <div className="hm-sub">Contact person</div>
      <div className="hm-grid">
        {field('contactPersonName', 'Name', {}, 'full')}
        {field('contactPersonPhone', 'Phone')}
        {field('contactPersonEmail', 'Email', { type: 'email' })}
      </div>

      {canAssign && (
        <>
          <div className="hm-sub">Admins with access</div>
          <div className="wa-field hm-checks">
            {allAdmins.map((a) => (
              <label key={a.id}><input type="checkbox" checked={adminIds.includes(a.id)} onChange={() => toggleAdmin(a.id)} /> {a.name}</label>
            ))}
            {allAdmins.length === 0 && <small>No active admins.</small>}
          </div>
          <small>Super Admins can always open every hospital.</small>
        </>
      )}

      <div className="wa-field"><label htmlFor="hm-notes">Internal notes</label>
        <textarea id="hm-notes" className="wa-input" value={f.notes} onChange={set('notes')} /></div>
      </div>

      <div className="wa-actions hm-foot">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary wa-add" disabled={busy}>{busy ? 'Saving…' : hospital ? 'Save changes' : 'Add hospital'}</button>
      </div>
    </form>
  );
}

function ConfirmDelete({ hospital, onDone, onClose }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try { await deleteHospital(hospital.id); onDone(`${hospital.name} was deleted.`); }
    catch (e) { setErr(e.message); setBusy(false); }
  };
  return (
    <>
      <h3>Delete hospital?</h3>
      <p><b>{hospital.name}</b> ({hospital.code}) will be permanently deleted. To keep the record, mark it inactive instead.</p>
      {err && <div className="login-error" role="alert" style={{ marginTop: 12 }}>{err}</div>}
      <div className="wa-actions">
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn-primary wa-add wa-danger" onClick={go} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button>
      </div>
    </>
  );
}

export default function HospitalManagement() {
  const navigate = useNavigate();
  const me = getAdmin();
  const isSuper = me.role === 'super_admin';
  const canWrite = me.role !== 'viewer';
  const [hospitals, setHospitals] = useState([]);
  const [total, setTotal] = useState({ all: 0, active: 0, other: 0 });
  const [filters, setFilters] = useState({ search: '', type: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null); // { type: 'form' | 'delete', hospital? }

  const load = useCallback(async () => {
    try {
      const [rows, all] = await Promise.all([listHospitals(filters), listHospitals()]);
      setHospitals(rows);
      const active = all.filter((h) => h.status === 'active').length;
      setTotal({ all: all.length, active, other: all.length - active });
      setError('');
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(load, filters.search ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, filters.search]);

  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); }, [toast]);

  const done = (text) => { setModal(null); setToast({ ok: true, text }); load(); };
  const toggle = async (h) => {
    const next = h.status === 'active' ? 'inactive' : 'active';
    try { await setHospitalStatus(h.id, next); setToast({ ok: true, text: `${h.name} marked ${next}.` }); load(); }
    catch (e) { setToast({ text: e.message }); }
  };
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const filtered = filters.search || filters.type || filters.status;

  return (
    <div className="set-page am-page">
      <h1 className="page-title">Hospital Management</h1>
      <p className="page-sub">Add hospitals, keep their details up to date, and choose which admins can open them.</p>

      <section className="set-section">
        <div className="set-head">
          <div className="acc-ico"><Icon name="hospital" size={20} /></div>
          <div><h3>Hospitals</h3><p>{isSuper ? 'You can see every hospital.' : 'You can see the hospitals assigned to you.'}</p></div>
          {canWrite && <button className="btn-primary wa-add" onClick={() => setModal({ type: 'form' })}><Icon name="plus" size={16} /> Add hospital</button>}
        </div>

        <div className="wa-stats">
          <div><b>{total.all}</b><span>Total hospitals</span></div>
          <div><b>{total.active}</b><span>Active</span></div>
          <div><b>{total.other}</b><span>Inactive / suspended</span></div>
        </div>

        {toast && <div className={toast.ok ? 'login-info acc-ok' : 'login-error'} role="status" style={{ marginBottom: 14 }}>{toast.text}</div>}
        {error && <div className="login-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}

        <div className="am-filters hm-filters">
          <div className="am-search"><Icon name="search" size={16} />
            <input className="wa-input" placeholder="Search by name, code, email, phone or city" value={filters.search} onChange={setF('search')} aria-label="Search hospitals" /></div>
          <select className="wa-input" value={filters.type} onChange={setF('type')} aria-label="Filter by type">
            <option value="">All types</option>
            {Object.entries(TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <select className="wa-input" value={filters.status} onChange={setF('status')} aria-label="Filter by status">
            <option value="">All statuses</option>
            {Object.entries(STATUSES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>

        <div className="am-table-wrap">
          <table className="am-table">
            <thead><tr><th className="am-no">No</th><th>Hospital</th><th>Contact</th><th>Location</th><th>Type</th><th>Status</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {loading && <tr><td colSpan="7" className="am-empty">Loading…</td></tr>}
              {!loading && hospitals.length === 0 && (
                <tr><td colSpan="7" className="am-empty">{filtered ? 'No hospitals match your filters.' : 'No hospitals yet.'}</td></tr>
              )}
              {hospitals.map((h, i) => (
                <tr key={h.id} className={'hm-row ' + (h.status === 'active' ? '' : 'off')} tabIndex={0} title="View details"
                  onClick={() => navigate(`/admin/hospital-management/${h.id}`)}
                  onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && navigate(`/admin/hospital-management/${h.id}`)}>
                  <td className="am-no">{i + 1}</td>
                  <td className="am-name"><b>{h.name}</b><span>{h.code}{h.admins.length ? ` · ${h.admins.length} admin${h.admins.length > 1 ? 's' : ''}` : ''}</span></td>
                  <td className="am-name"><b style={{ fontWeight: 500 }}>{h.phone}</b><span>{h.email}</span></td>
                  <td className="am-muted">{h.city}, {h.state}</td>
                  <td><span className="am-role admin">{TYPES[h.type]}</span></td>
                  <td><span className={'wa-badge ' + BADGE[h.status]}>{STATUSES[h.status]}</span></td>
                  <td>
                    {canWrite && (
                      <div className="am-actions" onClick={(e) => e.stopPropagation()}>
                        <button className="am-icon" aria-label={`Edit ${h.name}`} title="Edit" onClick={() => setModal({ type: 'form', hospital: h })}><Icon name="edit" size={16} /></button>
                        <button className={'am-icon ' + (h.status === 'active' ? 'warn' : 'good')} aria-label={`Toggle status of ${h.name}`}
                          title={h.status === 'active' ? 'Mark inactive' : 'Mark active'} onClick={() => toggle(h)}><Icon name="power" size={16} /></button>
                        {isSuper && <button className="am-icon danger" aria-label={`Delete ${h.name}`} title="Delete" onClick={() => setModal({ type: 'delete', hospital: h })}><Icon name="trash" size={16} /></button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <Modal onClose={() => setModal(null)}>
          {modal.type === 'form' && <HospitalForm hospital={modal.hospital} canAssign={isSuper} onClose={() => setModal(null)} onSaved={(_, text) => done(text)} />}
          {modal.type === 'delete' && <ConfirmDelete hospital={modal.hospital} onClose={() => setModal(null)} onDone={done} />}
        </Modal>
      )}
    </div>
  );
}
