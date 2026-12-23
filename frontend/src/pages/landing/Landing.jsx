import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../admin/admin.css';
import './landing.css';
import Icon from '../admin/icons.jsx';

// Landing page (/): explains the Hospital WhatsApp Campaign Management System end to end.
const LOGINS = [
  { to: '/hospital/login', icon: 'hospital', title: 'Hospital Login', text: 'Manage your hospital, doctors, media and campaigns.' },
  { to: '/doctor/login', icon: 'user', title: 'Doctor Login', text: 'Open your patients, campaigns and live tracking.' },
];

const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'how', label: 'How it works' },
  { id: 'features', label: 'Features' },
  { id: 'patient', label: 'Patient experience' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'contact', label: 'Contact' },
];

const STATS = [
  { n: '4', l: 'Connected panels' },
  { n: '100+', l: 'Doctors set up in one upload' },
  { n: '5', l: 'Live message statuses tracked' },
  { n: '0', l: 'Logins needed by patients' },
];

const PANELS = [
  { icon: 'shield', step: 'Step 1', title: 'Super Admin', sub: 'Platform control', pts: ['Create & manage hospitals', 'Accounts, subscriptions & limits', 'Global analytics'] },
  { icon: 'hospital', step: 'Step 2', title: 'Hospital Panel', sub: 'Hospital management', pts: ['Account setup & admin roles', 'Bulk doctor creation (Excel)', 'Media library & campaigns'] },
  { icon: 'user', step: 'Step 3', title: 'Doctor Panel', sub: 'Patients & campaigns', pts: ['Import patients (CSV / Excel)', 'Create & send WhatsApp campaigns', 'Real-time message tracking'] },
  { icon: 'users', step: 'Step 4', title: 'Patient', sub: 'Content & engagement', pts: ['Opens the shared link', 'Views & explores content', 'Shares feedback'], isNew: true },
];

const FLOW = [
  { icon: 'target', t: 'Create campaign', d: 'Title and message' },
  { icon: 'image', t: 'Select media', d: 'Image, video, document or deck' },
  { icon: 'users', t: 'Select patients', d: 'Manually or via CSV / Excel' },
  { icon: 'eye', t: 'Preview', d: 'Check message and media' },
  { icon: 'plus', t: 'Launch', d: 'Send via WhatsApp API' },
  { icon: 'chat', t: 'Delivered', d: 'WhatsApp Business API reaches patients' },
];

const STATUS = [
  { l: 'Sent', d: 'Handed to WhatsApp', c: 'sent' },
  { l: 'Delivered', d: 'Reached the phone', c: 'dlv' },
  { l: 'Read', d: 'Opened by patient', c: 'read' },
  { l: 'Failed', d: 'Needs attention', c: 'fail' },
  { l: 'Incoming', d: 'Patient replies', c: 'inc' },
];
const REPORTS = ['Hospital-wise', 'Doctor-wise', 'Campaign-wise', 'Date-wise'];

const FEATURES = [
  { icon: 'hospital', t: 'Multi-hospital control', d: 'Each hospital gets a unique ID, its own login URL, activation and expiry dates, and an Active / Inactive / Expired status.' },
  { icon: 'file', t: 'Bulk doctor creation', d: 'Fill the Excel / CSV template, upload it once, and doctor logins with roles are created automatically for 20–100+ doctors.' },
  { icon: 'users', t: 'Patient management', d: 'Add patients manually or import CSV / Excel. Every doctor manages their own lists and picks patients for each campaign.' },
  { icon: 'image', t: 'Shared media library', d: 'Hospitals upload images, videos, documents and decks. Doctors reuse them or add their own, within the plan storage limit.' },
  { icon: 'lock', t: 'Roles & limits', d: 'Admin, Editor and other roles with permissions, plus user and storage limits that follow the hospital plan.' },
  { icon: 'chart', t: 'Real-time tracking', d: 'Delivery rate, read rate and failures, with hospital-wise, doctor-wise, campaign-wise and date-wise reports.' },
];

