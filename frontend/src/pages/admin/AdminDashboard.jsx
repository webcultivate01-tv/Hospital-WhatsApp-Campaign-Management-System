import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './icons.jsx';

// Placeholder data until the backend is connected.
const STATS = [
  {
    title: 'Hospitals Registered', to: '/admin/hospitals', icon: 'hospital', color: '#4f46e5',
    
    points: [
      { label: 'Active', value: 20, color: '#4f46e5' },
      { label: 'Inactive', value: 2, color: '#f59e0b' },
      { label: 'Expired', value: 2, color: '#f43f5e' },
    ],
  },
  {
    title: 'Campaigns', to: '/admin/campaigns', icon: 'chart', color: '#0d9488',
    
    points: [
      { label: 'Completed', value: 128, color: '#0d9488' },
      { label: 'Running', value: 12, color: '#4f46e5' },
      { label: 'Draft', value: 8, color: '#f59e0b' },
    ],
  },
  {
    title: 'Doctors', to: '/admin/doctors', icon: 'user', color: '#7c3aed',
    
    points: [
      { label: 'Active', value: 281, color: '#7c3aed' },
      { label: 'Inactive', value: 31, color: '#c4b5fd' },
    ],
  },
  {
    title: 'Patients Reached', to: '/admin/patients', icon: 'users', color: '#e11d48',
    
    points: [
      { label: 'Delivered', value: 17712, color: '#0ea5e9' },
      { label: 'Read', value: 13653, color: '#6366f1' },
      { label: 'Failed', value: '738', color: '#dc2626' },
    ],
  },
];

// Campaigns run per hospital (sorted high -> low below).
const HOSPITALS = [
  { name: 'City Care Hospital', campaigns: 34, read: 82 },
  { name: 'Sunrise Medical Centre', campaigns: 29, read: 78 },
  { name: 'Lifeline Hospital', campaigns: 24, read: 71 },
  { name: 'Apollo Wellness', campaigns: 19, read: 76 },
  { name: 'Green Valley Clinic', campaigns: 15, read: 64 },
  { name: 'Metro Heart Institute', campaigns: 12, read: 69 },
  { name: 'Sai Kripa Hospital', campaigns: 9, read: 58 },
  { name: 'Noble Care', campaigns: 6, read: 61 },
].sort((a, b) => b.campaigns - a.campaigns);

const FUNNEL = [
  { label: 'Sent', value: 18450 },
  { label: 'Delivered', value: 17712 },
  { label: 'Read', value: 13653 },
  { label: 'Opened content', value: 8920 },
  { label: 'Completed', value: 6110 },
  { label: 'Gave feedback', value: 3475 },
];

const fmt = (n) => n.toLocaleString('en-IN');

function Donut({ points, hover, setHover }) {
  const r = 52, c = 2 * Math.PI * r, gap = 3;
  const total = points.reduce((t, p) => t + p.value, 0);
  const active = hover != null ? points[hover] : null;
  let offset = 0;
  return (
    <div className="ring">
      <svg viewBox="0 0 140 140" width="148" height="148">
        <g transform="rotate(-90 70 70)">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#eef0f6" strokeWidth="18" />
          {points.map((p, i) => {
            const len = (p.value / total) * c;
            const el = (
              <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.color}
                strokeWidth={hover === i ? 22 : 18}
                strokeDasharray={`${Math.max(len - gap, 0.5)} ${c}`} strokeDashoffset={-offset}
                className="seg" opacity={hover != null && hover !== i ? 0.35 : 1}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />
            );
            offset += len;
            return el;
          })}
        </g>
      </svg>
      <div className="ring-center">
        <b>{fmt(active ? active.value : total)}</b>
        <span>{active ? `${active.label} · ${Math.round((active.value / total) * 100)}%` : 'Total'}</span>
      </div>
    </div>
  );
}

function StatCard({ s }) {
  const [hover, setHover] = useState(null);
  return (
    <div className="stat-card">
      <div className="stat-head">
        <span className="stat-icon" style={{ background: `${s.color}1a`, color: s.color }}><Icon name={s.icon} size={18} /></span>
        <span className="stat-title">{s.title}</span>
        <Link to={s.to} className="stat-link">View →</Link>
      </div>
      <div className="stat-body">
        <Donut points={s.points} hover={hover} setHover={setHover} />
        <ul className="stat-points">
          {s.points.map((p, i) => (
            <li key={p.label} className={hover === i ? 'on' : ''} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <i style={{ background: p.color }} /><span>{p.label}</span><b>{fmt(p.value)}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function HospitalBars() {
  const max = Math.max(...HOSPITALS.map((h) => h.campaigns));
  return (
    <ul className="bars">
      {HOSPITALS.map((h, i) => (
        <li key={h.name}>
          <span className="bar-rank">{i + 1}</span>
          <span className="bar-name">{h.name}</span>
          <div className="bar-track">
            <div className={`bar-fill${i === 0 ? ' top' : ''}`} style={{ width: `${(h.campaigns / max) * 100}%` }} />
          </div>
          <b className="bar-val">{h.campaigns}</b>
          <span className="bar-read" title="Read rate">{h.read}% read</span>
        </li>
      ))}
    </ul>
  );
}

function Funnel() {
  const max = FUNNEL[0].value;
  return (
    <ul className="funnel">
      {FUNNEL.map((f, i) => (
        <li key={f.label}>
          <div className="funnel-row"><span>{f.label}</span><b>{f.value.toLocaleString('en-IN')}</b></div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${(f.value / max) * 100}%`, opacity: 1 - i * 0.12 }} /></div>
        </li>
      ))}
    </ul>
  );
}

export default function AdminDashboard() {
  const top = HOSPITALS[0];
  return (
    <>
      <div className="stat-grid">
        {STATS.map((s) => <StatCard key={s.title} s={s} />)}
      </div>

      <h4 className="section-label">CAMPAIGN RESULTS</h4>
      <div className="result-grid">
        <div className="card chart-card">
          <div className="card-head">
            <h3>Campaigns by hospital</h3>
            <span className="top-badge">Top: {top.name} · {top.campaigns}</span>
          </div>
          <HospitalBars />
        </div>
        <div className="card chart-card">
          <div className="card-head"><h3>Campaign funnel</h3><Link to="/admin/analytics">Reports →</Link></div>
          <Funnel />
        </div>
      </div>
    </>
  );
}
