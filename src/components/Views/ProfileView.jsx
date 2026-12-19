import {
  Activity,
  Briefcase,
  Building2,
  Check,
  Edit3,
  FileWarning,
  KeyRound,
  Leaf,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { updateUserProfile } from '../../services/api.js';
import { formatRelativeTime } from '../../utils/geo.js';

export default function ProfileView({
  profile,
  reports,
  locations,
  onSimulateBinFill,
  onOpenMapSettings,
  onProfileUpdated,
  onLogout,
}) {
  const sltcBin = locations.find((l) => l.id === 'BIN001');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({
    name: profile.name || '',
    contactNumber: profile.contactNumber || '',
    livesIn: profile.livesIn || '',
    district: profile.district || 'Colombo',
    workStatus: profile.workStatus || 'Employed (Full-time)',
    workplace: profile.workplace || '',
  });

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateUserProfile(draft);
      if (res.profile) onProfileUpdated?.(res.profile);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-scroll">
      <div className="page-container">
        {/* Profile Header */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #167d45, #22a06b)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <User size={28} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: 18 }}>{profile.name}</h1>
                <div style={{ fontSize: 12.5, color: '#72857a', marginTop: 2 }}>
                  {profile.city}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  <span className="badge badge-green">
                    <Leaf size={12} /> {profile.rankTitle}
                  </span>
                  <span className="badge badge-neutral">
                    {profile.totalDisposals} Smart Disposals
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '8px 12px', fontSize: 12.5 }}
                onClick={() => {
                  setDraft({
                    name: profile.name || '',
                    contactNumber: profile.contactNumber || '',
                    livesIn: profile.livesIn || '',
                    district: profile.district || 'Colombo',
                    workStatus: profile.workStatus || 'Employed (Full-time)',
                    workplace: profile.workplace || '',
                  });
                  setEditing((v) => !v);
                }}
              >
                <Edit3 size={14} /> {editing ? 'Cancel' : 'Edit Details'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '8px 12px', fontSize: 12.5, color: '#991b1b', background: '#fee2e2' }}
                onClick={onLogout}
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </div>

          {editing ? (
            <form
              onSubmit={handleSaveProfile}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: 10,
                paddingTop: 12,
                borderTop: '1px solid #e2e8e4',
              }}
            >
              <div className="form-field">
                <label>Full Name</label>
                <input
                  className="select-input"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Contact Number</label>
                <input
                  className="select-input"
                  value={draft.contactNumber}
                  onChange={(e) => setDraft({ ...draft, contactNumber: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Lives In (City / Area)</label>
                <input
                  className="select-input"
                  value={draft.livesIn}
                  onChange={(e) => setDraft({ ...draft, livesIn: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>District</label>
                <input
                  className="select-input"
                  value={draft.district}
                  onChange={(e) => setDraft({ ...draft, district: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Work Status</label>
                <input
                  className="select-input"
                  value={draft.workStatus}
                  onChange={(e) => setDraft({ ...draft, workStatus: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Workplace / Campus</label>
                <input
                  className="select-input"
                  value={draft.workplace}
                  onChange={(e) => setDraft({ ...draft, workplace: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Check size={15} /> {saving ? 'Saving…' : 'Save Profile'}
                </button>
              </div>
            </form>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 10,
                paddingTop: 12,
                borderTop: '1px solid #e2e8e4',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
                <Mail size={15} color="#167d45" />
                <div>
                  <div style={{ fontSize: 11, color: '#72857a' }}>Email</div>
                  <div style={{ fontWeight: 600 }}>{profile.email}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
                <Phone size={15} color="#167d45" />
                <div>
                  <div style={{ fontSize: 11, color: '#72857a' }}>Contact Number</div>
                  <div style={{ fontWeight: 600 }}>{profile.contactNumber || 'Not set'}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
                <MapPin size={15} color="#167d45" />
                <div>
                  <div style={{ fontSize: 11, color: '#72857a' }}>Lives In</div>
                  <div style={{ fontWeight: 600 }}>
                    {profile.livesIn || 'Colombo'} ({profile.district || 'Colombo'})
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
                <Briefcase size={15} color="#167d45" />
                <div>
                  <div style={{ fontSize: 11, color: '#72857a' }}>Work Status</div>
                  <div style={{ fontWeight: 600 }}>{profile.workStatus || 'Member'}</div>
                </div>
              </div>
              {profile.workplace && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
                  <Building2 size={15} color="#167d45" />
                  <div>
                    <div style={{ fontSize: 11, color: '#72857a' }}>Workplace / Campus</div>
                    <div style={{ fontWeight: 600 }}>{profile.workplace}</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Prototype & Real-Time IoT Simulator Controls */}
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Activity size={17} color="#167d45" />
            <strong style={{ fontSize: 14.5 }}>Live IoT Bin Simulation & Map Config</strong>
          </div>
          <p style={{ margin: '0 0 12px', fontSize: 12.5, color: '#4b5e53', lineHeight: 1.5 }}>
            Test real-time marker colour transitions by updating <strong>BIN001 – SLTC Campus</strong> capacity via the backend telemetry API.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '8px 12px', fontSize: 12.5 }}
              onClick={() => onSimulateBinFill('BIN001', 35)}
            >
              Set BIN001 Available (35%)
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '8px 12px', fontSize: 12.5 }}
              onClick={() => onSimulateBinFill('BIN001', 78)}
            >
              Set BIN001 Almost Full (78%)
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '8px 12px', fontSize: 12.5 }}
              onClick={() => onSimulateBinFill('BIN001', 96)}
            >
              Set BIN001 Full (96%)
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '8px 12px', fontSize: 12.5 }}
              onClick={onOpenMapSettings}
            >
              <KeyRound size={14} /> Google Maps API Key
            </button>
          </div>
          {sltcBin && (
            <div style={{ marginTop: 10, fontSize: 12, color: '#72857a' }}>
              Current BIN001 state: <strong>{sltcBin.capacity}%</strong> ({sltcBin.status})
            </div>
          )}
        </section>

        {/* Data Transparency Notice */}
        <section
          className="card"
          style={{ background: '#f8fafc', borderColor: '#e2e8e4' }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <ShieldAlert size={18} color="#475569" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.5 }}>
              <strong>Sample vs Verified Locations:</strong> All 17 prototype stations in Sri Lanka (Colombo, Padukka, Moratuwa, Kandy, Galle) are clearly tagged <code>SAMPLE_PROTOTYPE</code>. Production hardware units synced via PostgreSQL/Firebase IoT feeds are tagged <code>Verified Active Unit</code>.
            </div>
          </div>
        </section>

        {/* Submitted Garbage Reports */}
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <FileWarning size={17} color="#167d45" />
            <strong style={{ fontSize: 14.5 }}>Community Waste Reports ({reports.length})</strong>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {reports.map((rep) => (
              <div
                key={rep.id}
                style={{
                  padding: '12px',
                  borderRadius: 12,
                  background: '#f4f7f5',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 13 }}>{rep.category}</strong>
                  <span className="badge badge-yellow">{rep.status}</span>
                </div>
                <p style={{ margin: 0, fontSize: 12.5, color: '#4b5e53' }}>{rep.description}</p>
                <div style={{ fontSize: 11.5, color: '#72857a' }}>
                  {rep.id} • {rep.addressLabel} • {formatRelativeTime(rep.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
