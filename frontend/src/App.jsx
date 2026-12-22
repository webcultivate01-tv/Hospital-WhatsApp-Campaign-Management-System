import { Navigate, Route, Routes } from 'react-router-dom';
import AdminApp from './pages/admin/AdminApp.jsx';

// Each panel (admin, hospital, doctor, patient) lives in its own folder under pages/
// and mounts under its own path prefix. Only the admin panel is built so far.
export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
