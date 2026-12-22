import { useState } from 'react';
import Icon from './icons.jsx';
import { DEMO_HOSPITALS, loadConnections, saveConnections, newId, maskToken } from './whatsappStore.js';

const EMPTY = {
  name: '', provider: 'meta', displayPhone: '', phoneNumberId: '', businessAccountId: '',
  accessToken: '', apiVersion: 'v20.0', verifyToken: '', status: 'inactive', hospitalIds: [],
};
const PROVIDERS = { meta: 'Meta WhatsApp Cloud API', twilio: 'Twilio', gupshup: 'Gupshup', other: 'Other provider' };
const hospName = (id) => DEMO_HOSPITALS.find((h) => h.id === id)?.name ?? id;

function Toggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={'wa-switch' + (on ? ' on' : '')} onClick={onChange}>
      <i />
    </button>
  );
}

function Field({ label, hint, children }) {
  return <div className="wa-field"><label>{label}</label>{children}{hint && <small>{hint}</small>}</div>;
}

function ConnectionForm({ initial, usedBy, onSave, onCancel }) {
  const [f, setF] = useState(initial);
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
  const toggleHosp = (id) => setF({ ...f, hospitalIds: f.hospitalIds.includes(id) ? f.hospitalIds.filter((x) => x !== id) : [...f.hospitalIds, id] });

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Connection name is required.');
    if (!f.phoneNumberId.trim()) return setErr('Phone Number ID is required.');
    if (!f.businessAccountId.trim()) return setErr('WhatsApp Business Account ID is required.');
    if (!f.accessToken.trim()) return setErr('Access token is required.');
    onSave(f);
  };

  return (
    <form className="wa-form" onSubmit={submit} noValidate>
      <h3>{initial.id ? 'Edit WhatsApp API' : 'Add WhatsApp API'}</h3>
      {err && <div className="login-error" role="alert">{err}</div>}
      <div className="wa-cols">
        <Field label="Connection name"><input className="wa-input" value={f.name} onChange={set('name')} placeholder="e.g. Primary WhatsApp API" /></Field>
        <Field label="Provider">
          <select className="wa-input" value={f.provider} onChange={set('provider')}>
            {Object.entries(PROVIDERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Display phone number"><input className="wa-input" value={f.displayPhone} onChange={set('displayPhone')} placeholder="+91 98765 43210" /></Field>
        <Field label="API version"><input className="wa-input" value={f.apiVersion} onChange={set('apiVersion')} placeholder="v20.0" /></Field>
        <Field label="Phone Number ID"><input className="wa-input" value={f.phoneNumberId} onChange={set('phoneNumberId')} placeholder="From Meta developer dashboard" /></Field>
        <Field label="WhatsApp Business Account ID"><input className="wa-input" value={f.businessAccountId} onChange={set('businessAccountId')} /></Field>
        <Field label="Access token" hint="Stored encrypted on the server. Leave as-is to keep the current token.">
          <div className="wa-secret">
            <input className="wa-input" type={show ? 'text' : 'password'} value={f.accessToken} onChange={set('accessToken')} autoComplete="off" />
            <button type="button" className="eye" onClick={() => setShow(!show)} aria-label="Toggle token visibility"><Icon name={show ? 'eyeoff' : 'eye'} size={18} /></button>
          </div>
        </Field>
        <Field label="Webhook verify token"><input className="wa-input" value={f.verifyToken} onChange={set('verifyToken')} placeholder="Any secret string you set in Meta" /></Field>
      </div>
      <Field label="Webhook callback URL" hint="Paste this URL in your WhatsApp provider's webhook settings.">
        <input className="wa-input" readOnly value={`${window.location.origin}/api/whatsapp/webhook/${f.id || '<connection-id>'}`} />
      </Field>

      <div className="wa-field">
        <label>Hospitals using this API <span className="wa-count">{f.hospitalIds.length} selected</span></label>
        <div className="wa-hosp">
          {DEMO_HOSPITALS.map((h) => {
            const other = usedBy[h.id];
            return (
              <label key={h.id} className={'wa-chip' + (f.hospitalIds.includes(h.id) ? ' on' : '')}>
                <input type="checkbox" checked={f.hospitalIds.includes(h.id)} onChange={() => toggleHosp(h.id)} />
                {h.name}{other && !f.hospitalIds.includes(h.id) && <em>currently on “{other}”</em>}
              </label>
            );
          })}
        </div>
      </div>

      <div className="wa-statusrow">
        <Toggle on={f.status === 'active'} label="Active" onChange={() => setF({ ...f, status: f.status === 'active' ? 'inactive' : 'active' })} />
        <span>{f.status === 'active' ? 'Active — hospitals can send messages' : 'Inactive — sending is paused'}</span>
      </div>

      <div className="acc-actions">
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">{initial.id ? 'Save changes' : 'Add connection'}</button>
      </div>
    </form>
  );
}

function ConnectionCard({ c, onEdit, onToggle, onDelete, onTest, testing }) {
  const active = c.status === 'active';
  return (
    <div className={'wa-card' + (active ? '' : ' off')}>
      <div className="wa-card-head">
        <div className="wa-logo"><Icon name="chat" size={22} /></div>
        <div className="wa-title">
          <h4>{c.name}</h4>
          <span>{PROVIDERS[c.provider]} · {c.displayPhone || 'No number'}</span>
        </div>
        <span className={'wa-badge ' + (active ? 'ok' : 'off')}>{active ? 'Active' : 'Inactive'}</span>
        <Toggle on={active} label={active ? 'Deactivate' : 'Activate'} onChange={onToggle} />
      </div>
      <dl className="wa-meta">
        <div><dt>Phone Number ID</dt><dd>{c.phoneNumberId}</dd></div>
        <div><dt>Business Account ID</dt><dd>{c.businessAccountId}</dd></div>
        <div><dt>Access token</dt><dd>{maskToken(c.accessToken)}</dd></div>
        <div><dt>API version</dt><dd>{c.apiVersion || '—'}</dd></div>
      </dl>
      <div className="wa-hosp-list">
        <span>Hospitals ({c.hospitalIds.length})</span>
        {c.hospitalIds.length ? c.hospitalIds.map((id) => <b key={id}>{hospName(id)}</b>) : <em>None assigned</em>}
      </div>
      {testing && <div className={'wa-test ' + testing.ok}>{testing.text}</div>}
      <div className="wa-actions">
        <button className="btn-ghost" onClick={onTest}>Test connection</button>
        <button className="btn-ghost" onClick={onEdit}>Edit / Change</button>
        <button className="btn-ghost danger" onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}

export default function AdminSettings() {
  const [list, setList] = useState(loadConnections);
  const [editing, setEditing] = useState(null); // null | form object
  const [tests, setTests] = useState({});
  const [confirmId, setConfirmId] = useState(null);

  const commit = (next) => { setList(next); saveConnections(next); };
  const usedBy = (exceptId) => Object.fromEntries(
    list.filter((c) => c.id !== exceptId).flatMap((c) => c.hospitalIds.map((h) => [h, c.name])));

  const save = (f) => {
    // a hospital belongs to one API only: remove it from other connections
    const id = f.id || newId();
    const cleaned = list.map((c) => c.id === id ? c : { ...c, hospitalIds: c.hospitalIds.filter((h) => !f.hospitalIds.includes(h)) });
    const rec = { ...f, id, updatedAt: Date.now() };
    commit(f.id ? cleaned.map((c) => (c.id === id ? rec : c)) : [...cleaned, rec]);
    setEditing(null);
  };
  const toggle = (id) => commit(list.map((c) => c.id === id ? { ...c, status: c.status === 'active' ? 'inactive' : 'active' } : c));
  const remove = (id) => { commit(list.filter((c) => c.id !== id)); setConfirmId(null); };
  const test = (c) => {
    setTests((t) => ({ ...t, [c.id]: { ok: 'run', text: 'Testing connection…' } }));
    setTimeout(() => setTests((t) => ({ ...t, [c.id]: c.accessToken && c.phoneNumberId
      ? { ok: 'pass', text: 'Connection looks good (simulated — real check needs the backend).' }
      : { ok: 'fail', text: 'Missing credentials.' } })), 900);
  };

  const activeCount = list.filter((c) => c.status === 'active').length;
  const assigned = new Set(list.flatMap((c) => c.hospitalIds)).size;

  return (
    <div className="set-page wide-page">
      <h1 className="page-title">Settings</h1>
      <p className="page-sub">Manage the WhatsApp API connections that hospitals use to send messages.</p>

      <section className="set-section">
        <div className="set-head">
          <div className="acc-ico"><Icon name="chat" size={20} /></div>
          <div>
            <h3>WhatsApp API</h3>
            <p>Add the API once here and assign hospitals — they send under it. Activate, deactivate or change it any time.</p>
          </div>
          {!editing && <button className="btn-primary wa-add" onClick={() => setEditing({ ...EMPTY })}>+ Add WhatsApp API</button>}
        </div>

        <div className="wa-stats">
          <div><b>{list.length}</b><span>Connections</span></div>
          <div><b>{activeCount}</b><span>Active</span></div>
          <div><b>{assigned}/{DEMO_HOSPITALS.length}</b><span>Hospitals covered</span></div>
        </div>

        {editing && <ConnectionForm initial={editing} usedBy={usedBy(editing.id)} onSave={save} onCancel={() => setEditing(null)} />}

        {!editing && (list.length ? (
          <div className="wa-list">
            {list.map((c) => (
              <ConnectionCard key={c.id} c={c} testing={tests[c.id]}
                onEdit={() => setEditing({ ...c })} onToggle={() => toggle(c.id)}
                onDelete={() => setConfirmId(c.id)} onTest={() => test(c)} />
            ))}
          </div>
        ) : <p className="empty">No WhatsApp API added yet. Click “Add WhatsApp API” to start.</p>)}
      </section>

      {confirmId && (
        <div className="wa-modal" onClick={() => setConfirmId(null)}>
          <div className="wa-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>Delete this connection?</h3>
            <p>Hospitals assigned to “{list.find((c) => c.id === confirmId)?.name}” will stop sending WhatsApp messages until you assign another API.</p>
            <div className="acc-actions">
              <button className="btn-ghost" onClick={() => setConfirmId(null)}>Cancel</button>
              <button className="btn-primary wa-danger" onClick={() => remove(confirmId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
