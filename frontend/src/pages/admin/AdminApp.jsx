import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import './admin.css';
import { getAdmin } from './adminAuth.js';
import AdminLogin from './AdminLogin.jsx';
import AdminLayout, { NAV } from './AdminLayout.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import Placeholder from './Placeholder.jsx';
import AdminAccount from './AdminAccount.jsx';
import AdminSettings from './AdminSettings.jsx';
import AdminManagement from './AdminManagement.jsx';
import HospitalManagement from './HospitalManagement.jsx';
import HospitalDetail from './HospitalDetail.jsx';
import NotFound from "../landing/NotFound.jsx";

function RequireAdmin() {
  const location = useLocation();
  if (!getAdmin()) return <Navigate to="/admin" replace state={{ from: location }} />;
  return <Outlet />;
}

// Only Super Admins may open Admin Management (the API enforces this too).
function RequireSuperAdmin({ children }) {
  return getAdmin()?.role === 'super_admin' ? children : <Navigate to="/admin/dashboard" replace />;
}

// Mounted at /admin/*
export default function AdminApp() {
  return (
    <Routes>
      {/* /admin is the login page; once signed in it goes to the dashboard */}
      <Route index element={getAdmin() ? <Navigate to="/admin/dashboard" replace /> : <AdminLogin />} />
      <Route path="login" element={<Navigate to="/admin" replace />} />
      <Route element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          {NAV.filter((n) => n.path !== 'dashboard' && n.path !== 'settings' && n.path !== 'admin-management' && n.path !== 'hospital-management').map((n) => (
            <Route key={n.path} path={n.path} element={<Placeholder title={n.label} />} />
          ))}
          <Route path="projects" element={<Placeholder title="Project Management" />} />
          <Route path="admin-management" element={<RequireSuperAdmin><AdminManagement /></RequireSuperAdmin>} />
          <Route path="hospital-management" element={<HospitalManagement />} />
          <Route path="hospital-management/:id" element={<HospitalDetail />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="account" element={<AdminAccount />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
