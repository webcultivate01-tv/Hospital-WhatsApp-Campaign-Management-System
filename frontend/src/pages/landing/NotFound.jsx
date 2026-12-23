import { Link } from 'react-router-dom';
import '../admin/admin.css';
import './landing.css';

export default function NotFound() {
  return (
    <div className="land-page">
      <div className="land-wrap nf">
        <div className="nf-code">404</div>
        <h1>This page does not exist</h1>
        <p className="land-sub">The page you are looking for was moved or never existed.</p>
        <Link to="/" className="btn-primary nf-btn">Go to home</Link>
      </div>
    </div>
  );
}
