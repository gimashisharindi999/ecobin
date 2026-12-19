import { Award, CheckCircle2, QrCode, ScanLine, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { submitDisposal } from '../../services/api.js';

export default function QRScannerModal({
  open,
  onClose,
  initialLocation,
  locations,
  onDisposalComplete,
}) {
  const availableBins = locations.filter(
    (l) => l.status !== 'full' && l.status !== 'unavailable'
  );

  const initialTarget =
    initialLocation &&
    initialLocation.status !== 'full' &&
    initialLocation.status !== 'unavailable'
      ? initialLocation
      : availableBins[0] || locations[0];

  const [selectedBinId, setSelectedBinId] = useState(initialTarget?.id || 'BIN001');
  const [wasteType, setWasteType] = useState(initialTarget?.acceptedWaste?.[0] || 'Plastic');
  const [weightKg, setWeightKg] = useState(0.8);
  const [scanningState, setScanningState] = useState(initialLocation ? 'verified' : 'ready');
  const [resultData, setResultData] = useState(null);
  const [error, setError] = useState('');

  const activeBin =
    locations.find((l) => l.id === selectedBinId) || availableBins[0] || locations[0];

  if (!open) return null;

  const multiplier =
    wasteType === 'Electronic Waste' ? 50 : wasteType === 'Metal' ? 35 : 25;
  const previewPoints = Math.max(10, Math.round(weightKg * multiplier));

  function handleSimulateScan() {
    setError('');
    setScanningState('scanning');
    setTimeout(() => {
      setScanningState('verified');
    }, 650);
  }

  async function handleConfirmDisposal() {
    if (!activeBin) return;
    setError('');
    try {
      const res = await submitDisposal({
        locationId: activeBin.id,
        wasteType,
        weightKg,
      });
      setResultData(res);
      setScanningState('completed');
      onDisposalComplete?.(res);
    } catch (err) {
      setError(err.message || 'Disposal session could not be recorded.');
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Scan Smart Bin QR">
      <div className="modal-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: '#e7f6ee',
                color: '#167d45',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <QrCode size={20} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 17.5, color: '#0f1f17' }}>
                Smart Bin QR Scanner
              </h2>
              <p style={{ margin: 0, fontSize: 12, color: '#72857a' }}>
                Unlock bin hatch & earn Eco Points
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR scanner"
            style={{
              border: 'none',
              background: '#eef2ef',
              width: 34,
              height: 34,
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#4b5e53',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {scanningState === 'completed' && resultData ? (
          <div style={{ textAlign: 'center', padding: '16px 8px 6px' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: '#e7f6ee',
                color: '#167d45',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
              }}
            >
              <CheckCircle2 size={34} />
            </div>
            <h3 style={{ margin: 0, fontSize: 19, color: '#0f1f17' }}>
              Disposal Verified!
            </h3>
            <p style={{ margin: '8px 0 14px', fontSize: 13.5, color: '#4b5e53' }}>
              Thank you for recycling <strong>{resultData.session.weightKg} kg</strong> of{' '}
              <strong>{resultData.session.wasteType}</strong> at{' '}
              <strong>
                {resultData.location.id} – {resultData.location.name}
              </strong>
              .
            </p>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 18px',
                borderRadius: 999,
                background: 'linear-gradient(135deg, #167d45, #22a06b)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 15,
                marginBottom: 18,
              }}
            >
              <Award size={18} />+{resultData.session.pointsEarned} Eco Points Earned
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={onClose}
            >
              Done
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Viewfinder */}
            <div
              style={{
                position: 'relative',
                borderRadius: 18,
                background: 'linear-gradient(145deg, #0f1f17, #173526)',
                padding: '22px 18px',
                color: '#ffffff',
                textAlign: 'center',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: 148,
                  height: 148,
                  margin: '0 auto 12px',
                  borderRadius: 18,
                  border: '2px dashed rgba(34, 160, 107, 0.85)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <ScanLine
                  size={44}
                  color={scanningState === 'verified' ? '#4ade80' : '#22a06b'}
                />
                <span style={{ fontSize: 11.5, color: '#cbd5e1' }}>
                  {scanningState === 'scanning'
                    ? 'Reading EcoBin QR…'
                    : scanningState === 'verified'
                      ? activeBin?.qrCode || `ECOBIN:LK:${activeBin?.id}`
                      : 'Align Smart Bin QR'}
                </span>
              </div>

              {scanningState === 'ready' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSimulateScan}
                  style={{ padding: '9px 18px', fontSize: 13 }}
                >
                  <Sparkles size={15} /> Scan Selected Bin QR
                </button>
              )}
              {scanningState === 'verified' && (
                <span className="badge badge-green" style={{ fontSize: 12 }}>
                  <CheckCircle2 size={13} /> Hatch Unlocked: {activeBin?.id} – {activeBin?.name}
                </span>
              )}
            </div>

            {/* Bin Selector */}
            <div>
              <label
                htmlFor="qr-bin-select"
                style={{
                  display: 'block',
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: '#0f1f17',
                  marginBottom: 6,
                }}
              >
                Smart Bin / Drop Point
              </label>
              <select
                id="qr-bin-select"
                value={selectedBinId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedBinId(nextId);
                  const found = locations.find((l) => l.id === nextId);
                  if (found && !found.acceptedWaste.includes(wasteType)) {
                    setWasteType(found.acceptedWaste[0] || 'Plastic');
                  }
                }}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: '1px solid #e2e8e4',
                  background: '#ffffff',
                  fontSize: 13,
                }}
              >
                {availableBins.map((bin) => (
                  <option key={bin.id} value={bin.id}>
                    {bin.id} – {bin.name} ({bin.capacity}% full)
                  </option>
                ))}
              </select>
            </div>

            {/* Waste Type */}
            <div>
              <span
                style={{
                  display: 'block',
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: '#0f1f17',
                  marginBottom: 6,
                }}
              >
                Recyclable Waste Category
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {(activeBin?.acceptedWaste || ['Plastic', 'Paper', 'Metal']).map((type) => {
                  const selected = wasteType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      className={`filter-chip waste-chip ${selected ? 'active' : ''}`}
                      onClick={() => setWasteType(type)}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Estimated Weight Slider */}
            <div
              style={{
                background: '#f4f7f5',
                padding: '12px 14px',
                borderRadius: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                <span>Estimated Weight</span>
                <span style={{ color: '#167d45' }}>
                  {weightKg.toFixed(1)} kg (+{previewPoints} pts)
                </span>
              </div>
              <input
                type="range"
                min="0.2"
                max="5.0"
                step="0.2"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#167d45' }}
              />
            </div>

            {error && (
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: '#fee2e2',
                  color: '#991b1b',
                  fontSize: 12.5,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConfirmDisposal}
              disabled={scanningState === 'scanning'}
              style={{ width: '100%', padding: '13px 18px' }}
            >
              <CheckCircle2 size={17} />
              Complete Disposal (+{previewPoints} Eco Points)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
