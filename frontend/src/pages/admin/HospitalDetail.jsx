import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from './icons.jsx';
import { getHospital } from './adminAuth.js';

const TYPES = {
  government: 'Government', private: 'Private', trust: 'Trust', clinic: 'Clinic', multi_speciality: 'Multi-speciality', other: 'Other',
};
const STATUSES = { active: 'Active', inactive: 'Inactive', suspended: 'Suspended' };
const BADGE = { active: 'ok', inactive: 'off', suspended: 'warn' };
const date = (v) => (v ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null);

function Item({ label, children }) {
  return <div className="hd-item"><span>{label}</span><b>{children || '—'}</b></div>;
}

// Full details of one hospital (opened by clicking a row in Hospital Management).
export default function HospitalDetail() {
  const { id } = useParams();
  const [h, setH] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setH(null); setError('');
    getHospital(id).then(setH).catch((e) => setError(e.message));
  }, [id]);

  const back = <Link to="/admin/hospital-management" className="hd-back"><Icon name="hospital" size={16} /> Back to hospitals</Link>;
  if (error) return <div className="set-page am-page">{back}<div className="login-error" role="alert">{error}</div></div>;
  if (!h) return <div className="set-page am-page">{back}<p className="page-sub">Loading…</p></div>;

  const address = [h.addressLine1, h.addressLine2, h.city, h.state, h.pincode, h.country].filter(Boolean).join(', ');
  const specialities = Array.isArray(h.specialities) ? h.specialities : [];

  return (
    <div className="set-page am-page">
      {back}
      <section className="set-section">
        <div className="set-head">
          <div className="acc-ico"><Icon name="hospital" size={20} /></div>
          <div><h3>{h.name}</h3><p>Hospital ID: <b>{h.code}</b></p></div>
          <span className={'wa-badge ' + BADGE[h.status]}>{STATUSES[h.status]}</span>
        </div>

        <div className="hm-sub">Hospital details</div>
        <div className="hd-grid">
          <Item label="Hospital ID">{h.code}</Item>
          <Item label="Type">{TYPES[h.type]}</Item>
          <Item label="Registration / licence no.">{h.registrationNumber}</Item>
          <Item label="Established year">{h.establishedYear}</Item>
          <Item label="Bed count">{h.bedCount}</Item>
          <Item label="Specialities">{specialities.join(', ')}</Item>
          <div className="hd-item full"><span>Description</span><b>{h.description || '—'}</b></div>
        </div>

        <div className="hm-sub">Contact</div>
        <div className="hd-grid">
          <Item label="Email">{h.email}</Item>
          <Item label="Phone">{h.phone}</Item>
          <Item label="Alternate phone">{h.alternatePhone}</Item>
          <Item label="Website">{h.website}</Item>
        </div>

        <div className="hm-sub">Address</div>
        <div className="hd-grid">
          <div className="hd-item full"><span>Address</span><b>{address}</b></div>
        </div>

        <div className="hm-sub">Contact person</div>
        <div className="hd-grid">
          <Item label="Name">{h.contactPersonName}</Item>
          <Item label="Phone">{h.contactPersonPhone}</Item>
          <Item label="Email">{h.contactPersonEmail}</Item>
        </div>

        <div className="hm-sub">Admins with access</div>
        <div className="hd-grid">
          <div className="hd-item full">
            {h.admins.length === 0 ? <b>—</b> : (
              <div className="hd-chips">{h.admins.map((a) => <span key={a.id} className="am-role admin" title={a.email}>{a.name}</span>)}</div>
            )}
          </div>
        </div>

        {h.notes && (<><div className="hm-sub">Internal notes</div>
          <div className="hd-grid"><div className="hd-item full"><b style={{ fontWeight: 500 }}>{h.notes}</b></div></div></>)}

        <div className="hd-foot">Added {date(h.createdAt)} · Last updated {date(h.updatedAt)}</div>
      </section>
    </div>
  );
}
