import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../admin/admin.css';
import './landing.css';
import Icon from '../admin/icons.jsx';

// Shared login screen for the hospital and doctor portals.
// NOTE: the backend has no hospital/doctor auth endpoints yet, so submitting only shows a notice.
export default function PortalLogin({ role, icon }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const submit = (e) => {
    e.preventDefault();
    setInfo('');
    if (!email.trim() || !password) return setError('Please enter your email and password.');
    setError('');
    setInfo(`${role} sign-in is not connected to the server yet.`);
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-form">
          <div className="login-logo"><Icon name={icon} size={26} /></div>
          <div className="login-brand">{role} Login</div>
          <h2>Welcome back</h2>
          <p className="muted">Sign in to your {role.toLowerCase()} account to continue.</p>
          {error && <div className="login-error" role="alert">{error}</div>}
          {info && !error && <div className="login-info">{info}</div>}
          <form onSubmit={submit} noValidate>
            <label htmlFor="email">Email address</label>
            <div className="field">
              <Icon name="mail" size={18} />
              <input id="email" type="email" autoComplete="username" placeholder={`${role.toLowerCase()}@gmail.com`} autoFocus
                value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} />
            </div>
            <label htmlFor="password">Password</label>
            <div className="field">
              <Icon name="lock" size={18} />
              <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password"
                value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
              <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label="Toggle password visibility">
                <Icon name={show ? 'eyeoff' : 'eye'} size={18} />
              </button>
            </div>
            <button type="submit" className="btn-primary">Sign in</button>
            <Link to="/" className="link-btn back" style={{ display: 'block', textAlign: 'center' }}>← Back to login options</Link>
          </form>
        </div>
        <p className="login-foot">© {new Date().getFullYear()} HWCMS.</p>
      </div>
    </div>
  );
}
