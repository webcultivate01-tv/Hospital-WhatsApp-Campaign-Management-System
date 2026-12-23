import { Link } from 'react-router-dom';
import '../admin/admin.css';
import './landing.css';
import Icon from '../admin/icons.jsx';

// Home page (/): choose Hospital or Doctor login. Admins use /admin directly.
const CARDS = [
  { to: '/hospital/login', icon: 'hospital', title: 'Hospital login', text: 'Manage your hospital, doctors, patients and reports.' },
  { to: '/doctor/login', icon: 'user', title: 'Doctor login', text: 'Open your workspace, patients and appointments.' },
];

export default function Landing() {
  return (
    <div className="land-page">
      <div className="land-wrap">
        <div className="login-logo">HW</div>
        <h1>Welcome back</h1>
        <p className="land-sub">Choose how you want to sign in.</p>
        <div className="land-cards">
          {CARDS.map((c) => (
            <Link key={c.to} to={c.to} className="land-card">
              <span className="land-ico"><Icon name={c.icon} size={38} /></span>
              <h2>{c.title}</h2>
              <p>{c.text}</p>
            </Link>
          ))}
        </div>
        <p className="land-foot">You'll stay signed in for 7 days on this device, until you log out.</p>
      </div>
    </div>
  );
}
