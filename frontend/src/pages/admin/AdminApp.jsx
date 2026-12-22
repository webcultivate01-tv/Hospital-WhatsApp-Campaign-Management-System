import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import './admin.css';
import { getAdmin } from './adminAuth.js';
import AdminLogin from './AdminLogin.jsx';
import AdminLayout, { NAV } from './AdminLayout.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import Placeholder from './Placeholder.jsx';
import AdminAccount from './AdminAccount.jsx';

function RequireAdmin() {
  const location = useLocation();
  if (!getAdmin()) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return <Outlet />;
}

// Mounted at /admin/*
export default function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={getAdmin() ? <Navigate to="/admin/dashboard" replace /> : <AdminLogin />} />
      <Route element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          {NAV.filter((n) => n.path !== 'dashboard').map((n) => (
            <Route key={n.path} path={n.path} element={<Placeholder title={n.label} />} />
          ))}
          <Route path="enquiries" element={<Placeholder title="Enquiry Management" />} />
          <Route path="projects" element={<Placeholder title="Project Management" />} />
          <Route path="account" element={<AdminAccount />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
