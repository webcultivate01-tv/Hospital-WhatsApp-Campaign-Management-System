import { Route, Routes } from 'react-router-dom';
import AdminApp from './pages/admin/AdminApp.jsx';
import Landing from './pages/landing/Landing.jsx';
import PortalLogin from './pages/landing/PortalLogin.jsx';
import NotFound from './pages/landing/NotFound.jsx';

// "/" lets people pick Hospital or Doctor login. Admins go straight to /admin.
// Each panel (admin, hospital, doctor, patient) lives in its own folder under pages/.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/hospital/login" element={<PortalLogin role="Hospital" icon="hospital" />} />
      <Route path="/doctor/login" element={<PortalLogin role="Doctor" icon="user" />} />
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
