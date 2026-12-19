import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Leaf,
  MapPin,
  QrCode,
  Recycle,
} from 'lucide-react';
import { formatDistance, formatRelativeTime, getLocationVisuals } from '../../utils/geo.js';

export default function HomeView({
  profile,
  locations,
  disposalHistory,
  onNavigateToMap,
  onSelectBinOnMap,
  onOpenScanner,
  onOpenReport,
}) {
  const availableCount = locations.filter(
    (l) => l.type === 'smart_bin' && l.status === 'available'
  ).length;
  const recyclingCount = locations.filter((l) => l.type === 'recycling_centre').length;

  const nearestBin = locations
    .filter((l) => l.type === 'smart_bin' && l.status === 'available')
    .sort((a, b) => (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity))[0];

  return (
    <div className="page-scroll">
      <div className="page-container">
        {/* Hero Greeting Card */}
        <section
          style={{
            borderRadius: 22,
            padding: '22px 20px',
            background: 'linear-gradient(135deg, #167d45 0%, #22a06b 100%)',
            color: '#ffffff',
            boxShadow: '0 12px 28px rgba(22, 125, 69, 0.24)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, opacity: 0.92 }}>
                <Leaf size={14} /> EcoBin Sri Lanka
              </div>
              <h1 style={{ margin: '6px 0 4px', fontSize: 22, fontWeight: 700 }}>
                Ayubowan, {profile.name.split(' ')[0]}
              </h1>
              <p style={{ margin: 0, fontSize: 13, opacity: 0.9 }}>
                {profile.city} • {profile.rankTitle}
              </p>
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.18)',
                borderRadius: 16,
                padding: '10px 14px',
                textAlign: 'right',
              }}
            >
              <div style={{ fontSize: 11, opacity: 0.9 }}>Eco Points</div>
              <div style={{ fontFamily: 'Poppins, sans-serif', fontSize: 22, fontWeight: 700 }}>
                {profile.ecoPoints}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 10,
              marginTop: 18,
              paddingTop: 14,
              borderTop: '1px solid rgba(255,255,255,0.2)',
            }}
          >
            <div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>Recycled</div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{profile.totalKgRecycled} kg</div>
            </div>
            <div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>CO₂ Saved</div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{profile.co2SavedKg} kg</div>
            </div>
            <div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>Active Streak</div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{profile.streakDays} days</div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          <button
            type="button"
            className="card"
            onClick={onNavigateToMap}
            style={{
              border: '1px solid #e2e8e4',
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#e7f6ee',
                color: '#167d45',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MapPin size={18} />
            </div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>Find Bins</div>
            <div style={{ fontSize: 11.5, color: '#72857a' }}>{availableCount} available</div>
          </button>

          <button
            type="button"
            className="card"
            onClick={() => onOpenScanner(nearestBin)}
            style={{
              border: '1px solid #e2e8e4',
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#dbeafe',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <QrCode size={18} />
            </div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>Scan & Earn</div>
            <div style={{ fontSize: 11.5, color: '#72857a' }}>+25 pts / kg</div>
          </button>

          <button
            type="button"
            className="card"
            onClick={onOpenReport}
            style={{
              border: '1px solid #e2e8e4',
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#fef3c7',
                color: '#b45309',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={18} />
            </div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>Report Waste</div>
            <div style={{ fontSize: 11.5, color: '#72857a' }}>+15 pts bonus</div>
          </button>
        </section>

        {/* Nearest Available Smart Bin */}
        {nearestBin && (
          <section className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14.5 }}>
                <Compass size={17} color="#167d45" /> Nearest Available Smart Bin
              </span>
              <span className="badge badge-green">
                {formatDistance(nearestBin.distanceMeters)}
              </span>
            </div>

            <div style={{ fontWeight: 600, fontSize: 15 }}>
              {nearestBin.id} – {nearestBin.name}
            </div>
            <div style={{ fontSize: 12.5, color: '#72857a', marginTop: 2 }}>
              {nearestBin.area} • Capacity {nearestBin.capacity}% • Sample Prototype Location
            </div>

            <div className="progress-track" style={{ marginTop: 10 }}>
              <div
                className="progress-fill"
                style={{
                  width: `${nearestBin.capacity}%`,
                  backgroundColor: getLocationVisuals(nearestBin).color,
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
              <span style={{ fontSize: 12, color: '#4b5e53' }}>
                {nearestBin.acceptedWaste.join(' | ')}
              </span>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '7px 12px', fontSize: 12.5 }}
                onClick={() => onSelectBinOnMap(nearestBin)}
              >
                View on Map <ArrowRight size={14} />
              </button>
            </div>
          </section>
        )}

        {/* Network Snapshot */}
        <section className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: '#dbeafe',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Recycle size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                Sri Lanka Prototype Network
              </div>
              <div style={{ fontSize: 12.5, color: '#72857a' }}>
                {locations.length} smart stations & {recyclingCount} recycling hubs mapped
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '9px 14px', fontSize: 12.5 }}
            onClick={onNavigateToMap}
          >
            Open Map
          </button>
        </section>

        {/* Recent Disposals */}
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Award size={17} color="#167d45" />
            <strong style={{ fontSize: 14.5 }}>Recent Disposal Activity</strong>
          </div>
          {disposalHistory.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: '#72857a' }}>
              Scan a smart bin QR code to record your first disposal.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {disposalHistory.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: '#f4f7f5',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CheckCircle2 size={18} color="#22a06b" />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>
                        {item.locationId} – {item.locationName}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#72857a' }}>
                        {item.wasteType} • {item.weightKg} kg • {formatRelativeTime(item.createdAt)}
                      </div>
                    </div>
                  </div>
                  <span className="badge badge-green">+{item.pointsEarned} pts</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