const CONTENT = ['Images', 'Videos', 'Documents / PDF', 'PPT / Decks'];

const PSTEPS = [
  { icon: 'key', t: 'Access shared link', d: 'Taps a secure, personal link received on WhatsApp.' },
  { icon: 'eye', t: 'Views shared content', d: 'Videos, images, PDFs and decks open on a mobile page.' },
  { icon: 'search', t: 'Interacts, learns & explores', d: 'Watches, swipes through slides, explores related topics.' },
  { icon: 'chat', t: 'Shares feedback', d: 'Answers quick questions and leaves a comment.' },
];

const PROMISES = [
  { icon: 'key', t: 'No login needed', d: 'Unique link per patient & campaign. Every view is tracked.' },
  { icon: 'monitor', t: 'Mobile-first page', d: 'Opens instantly in the phone browser. No app to install.' },
  { icon: 'shield', t: 'Safe & respectful', d: 'Opt-out option and a clear “not for emergencies” notice.' },
];

const FUNNEL = [
  { l: 'Sent', v: 1000 }, { l: 'Delivered', v: 960 }, { l: 'Read', v: 820 },
  { l: 'Opened content', v: 540 }, { l: 'Completed', v: 380 }, { l: 'Gave feedback', v: 210 },
];

const INSIGHTS = [
  { icon: 'chart', t: 'Patient engagement rate', d: 'Share of patients who opened and interacted.' },
  { icon: 'target', t: 'Top performing content', d: 'Ranked by views, time spent and completion.' },
  { icon: 'clock', t: 'Content depth', d: 'Video completion %, slides viewed, drop-off point.' },
  { icon: 'chat', t: 'Feedback & insights', d: 'Ratings, answer breakdown, comment themes.' },
];

const SUPPORT = [
  'Technical support: setup, integration, troubleshooting',
  'Operational support: campaign execution & monitoring',
  'SLA-based response time (e.g. under 2 hours)',
  'Ongoing maintenance, updates & health monitoring',
];

const OUTCOMES = ['Keep patients informed', 'Run health campaigns easily', 'Track real results', 'Manage multiple hospitals & doctors', 'Save time & improve engagement'];

const Phone = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
);
const Pin = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></svg>
);

const DoctorArt = () => (
  <svg className="lp-final-art" viewBox="0 0 300 380" fill="none">
    <path d="M30 380c0-70 40-110 120-110s120 40 120 110z" fill="#fff" />
    <path d="M118 270l32 54 32-54-32-12z" fill="#0ea5a4" />
    <path d="M150 324 118 270l-26 14 24 96h34zM150 324l32-54 26 14-24 96h-34z" fill="#f1f5f9" />
    <path d="M122 262l28 46 28-46-14-20h-28z" fill="#b9754a" />
    <rect x="132" y="214" width="36" height="42" rx="12" fill="#b9754a" />
    <ellipse cx="150" cy="168" rx="52" ry="60" fill="#c68a5e" />
    <ellipse cx="98" cy="172" rx="8" ry="13" fill="#b9754a" /><ellipse cx="202" cy="172" rx="8" ry="13" fill="#b9754a" />
    <path d="M97 160c-6-52 28-76 58-74 36 0 56 26 48 74-8-26-26-38-52-38s-44 12-54 38z" fill="#1f2937" />
    <circle cx="130" cy="172" r="4.5" fill="#1f2937" /><circle cx="170" cy="172" r="4.5" fill="#1f2937" />
    <path d="M122 160q8-5 16 0M162 160q8-5 16 0" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
    <path d="M150 176v16" stroke="#a8683e" strokeWidth="3" strokeLinecap="round" />
    <path d="M132 204q18 14 36 0" stroke="#7a3f22" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M110 262c-6 30-4 50 14 58M190 262c6 30 4 50-14 58" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
    <circle cx="124" cy="322" r="8" fill="#0f766e" />
  </svg>
);

