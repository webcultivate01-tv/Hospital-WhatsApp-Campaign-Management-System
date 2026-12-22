import { useState } from 'react';
import Icon from './icons.jsx';
import {
  getAdmin, updateProfile, changePassword, setAdminPassword, requestResetCode, verifyResetCode,
} from './adminAuth.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const maskEmail = (e) => e.replace(/^(.).*(@.*)$/, '$1•••••$2');

function strength(pw) {
  let n = 0;
  if (pw.length >= 8) n++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) n++;
  if (/\d/.test(pw)) n++;
  if (/[^A-Za-z0-9]/.test(pw)) n++;
  return pw ? Math.max(1, n) : 0;
}
const LEVELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];

function Meter({ pw }) {
  const n = strength(pw);
  return (
    <div className={`meter lv${n}`}>
      <div className="meter-bars">{[1, 2, 3, 4].map((i) => <i key={i} className={i <= n ? 'on' : ''} />)}</div>
      <span>{LEVELS[n] || 'Strength'}</span>
    </div>
  );
}

function CardHead({ icon, title, sub }) {
  return (
    <div className="acc-head">
      <div className="acc-ico"><Icon name={icon} size={20} /></div>
      <div><h3>{title}</h3><p>{sub}</p></div>
    </div>
  );
}

function Msg({ m }) {
  if (!m) return null;
  return <div className={m.ok ? 'login-info acc-ok' : 'login-error'} role="alert">{m.text}</div>;
}

function PwField({ id, label, value, onChange, placeholder, show, toggle }) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <div className="field">
        <Icon name="lock" size={18} />
        <input id={id} type={show ? 'text' : 'password'} placeholder={placeholder} value={value} onChange={onChange} autoComplete="off" />
        <button type="button" className="eye" onClick={toggle} aria-label="Toggle password visibility">
          <Icon name={show ? 'eyeoff' : 'eye'} size={18} />
        </button>
      </div>
    </>
  );
}

function ProfileCard() {
  const initial = getAdmin();
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [msg, setMsg] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setMsg({ text: 'Name is required.' });
    if (!EMAIL_RE.test(email.trim())) return setMsg({ text: 'Please enter a valid email address.' });
    try {
      await updateProfile({ name, email });
      setMsg({ ok: true, text: 'Profile updated successfully.' });
    } catch (err) { setMsg({ text: err.message }); }
  };
  const clear = (set) => (e) => { set(e.target.value); setMsg(null); };

  return (
    <form className="acc-card" onSubmit={save} noValidate>
      <CardHead icon="user" title="Profile details" sub="Update the name and email shown on your admin account." />
      <Msg m={msg} />
      <label htmlFor="acc-name">Full name</label>
      <div className="field"><Icon name="user" size={18} /><input id="acc-name" value={name} onChange={clear(setName)} /></div>
      <label htmlFor="acc-email">Email address</label>
      <div className="field"><Icon name="mail" size={18} /><input id="acc-email" type="email" value={email} onChange={clear(setEmail)} /></div>
      <div className="acc-actions"><button type="submit" className="btn-primary">Save changes</button></div>
    </form>
  );
}

function PasswordCard() {
  // mode: known (enter current password) | forgot (verify by emailed code)
  const [mode, setMode] = useState('known');
  const [verified, setVerified] = useState(false);
  const [sent, setSent] = useState(false);
  const [cur, setCur] = useState('');
  const [code, setCode] = useState('');
  const [pw1, setPw1] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState(null);
  const toggle = () => setShow((s) => !s);
  const clear = (set) => (e) => { set(e.target.value); setMsg(null); };

  const switchMode = (m) => { setMode(m); setVerified(false); setSent(false); setCur(''); setCode(''); setMsg(null); };

  const myEmail = getAdmin().email;
  const sendCode = async () => {
    try {
      await requestResetCode(myEmail); // the backend emails a one-time code
      setSent(true);
      setMsg({ ok: true, text: `We've sent a 6-digit verification code to ${maskEmail(myEmail)}.` });
    } catch (err) { setMsg({ text: err.message }); }
  };
  const verify = async () => {
    try { await verifyResetCode(myEmail, code); setVerified(true); setMsg(null); }
    catch (err) { setMsg({ text: err.message }); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (mode === 'known' && !cur) return setMsg({ text: 'Please enter your current password.' });
    if (mode === 'forgot' && !verified) return setMsg({ text: 'Please verify your email code first.' });
    if (pw1.length < 8) return setMsg({ text: 'New password must be at least 8 characters.' });
    if (pw1 !== pw2) return setMsg({ text: 'Passwords do not match.' });
    if (mode === 'known' && pw1 === cur) return setMsg({ text: 'New password must be different from the current one.' });
    try {
      if (mode === 'known') await changePassword(cur, pw1);
      else await setAdminPassword(pw1);
      switchMode('known'); setPw1(''); setPw2('');
      setMsg({ ok: true, text: 'Password changed successfully.' });
    } catch (err) { setMsg({ text: err.message }); }
  };

  const showNew = mode === 'known' || verified;

  return (
    <form className="acc-card" onSubmit={submit} noValidate>
      <CardHead icon="lock" title="Change password"
        sub={mode === 'known' ? 'Enter your current password, then choose a new one.' : 'Verify your email with a code and set a new password — no current password needed.'} />
      <Msg m={msg} />

      {mode === 'known' && (
        <>
          <PwField id="acc-cur" label="Current password" value={cur} onChange={clear(setCur)} placeholder="Enter current password" show={show} toggle={toggle} />
          <button type="button" className="link-btn acc-forgot" onClick={() => switchMode('forgot')}>Don't remember your current password?</button>
        </>
      )}

      {mode === 'forgot' && !verified && (
        <>
          {!sent ? (
            <button type="button" className="btn-primary" onClick={sendCode}>Send verification code to {maskEmail(myEmail)}</button>
          ) : (
            <>
              <label htmlFor="acc-code">Verification code</label>
              <div className="field">
                <Icon name="shield" size={18} />
                <input id="acc-code" className="code-input" inputMode="numeric" maxLength={6} placeholder="••••••" value={code}
                  onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setMsg(null); }} />
              </div>
              <button type="button" className="btn-primary" disabled={code.length !== 6} onClick={verify}>Verify code</button>
              <p className="resend">Didn't get it? <button type="button" className="link-btn" onClick={sendCode}>Resend code</button></p>
            </>
          )}
          <button type="button" className="link-btn back" onClick={() => switchMode('known')}>← I remember my current password</button>
        </>
      )}

      {showNew && (
        <>
          <PwField id="acc-pw1" label="New password" value={pw1} onChange={clear(setPw1)} placeholder="At least 8 characters" show={show} toggle={toggle} />
          <Meter pw={pw1} />
          <PwField id="acc-pw2" label="Confirm new password" value={pw2} onChange={clear(setPw2)} placeholder="Re-enter new password" show={show} toggle={toggle} />
          <div className="acc-actions">
            {mode === 'forgot' && <button type="button" className="btn-ghost" onClick={() => switchMode('known')}>Cancel</button>}
            <button type="submit" className="btn-primary">Update password</button>
          </div>
        </>
      )}
    </form>
  );
}

export default function AdminAccount() {
  return (
    <div className="acc-page">
      <h1 className="page-title">My Account</h1>
      <p className="page-sub">Manage your name, email and password.</p>
      <div className="acc-grid">
        <ProfileCard />
        <PasswordCard />
      </div>
    </div>
  );
}
