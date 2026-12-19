import {
  Clock,
  Navigation,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import {
  formatDistance,
  formatRelativeTime,
  getLocationVisuals,
} from '../../utils/geo.js';

export default function SmartBinCard({
  location,
  onClose,
  onGetDirections,
  onScanQR,
}) {
  if (!location) return null;

  const visuals = getLocationVisuals(location);
  const isDisabled = location.status === 'full' || location.status === 'unavailable';

  return (
    <div className="bin-card-container">
      <article className="bin-card" aria-label={`Details for ${location.id}`}>
        {/* Top Row: ID, Name, Close */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span
                style={{
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 700,
                  fontSize: 16,
                  color: '#0f1f17',
                }}
              >
                {location.id} – {location.name}
              </span>
              <span className={`badge ${visuals.badgeClass}`}>{visuals.label}</span>
            </div>
            <div style={{ fontSize: 12.5, color: '#4b5e53', marginTop: 3 }}>
              {location.subtitle} • {location.area}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close bin details"
            style={{
              border: 'none',
              background: '#eef2ef',
              width: 30,
              height: 30,
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#4b5e53',
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Prototype vs Verified Indicator + Last Updated */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginTop: 10,
            flexWrap: 'wrap',
          }}
        >
          <span
            className="badge"
            style={{
              background: location.isVerified ? '#e7f6ee' : '#f1f5f9',
              color: location.isVerified ? '#167d45' : '#475569',
              fontSize: 11,
            }}
          >
            {location.isVerified ? (
              <>
                <ShieldCheck size={12} /> Verified Active Unit
              </>
            ) : (
              <>
                <ShieldAlert size={12} /> Sample Prototype Location
              </>
            )}
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11.5,
              color: '#72857a',
            }}
          >
            <Clock size={12} />
            Updated {formatRelativeTime(location.lastUpdated)}
          </span>
        </div>

        {/* Metrics Grid: Capacity + Distance */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.4fr 1fr',
            gap: 12,
            marginTop: 14,
            padding: '12px 14px',
            background: '#f4f7f5',
            borderRadius: 14,
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 12,
                fontWeight: 600,
                color: '#4b5e53',
                marginBottom: 6,
              }}
            >
              <span>Capacity</span>
              <span style={{ color: visuals.color, fontWeight: 700 }}>
                {location.capacity}%
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${location.capacity}%`,
                  backgroundColor: visuals.color,
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              borderLeft: '1px solid #e2e8e4',
              paddingLeft: 12,
            }}
          >
            <span style={{ fontSize: 11.5, color: '#72857a' }}>Distance</span>
            <span
              style={{
                fontFamily: 'Poppins, sans-serif',
                fontSize: 16,
                fontWeight: 700,
                color: '#0f1f17',
              }}
            >
              {formatDistance(location.distanceMeters)}
            </span>
          </div>
        </div>

        {/* Accepted Waste Categories & Hardware Meta */}
        <div style={{ marginTop: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 6,
            }}
          >
            <span style={{ fontSize: 11.5, fontWeight: 600, color: '#4b5e53' }}>
              Accepted Waste
            </span>
            {location.solarPowered && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 11,
                  color: '#167d45',
                  fontWeight: 600,
                }}
              >
                <Sun size={12} /> Solar Smart Unit
              </span>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {location.acceptedWaste.map((waste) => (
              <span
                key={waste}
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  background: '#e7f6ee',
                  color: '#105e33',
                  fontSize: 11.5,
                  fontWeight: 600,
                }}
              >
                {waste}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            marginTop: 16,
          }}
        >
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onGetDirections(location)}
          >
            <Navigation size={16} />
            Get Directions
          </button>

          <button
            type="button"
            className="btn btn-primary"
            disabled={isDisabled}
            onClick={() => onScanQR(location)}
            title={
              isDisabled
                ? 'This bin is currently full or unavailable'
                : 'Scan QR Code to dispose waste'
            }
          >
            <QrCode size={16} />
            Scan QR Code
          </button>
        </div>
      </article>
    </div>
  );
}