// Counts from 0 up to the target number once it scrolls into view (e.g. "100+" -> 0..100 then "+").
function CountUp({ value }) {
  const ref = useRef(null);
  const target = parseInt(value, 10);
  const suffix = value.replace(/^\d+/, '');
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf;
    const run = () => {
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / 1800, 1);
        setN(Math.round(target * (1 - (1 - p) ** 3)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) { setN(target); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target]);
  return <b ref={ref}>{n}{suffix}</b>;
}

// Adds the "in" class to .rv elements when they scroll into view.
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.rv, .rv-l, .rv-r, .rv-z, .lp-sec-in, .lp-final-in, .lp-foot-in');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return undefined; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

// Scroll-linked effects: progress bar, hero parallax and the active nav link.
function useScrollFx(setActive) {
  useEffect(() => {
    const root = document.querySelector('.lp');
    const hero = document.querySelector('.lp-hero');
    const ids = NAV.map((n) => n.id);
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      if (y < window.innerHeight * 1.2) hero.style.setProperty('--py', `${y}px`);
      let cur = 'home';
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) cur = id;
      });
      setActive(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [setActive]);
}

export default function Landing() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [subbed, setSubbed] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [stars, setStars] = useState(4);
  const [yn, setYn] = useState('Yes');
  const [more, setMore] = useState('Maybe');
  const [active, setActive] = useState('home');
  useReveal();
  useScrollFx(setActive);

  useEffect(() => {
    const f = () => setShowTop(window.scrollY > 500);
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  const go = (id) => (e) => {
    e.preventDefault();
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="lp">
      <header className="lp-nav">
        <div className="lp-nav-in">
          <a href="#home" className="lp-brand" onClick={go('home')}><span className="lp-logo">HW</span>HWCMS</a>
          <nav className={`lp-links${menu ? ' show' : ''}`}>
            {NAV.map((n) => <a key={n.id} href={`#${n.id}`} onClick={go(n.id)}>{n.label}</a>)}
          </nav>
          <button className="lp-login" onClick={() => { setMenu(false); setOpen(true); }}>Login</button>
          <button className="lp-burger" aria-label="Toggle menu" onClick={() => setMenu((m) => !m)}>
            <span /><span /><span />
          </button>
        </div>
      </header>

      {/* HERO */}
      <section id="home" className="lp-hero">
        <div className="lp-hero-in">
          <div>
            <span className="lp-pill"><i className="lp-dot" />Hospital WhatsApp Campaign Management</span>
            <h1>Reach every patient on <em>WhatsApp</em> and see what they do next.</h1>
            <p className="lp-hero-p">Hospitals and doctors send health campaigns, share videos, PDFs and decks, and track delivery, reads and patient feedback, all from one secure platform.</p>
            <div className="lp-cta">
              <button className="lp-login lg" onClick={() => setOpen(true)}>Get started</button>
              <a href="#how" className="lp-ghost" onClick={go('how')}>See how it works</a>
            </div>
            <div className="lp-trust"><span>Official WhatsApp Business API</span><span>Multi-hospital, multi-doctor</span><span>No patient app needed</span></div>
          </div>

          <div className="lp-visual" aria-hidden="true">
            <div className="lp-phone">
              <div className="lp-phone-top"><span className="lp-av">+</span><div><b>City Care Hospital</b><small>online</small></div></div>
              <div className="lp-chat">
                <div className="lp-bub in1">Hello Asha 👋 Your diabetes care tips for this month are ready.</div>
                <div className="lp-bub in2"><span className="lp-thumb"><Icon name="monitor" size={22} /></span><div><b>Healthy Habits.pptx</b><small>12 slides · tap to view</small></div></div>
                <div className="lp-bub in3 me">Thank you doctor! Very useful 👍 <em>✓✓</em></div>
                <div className="lp-typing"><i /><i /><i /></div>
              </div>
            </div>
            <div className="lp-chip c1"><span className="lp-ico"><Icon name="check" size={20} /></span><div><b>96%</b><span className="s">Delivered</span></div></div>
            <div className="lp-chip c2"><span className="lp-ico"><Icon name="eye" size={20} /></span><div><b>82%</b><span className="s">Read</span></div></div>
            <div className="lp-chip c3"><span className="lp-ico"><Icon name="chat" size={20} /></span><div><b>210</b><span className="s">Feedback received</span></div></div>
          </div>
        </div>
      </section>

      <div className="lp-stats-wrap"><div className="lp-stats">
        <div className="lp-wave top" aria-hidden="true"><svg viewBox="0 0 1440 80" preserveAspectRatio="none"><path d="M0 40C160 0 320 0 480 40S800 80 960 40S1280 0 1440 40V0H0Z" /></svg></div>
        <div className="lp-wave bot" aria-hidden="true"><svg viewBox="0 0 1440 80" preserveAspectRatio="none"><path d="M0 40C160 0 320 0 480 40S800 80 960 40S1280 0 1440 40V80H0Z" /></svg></div>
        <div className="lp-stats-in">
        {STATS.map((s, i) => <div key={s.l} className="rv" style={{ transitionDelay: `${i * 90}ms` }}><CountUp value={s.n} /><span>{s.l}</span></div>)}
      </div></div></div>

      {/* ABOUT */}
      <section id="about" className="lp-sec">
        <div className="lp-sec-in">
          <span className="lp-tag rv">About the system</span>
          <h2 className="rv">What is HWCMS?</h2>
          <p className="lp-lead rv">HWCMS is a multi-hospital platform that lets hospitals and their doctors run WhatsApp campaigns for patients, from setting up accounts to tracking how patients engage with the content they receive.</p>
          <div className="lp-two lp-abt">
            <div className="lp-box lp-abt-card is-yes rv-l">
              <h3><span className="lp-badge ok">✓</span>What it is</h3>
              <ul>
                <li>A central platform for managing many hospitals and their doctors.</li>
                <li>A WhatsApp campaign tool built on the official Business API.</li>
                <li>A patient content page with tracked views and quick feedback.</li>
                <li>An analytics view from delivery all the way to engagement.</li>
              </ul>
            </div>
            <div className="lp-box lp-abt-card is-no rv-r">
              <h3><span className="lp-badge no">!</span>What it is not</h3>
              <ul>
                <li>Not an emergency service. Patient pages carry a clear “not for emergencies” notice.</li>
                <li>Not an app patients must install or log in to.</li>
                <li>Not a bulk-spam tool. Patients can opt out at any time.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="lp-sec alt">
        <div className="lp-sec-in">
          <span className="lp-tag rv">How it works</span>
          <h2 className="rv">One workflow, four connected panels</h2>
          <p className="lp-lead rv">Control flows from the platform to the hospital, to the doctor, and finally to the patient. Their engagement and feedback flow back into hospital and doctor analytics.</p>
          <div className="lp-panels">
            {PANELS.map((p, i) => (
              <div key={p.title} className="lp-panel-wrap rv-z" style={{ transitionDelay: `${i * 100}ms` }}>
                <div className={`lp-panel-card${p.isNew ? ' new' : ''}`}>
                  {p.isNew && <span className="lp-new">NEW</span>}
                  <div className="lp-panel-head">
                    <span className="lp-ico round"><Icon name={p.icon} size={26} /></span>
                    <span className="lp-step-n">0{i + 1}</span>
                  </div>
                  <small className="lp-step-l">{p.step}</small>
                  <h3>{p.title}</h3>
                  <em>{p.sub}</em>
                  <ul>{p.pts.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
                {i < PANELS.length - 1 && <span className="lp-arrow">›</span>}
              </div>
            ))}
          </div>

          <h3 className="lp-sub rv">Campaign workflow &amp; message tracking</h3>
          <div className="lp-flow">
            {FLOW.map((f, i) => (
              <div key={f.t} className="lp-flow-i rv-z" style={{ transitionDelay: `${i * 110}ms` }}>
                <span className="lp-fn">{String(i + 1).padStart(2, '0')}</span>
                <span className={`lp-ico round${i === FLOW.length - 1 ? ' wa' : ''}`}><Icon name={f.icon} size={24} /></span>
                <b>{f.t}</b><small>{f.d}</small>
              </div>
            ))}
          </div>
          <div className="lp-track rv">
            <div className="lp-track-h">
              <div>
                <h4>Real-time message tracking</h4>
                <p>Every WhatsApp message is tracked from send to reply, as it happens.</p>
              </div>
              <span className="lp-live"><i />Live</span>
            </div>
            <div className="lp-status">
              {STATUS.map((s) => (
                <div key={s.l} className={`lp-st ${s.c}`}>
                  <span className="lp-st-dot" />
                  <b>{s.l}</b>
                  <small>{s.d}</small>
                </div>
              ))}
            </div>
            <div className="lp-track-f">
              <span className="lp-track-fl">Reports</span>
              {REPORTS.map((r) => <span key={r} className="lp-rep">{r}</span>)}
              <span className="lp-track-rate">Delivery rate &amp; read rate (%)</span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="lp-sec">
        <div className="lp-sec-in">
          <span className="lp-tag rv">Features</span>
          <h2 className="rv">Everything a hospital team needs</h2>
          <p className="lp-lead rv">From onboarding 100 doctors in a single upload to sending a deck to thousands of patients.</p>
          <div className="lp-feats">
            {FEATURES.map((f, i) => (
              <div key={f.t} className="lp-feat rv-z" style={{ transitionDelay: `${(i % 3) * 100}ms` }}>
                <span className="lp-ico"><Icon name={f.icon} size={26} /></span>
                <h3>{f.t}</h3><p>{f.d}</p>
              </div>
            ))}
          </div>
          <div className="lp-content rv">
            <b>Supported content:</b>
            {CONTENT.map((c) => <span key={c} className={c.startsWith('PPT') ? 'new' : ''}>{c}</span>)}
            <small>Decks are converted on upload, so patients swipe through slides on their phone and views are tracked slide by slide.</small>
          </div>
        </div>
      </section>

      {/* PATIENT */}
      <section id="patient" className="lp-sec alt">
        <div className="lp-sec-in">
          <span className="lp-tag rv">Step 4 · Patient experience</span>
          <h2 className="rv">A simple page patients actually open</h2>
          <p className="lp-lead rv">No login, no download. A personal link opens a mobile page with the content, and a few quick questions close the loop.</p>
          <div className="lp-pt">
            <div className="lp-pt-steps">
              {PSTEPS.map((s, i) => (
                <div key={s.t} className="lp-pt-s rv-l" style={{ transitionDelay: `${i * 110}ms` }}>
                  <span className="lp-num">{i + 1}</span>
                  <span className="lp-ico"><Icon name={s.icon} size={24} /></span>
                  <div><b>{s.t}</b><small>{s.d}</small></div>
                </div>
              ))}
            </div>
            <div className="lp-fb rv-r">
              <span className="lp-new">NEW</span>
              <h4>Quick feedback</h4>
              <p className="q">How useful was this content?</p>
              <div className="lp-stars">{[1, 2, 3, 4, 5].map((n) => <button key={n} aria-label={`${n} stars`} className={n <= stars ? 'on' : ''} onClick={() => setStars(n)}>★</button>)}</div>
              <p className="q">Did this answer your questions?</p>
              <div className="lp-opts-r">{['Yes', 'No'].map((o) => <button key={o} className={yn === o ? 'on' : ''} onClick={() => setYn(o)}>{o}</button>)}</div>
              <p className="q">Would you like more on this topic?</p>
              <div className="lp-opts-r">{['Yes', 'Maybe', 'No'].map((o) => <button key={o} className={more === o ? 'on' : ''} onClick={() => setMore(o)}>{o}</button>)}</div>
              <div className="lp-cmt">Add a comment (optional)…</div>
              <small>Star rating, yes / no, multiple choice or emoji scale. Can also be answered inside WhatsApp with tap-to-reply buttons.</small>
            </div>
          </div>
          <div className="lp-promises">
            {PROMISES.map((p, i) => (
              <div key={p.t} className="lp-prom rv-z" style={{ transitionDelay: `${i * 100}ms` }}>
                <span className="lp-ico"><Icon name={p.icon} size={24} /></span>
                <div><b>{p.t}</b><small>{p.d}</small></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ANALYTICS */}
      <section id="analytics" className="lp-sec">
        <div className="lp-sec-in">
          <span className="lp-tag rv">Analytics</span>
          <h2 className="rv">From delivery to engagement</h2>
          <p className="lp-lead rv">Know not just who received a message, but who opened it, finished it and told you what they thought.</p>
          <div className="lp-an">
            <div className="lp-funnel rv-l">
              <h4>Sample campaign funnel <small>(illustrative)</small></h4>
              {FUNNEL.map((f, i) => (
                <div key={f.l} className="lp-fr">
                  <span>{f.l}</span>
                  <div className="lp-fbar"><i style={{ '--w': `${f.v / 10}%`, '--d': `${i * 120}ms` }} /></div>
                  <b>{f.v.toLocaleString()}</b>
                </div>
              ))}
              <small><b>Sent → Read:</b> tracked by WhatsApp. <b className="c">Opened → Feedback:</b> tracked on the patient page.</small>
            </div>
            <div className="lp-ins">
              {INSIGHTS.map((x, i) => (
                <div key={x.t} className="lp-in-c rv-z" style={{ transitionDelay: `${i * 100}ms` }}>
                  <span className="lp-ico round"><Icon name={x.icon} size={22} /></span>
                  <h3>{x.t}</h3><p>{x.d}</p>
                </div>
              ))}
              <p className="lp-note rv">Plus delivery &amp; read rate (%). All views by hospital, doctor, campaign and date.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SUPPORT + OUTCOME */}
      <section className="lp-sec alt">
        <div className="lp-sec-in">
          <span className="lp-tag rv">Support &amp; integrations</span>
          <h2 className="rv">Backed by a team, built on trusted tools</h2>
          <div className="lp-two" style={{ marginTop: 36 }}>
            <div className="lp-box rv">
              <h3>Third-party integrations</h3>
              <div className="lp-int">
                <span><b>Database</b>PostgreSQL / MySQL / MongoDB</span>
                <span><b>Storage</b>AWS S3 / Cloudinary / Google Cloud</span>
                <span><b>WhatsApp API</b>Official Business API via Meta / providers</span>
                <span><b>Analytics</b>Google / Meta Analytics, custom reports</span>
              </div>
            </div>
            <div className="lp-box rv" style={{ transitionDelay: '120ms' }}>
              <h3>Dedicated technical support &amp; operations</h3>
              <ul className="ticks">{SUPPORT.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </div>
          <div className="lp-outcome rv">
            <h3>Outcome</h3>
            <div>{OUTCOMES.map((o) => <span key={o}>{o}</span>)}</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="lp-final">
        <div className="lp-final-in">
          <div className="lp-final-txt">
            <span className="lp-final-tag">Get started with HWCMS</span>
            <h2>Ready to reach every patient on WhatsApp?</h2>
            <p>Set up your hospital, onboard doctors in a single upload and send your first campaign today. Then watch delivery, reads and patient feedback come in, live.</p>
            <div className="lp-cta">
              <button className="lp-login lg inv" onClick={() => setOpen(true)}>Get started</button>
              <a href="#contact" className="lp-ghost on-dark" onClick={go('contact')}>Contact us</a>
            </div>
            <ul className="lp-final-pts"><li>Official WhatsApp Business API</li><li>No app for patients</li><li>Multi-hospital ready</li></ul>
          </div>
          <div className="lp-final-img" aria-hidden="true">
            <span className="lp-final-ring" />
            <img src="/doctor.png" alt="" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling.style.display = 'block'; }} />
            <DoctorArt />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="lp-foot">
        <div className="lp-foot-in">
          <div className="lp-foot-brand">
            <div className="lp-brand light"><span className="lp-logo">HW</span>HWCMS</div>
            <p>Hospital WhatsApp Campaign Management System. A multi-hospital, multi-doctor platform to run patient WhatsApp campaigns and measure real engagement.</p>
            <div className="lp-social">
              <a href="#" aria-label="Facebook" onClick={(e) => e.preventDefault()}><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8c-.3 0-1.3-.2-2.4-.2-2.5 0-4.1 1.5-4.1 4.2v2.7H7.7v3.3h2.7V22z" /></svg></a>
              <a href="#" aria-label="Instagram" onClick={(e) => e.preventDefault()}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg></a>
              <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" aria-label="WhatsApp"><Icon name="chat" size={20} /></a>
              <a href="mailto:support@hwcms.com" aria-label="Email"><Icon name="mail" size={20} /></a>
            </div>
          </div>
          <div>
            <h4>Platform</h4>
            <ul className="lp-flist">
              <li><Link to="/hospital/login">Hospital login</Link></li>
              <li><Link to="/doctor/login">Doctor login</Link></li>
              <li><a href="#features" onClick={go('features')}>Features</a></li>
              <li><a href="#patient" onClick={go('patient')}>Patient experience</a></li>
              <li><a href="#analytics" onClick={go('analytics')}>Analytics</a></li>
            </ul>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul className="lp-flist">
              {NAV.map((n) => <li key={n.id}><a href={`#${n.id}`} onClick={go(n.id)}>{n.label}</a></li>)}
            </ul>
          </div>
          <div>
            <h4>Contact Us</h4>
            <a className="ct" href="https://maps.google.com/?q=Pune,Maharashtra" target="_blank" rel="noreferrer"><Pin />Pune, Maharashtra, India</a>
            <a className="ct" href="tel:+919876543210"><Phone />+91 98765 43210</a>
            <a className="ct" href="mailto:support@hwcms.com"><Icon name="mail" size={16} />support@hwcms.com</a>
            <h4 className="lp-nl-h">Newsletter</h4>
            <form className="lp-nl" onSubmit={(e) => { e.preventDefault(); setSubbed(true); e.currentTarget.reset(); }}>
              <input type="email" required placeholder="Your email" aria-label="Your email" />
              <button type="submit">{subbed ? 'Subscribed' : 'Subscribe'}</button>
            </form>
          </div>
        </div>
        <div className="lp-copy">
          <span>© {new Date().getFullYear()} HWCMS. All rights reserved.</span>
          <span>Not for medical emergencies.</span>
        </div>
      </footer>

      <div className="lp-fab">
        <button className={`lp-top${showTop ? ' show' : ''}`} aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
        </button>
        <a className="lp-wa" href="https://wa.me/919876543210" target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><Icon name="chat" size={28} /></a>
      </div>

      {open && (
        <div className="lp-overlay" onClick={() => setOpen(false)}>
          <div className="lp-modal" role="dialog" aria-modal="true" aria-label="Login" onClick={(e) => e.stopPropagation()}>
            <button className="lp-x" aria-label="Close" onClick={() => setOpen(false)}>×</button>
            <h2>Login</h2>
            <p>Choose how you want to sign in.</p>
            <div className="lp-opts">
              {LOGINS.map((c) => (
                <Link key={c.to} to={c.to} className="lp-opt">
                  <span className="lp-ico"><Icon name={c.icon} size={28} /></span>
                  <span><strong>{c.title}</strong><small>{c.text}</small></span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
