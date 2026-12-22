import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Icon from './icons.jsx';
import { getAdmin, logoutAdmin, sessionExpiresAt } from './adminAuth.js';

export const NAV = [
  { path: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: 'enquiry-management', label: 'Enquiry Management', icon: 'mail', dot: true },
  { path: 'lead-management', label: 'Lead Management', icon: 'target' },
  { path: 'project-management', label: 'Project Management', icon: 'project' },
  { path: 'client-management', label: 'Client Management', icon: 'building' },
  { path: 'monthly-maintenance', label: 'Monthly Maintenance', icon: 'calendar' },
  { path: 'billing', label: 'Billing', icon: 'file' },
  { path: 'domain-hosting', label: 'Domain and Hosting Plan', icon: 'monitor' },
  { path: 'website-ads', label: 'Website Ads', icon: 'image' },
  { path: 'admin-management', label: 'Admin Management', icon: 'user' },
  { path: 'employee-management', label: 'Employee Management', icon: 'briefcase' },
  { path: 'attendance-management', label: 'Attendance Management', icon: 'clock' },
  { path: 'leave-management', label: 'Leave Management', icon: 'check' },
  { path: 'task-management', label: 'Task Management', icon: 'taskcheck' },
  { path: 'salary-management', label: 'Salary Management', icon: 'rupee' },
  { path: 'hospital-management', label: 'Hospital Management', icon: 'hospital' },
  { path: 'analytics', label: 'Analytics', icon: 'chart' },
  { path: 'settings', label: 'Settings', icon: 'settings' },
];

// Icon-only rail shown in the left panel (labels appear as tooltips)
const RAIL = [
  { path: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: 'hospital-management', label: 'Hospital Management', icon: 'hospital' },
  { path: 'analytics', label: 'Analytics', icon: 'chart' },
  { path: 'enquiry-management', label: 'Enquiry Management', icon: 'mail', dot: true },
  { path: 'employee-management', label: 'Staff Management', icon: 'users' },
  { path: 'admin-management', label: 'Admin Management', icon: 'shield' },
  { path: 'settings', label: 'Settings', icon: 'settings' },
];

const TOP = [
  { to: 'dashboard', label: 'Dashboard' },
  { to: 'enquiries', label: 'Enquiries' },
  { to: 'projects', label: 'Projects' },
  { to: 'account', label: 'My Account' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(getAdmin());
  useEffect(() => {
    const sync = () => setAdmin(getAdmin());
    window.addEventListener('hwcms-admin-updated', sync);
    return () => window.removeEventListener('hwcms-admin-updated', sync);
  }, []);
  // Auto-logout when the 7-day session ends (also re-checked when the tab regains focus).
  useEffect(() => {
    const out = () => { logoutAdmin(); navigate('/admin/login', { replace: true }); };
    const check = () => { if (!getAdmin()) out(); };
    const ms = Math.min(sessionExpiresAt() - Date.now(), 2 ** 31 - 1); // setTimeout max
    const t = setTimeout(check, Math.max(ms, 0) + 500);
    window.addEventListener('focus', check);
    return () => { clearTimeout(t); window.removeEventListener('focus', check); };
  }, [navigate]);
  const initials = admin.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  const logout = () => { logoutAdmin(); navigate('/admin/login', { replace: true }); };

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <div className="adm-logo" title={admin.name}>{initials}</div>
        <nav className="adm-nav">
          {RAIL.map((n) => (
            <NavLink key={n.path} to={n.path} data-tip={n.label} aria-label={n.label}
              className={({ isActive }) => 'adm-nav-item' + (isActive ? ' active' : '')}>
              <Icon name={n.icon} size={25} />
              {n.dot && <i className="adm-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="adm-rail-bottom">
          <NavLink to="account" data-tip="My Account" aria-label="My Account"
            className={({ isActive }) => 'adm-nav-item' + (isActive ? ' active' : '')}>
            <Icon name="user" size={25} />
          </NavLink>
          <button className="adm-nav-item" data-tip="Log out" aria-label="Log out" onClick={logout}>
            <Icon name="logout" size={25} />
          </button>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <nav className="adm-tabs">
            {TOP.map((t) => (
              <NavLink key={t.to} to={t.to} className={({ isActive }) => 'adm-tab' + (isActive ? ' active' : '')}>
                {t.label}
              </NavLink>
            ))}
          </nav>
          <div className="adm-user">
            <button className="adm-bell" aria-label="Notifications"><Icon name="bell" size={18} /></button>
            <span className="adm-user-name">{admin.name}</span>
            <button className="adm-avatar" onClick={logout} title="Click to log out">{initials[0]}</button>
          </div>
        </header>
        <main className="adm-content"><Outlet /></main>
      </div>
    </div>
  );
}
