import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from './icons.jsx';
import { loginAdmin, requestResetCode, verifyResetCode, setAdminPassword } from './adminAuth.js';

const RESEND_SECS = 30;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const maskEmail = (e) => e.replace(/^(.).*(@.*)$/, '$1•••••$2');

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  // view: login | email | code | newpw | done
  const [view, setView] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [code, setCode] = useState('');
  const [pw1, setPw1] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const go = (v) => { setView(v); setError(''); setInfo(''); };

  // Runs an API call with a loading state; shows the server's message on failure.
  const run = async (fn) => {
    setBusy(true); setError('');
    try { await fn(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const submitLogin = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError('Please enter your email and password.');
    run(async () => {
      await loginAdmin(email, password);
      navigate(location.state?.from?.pathname || '/admin/dashboard', { replace: true });
    });
  };

  // The server gives the same answer whether or not the account exists (prevents account enumeration).
  const submitEmail = (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) return setError('Please enter a valid email address.');
    run(async () => {
      await requestResetCode(email);
      setCode(''); setCooldown(RESEND_SECS);
      go('code');
    });
  };

  const resend = () => {
    if (cooldown > 0) return;
    run(async () => {
      await requestResetCode(email);
      setCooldown(RESEND_SECS); setInfo('If an account exists, a new code has been sent.');
    });
  };

  const submitCode = (e) => {
    e.preventDefault();
    run(async () => {
      try {
        await verifyResetCode(email, code);
        go('newpw');
      } catch (err) {
        if (/too many/i.test(err.message)) go('email'); // attempts used up: ask for a new code
        throw err;
      }
    });
  };

  const submitNewPw = (e) => {
    e.preventDefault();
    if (pw1.length < 8) return setError('Password must be at least 8 characters.');
    if (pw1 !== pw2) return setError('Passwords do not match.');
    run(async () => {
      await setAdminPassword(pw1);
      setPassword(''); setPw1(''); setPw2(''); go('done');
    });
  };

  const clear = (set) => (e) => { set(e.target.value); setError(''); };

  const titles = {
    login: ['Welcome back', 'Sign in to your admin account to continue.'],
    email: ['Forgot password?', "Enter your admin email and we'll send you a verification code."],
    code: ['Check your email', null],
    newpw: ['Set new password', 'Choose a strong password you have not used before.'],
    done: ['Password updated', 'Your password was changed successfully.'],
  };
  const [title, sub] = titles[view];

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-form">
          <div className="login-logo"><Icon name="lock" size={26} /></div>
          <div className="login-brand">Admin Login</div>

          {view === 'done' ? (
            <div className="login-success"><Icon name="shield" size={30} /></div>
          ) : null}
          <h2>{title}</h2>
          <p className="muted">{view === 'code' ? <>If an account exists for <b>{maskEmail(email.trim())}</b>, we've sent a 6-digit code to it.</> : sub}</p>

          {error && <div className="login-error" role="alert">{error}</div>}
          {info && !error && <div className="login-info">{info}</div>}

          {view === 'login' && (
            <form onSubmit={submitLogin} noValidate>
              <label htmlFor="email">Email address</label>
              <div className="field">
                <Icon name="mail" size={18} />
                <input id="email" type="email" autoComplete="username" placeholder="admin@gmail.com" autoFocus
                  value={email} onChange={clear(setEmail)} />
              </div>
              <label htmlFor="password">Password</label>
              <div className="field">
                <Icon name="lock" size={18} />
                <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password"
                  value={password} onChange={clear(setPassword)} />
                <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label="Toggle password visibility">
                  <Icon name={show ? 'eyeoff' : 'eye'} size={18} />
                </button>
              </div>
              <div className="login-row">
                <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me</label>
                <button type="button" className="link-btn" onClick={() => go('email')}>Forgot password?</button>
              </div>
              <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
            </form>
          )}

          {view === 'email' && (
            <form onSubmit={submitEmail} noValidate>
              <label htmlFor="remail">Email address</label>
              <div className="field">
                <Icon name="mail" size={18} />
                <input id="remail" type="email" placeholder="admin@gmail.com" autoFocus value={email} onChange={clear(setEmail)} />
              </div>
              <button type="submit" className="btn-primary" disabled={busy}>Send verification code</button>
              <button type="button" className="link-btn back" onClick={() => go('login')}>← Back to sign in</button>
            </form>
          )}

          {view === 'code' && (
            <form onSubmit={submitCode} noValidate>
              <label htmlFor="code">Verification code</label>
              <div className="field">
                <Icon name="shield" size={18} />
                <input id="code" className="code-input" inputMode="numeric" maxLength={6} placeholder="••••••" autoFocus
                  value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setError(''); }} />
              </div>
              <button type="submit" className="btn-primary" disabled={busy || code.length !== 6}>Verify code</button>
              <p className="resend">Didn't get it? <button type="button" className="link-btn" onClick={resend} disabled={cooldown > 0}>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}</button></p>
              <button type="button" className="link-btn back" onClick={() => go('email')}>← Use a different email</button>
            </form>
          )}

          {view === 'newpw' && (
            <form onSubmit={submitNewPw} noValidate>
              <label htmlFor="pw1">New password</label>
              <div className="field">
                <Icon name="lock" size={18} />
                <input id="pw1" type={show ? 'text' : 'password'} placeholder="At least 8 characters" autoFocus value={pw1} onChange={clear(setPw1)} />
                <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label="Toggle password visibility">
                  <Icon name={show ? 'eyeoff' : 'eye'} size={18} />
                </button>
              </div>
              <label htmlFor="pw2">Confirm password</label>
              <div className="field">
                <Icon name="lock" size={18} />
                <input id="pw2" type={show ? 'text' : 'password'} placeholder="Re-enter new password" value={pw2} onChange={clear(setPw2)} />
              </div>
              <button type="submit" className="btn-primary" disabled={busy}>Update password</button>
            </form>
          )}

          {view === 'done' && (
            <button type="button" className="btn-primary" onClick={() => go('login')}>Back to sign in</button>
          )}
        </div>
        <p className="login-foot">© {new Date().getFullYear()} HWCMS. Authorised administrators only.</p>
      </div>
    </div>
  );
}
