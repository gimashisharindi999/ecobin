import { ShieldAlert, X } from 'lucide-react';

export default function MapLegend({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="legend-popover" role="dialog" aria-label="Map marker legend">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 8,
        }}
      >
        <strong style={{ fontSize: 12.5, color: '#0f1f17' }}>Marker Legend</strong>
        <button
          type="button"
          onClick={onClose}
          style={{
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: '#72857a',
            padding: 2,
          }}
          aria-label="Close legend"
        >
          <X size={14} />
        </button>
      </div>

      <div className="legend-item">
        <span className="legend-dot" style={{ background: '#22A06B' }} />
        <span>Available Smart Bin (&lt;70%)</span>
      </div>
      <div className="legend-item">
        <span className="legend-dot" style={{ background: '#F59E0B' }} />
        <span>Almost-Full Bin (70–89%)</span>
      </div>
      <div className="legend-item">
        <span className="legend-dot" style={{ background: '#EF4444' }} />
        <span>Full / Unavailable (90%+)</span>
      </div>
      <div className="legend-item">
        <span className="legend-dot" style={{ background: '#2563EB' }} />
        <span>Recycling Centre</span>
      </div>

      <div
        style={{
          marginTop: 10,
          paddingTop: 8,
          borderTop: '1px solid #e2e8e4',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 6,
          fontSize: 11,
          color: '#64748b',
          lineHeight: 1.4,
        }}
      >
        <ShieldAlert size={14} style={{ flexShrink: 0, marginTop: 1 }} />
        <span>
          Locations marked <strong>Sample Prototype</strong> use Sri Lankan landmark coordinates for testing and are distinct from verified live IoT units.
        </span>
      </div>
    </div>
  );
}
