import {
  Camera,
  CheckCircle2,
  LocateFixed,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { submitGarbageReport } from '../../services/api.js';

const REPORT_CATEGORIES = [
  {
    id: 'Garbage dumped on roads',
    hint: 'Uncollected bags or roadside littering',
  },
  {
    id: 'Blocked drainage',
    hint: 'Plastic/debris obstructing storm drains',
  },
  {
    id: 'Overflowing garbage bin',
    hint: 'Bin full and spilling onto pavement',
  },
  {
    id: 'Illegal waste disposal',
    hint: 'Unauthorized bulk or hazardous dumping',
  },
];

export default function ReportGarbageModal({
  open,
  onClose,
  userCoords,
  onDetectLocation,
  onReportSubmitted,
}) {
  const [category, setCategory] = useState(REPORT_CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [addressLabel, setAddressLabel] = useState('Colombo Municipal Area, Sri Lanka');
  const [coords, setCoords] = useState(userCoords || { lat: 6.9271, lng: 79.8612 });
  const [detecting, setDetecting] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [photoName, setPhotoName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);

  if (!open) return null;

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Please select an image smaller than 5 MB.');
      return;
    }
    setError('');
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoDataUrl(String(reader.result));
    };
    reader.readAsDataURL(file);
  }

  async function handleAutoDetect() {
    setDetecting(true);
    setError('');
    try {
      const detected = await onDetectLocation();
      if (detected) {
        setCoords(detected);
        setAddressLabel(
          `GPS ${detected.lat.toFixed(4)}, ${detected.lng.toFixed(4)} (Auto-detected)`
        );
      }
    } finally {
      setDetecting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (description.trim().length < 5) {
      setError('Please add a brief description (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const result = await submitGarbageReport({
        category,
        description,
        lat: coords.lat,
        lng: coords.lng,
        addressLabel,
        photoDataUrl,
      });
      setSubmittedTicket(result.report);
      onReportSubmitted?.(result);
    } catch (err) {
      setError(err.message || 'Could not submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetAndClose() {
    setDescription('');
    setPhotoDataUrl(null);
    setPhotoName('');
    setSubmittedTicket(null);
    onClose();
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Report Garbage">
      <div className="modal-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 18, color: '#0f1f17' }}>Report Garbage</h2>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#72857a' }}>
              Help keep Sri Lankan streets & drains clean (+15 Eco Points)
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close report modal"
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

        {submittedTicket ? (
          <div style={{ textAlign: 'center', padding: '18px 8px 8px' }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: '#e7f6ee',
                color: '#167d45',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
              }}
            >
              <CheckCircle2 size={32} />
            </div>
            <h3 style={{ margin: 0, fontSize: 18, color: '#0f1f17' }}>
              Report Submitted!
            </h3>
            <p style={{ margin: '8px 0 14px', fontSize: 13.5, color: '#4b5e53' }}>
              Ticket <strong>{submittedTicket.id}</strong> has been logged for municipal cleanup review. You earned <strong>+15 Eco Points</strong>.
            </p>
            <div
              style={{
                background: '#f4f7f5',
                borderRadius: 12,
                padding: 12,
                fontSize: 12.5,
                color: '#4b5e53',
                textAlign: 'left',
                marginBottom: 16,
              }}
            >
              <div>
                <strong>Category:</strong> {submittedTicket.category}
              </div>
              <div style={{ marginTop: 4 }}>
                <strong>Location:</strong> {submittedTicket.lat.toFixed(4)},{' '}
                {submittedTicket.lng.toFixed(4)}
              </div>
              <div style={{ marginTop: 4 }}>
                <strong>Status:</strong> {submittedTicket.status}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleResetAndClose}
            >
              Back to Map
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Photo Upload */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: '#0f1f17',
                  marginBottom: 6,
                }}
              >
                Upload Photograph
              </label>

              {photoDataUrl ? (
                <div
                  style={{
                    position: 'relative',
                    borderRadius: 14,
                    overflow: 'hidden',
                    border: '1px solid #e2e8e4',
                  }}
                >
                  <img
                    src={photoDataUrl}
                    alt="Uploaded waste report preview"
                    style={{ width: '100%', maxHeight: 170, objectFit: 'cover', display: 'block' }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: '#f4f7f5',
                      fontSize: 12,
                    }}
                  >
                    <span style={{ color: '#4b5e53' }}>{photoName || 'Photo attached'}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoDataUrl(null);
                        setPhotoName('');
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#ef4444',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '18px 14px',
                    borderRadius: 14,
                    border: '1.5px dashed #b7e4cc',
                    background: '#f7fbf9',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: '#e7f6ee',
                      color: '#167d45',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Camera size={20} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#167d45' }}>
                    Tap to upload or capture photo
                  </span>
                  <span style={{ fontSize: 11.5, color: '#72857a' }}>
                    JPG, PNG up to 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
              )}
            </div>

            {/* Auto-detected Location */}
            <div
              style={{
                background: '#f4f7f5',
                borderRadius: 14,
                padding: '10px 12px',
                border: '1px solid #e2e8e4',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 600, color: '#0f1f17' }}>
                  Detected Location
                </span>
                <button
                  type="button"
                  onClick={handleAutoDetect}
                  disabled={detecting}
                  style={{
                    border: 'none',
                    background: '#e7f6ee',
                    color: '#167d45',
                    borderRadius: 999,
                    padding: '4px 10px',
                    fontSize: 11.5,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'pointer',
                  }}
                >
                  <LocateFixed size={13} />
                  {detecting ? 'Detecting…' : 'Detect GPS'}
                </button>
              </div>
              <div style={{ fontSize: 12, color: '#4b5e53', marginTop: 5 }}>
                Lat {coords.lat.toFixed(5)}, Lng {coords.lng.toFixed(5)}
              </div>
              <input
                type="text"
                value={addressLabel}
                onChange={(e) => setAddressLabel(e.target.value)}
                placeholder="Landmark or street name"
                style={{
                  marginTop: 6,
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: '1px solid #e2e8e4',
                  background: '#ffffff',
                  fontSize: 12.5,
                  outline: 'none',
                }}
              />
            </div>

            {/* Category Selection */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: '#0f1f17',
                  marginBottom: 6,
                }}
              >
                Report Category
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {REPORT_CATEGORIES.map((item) => {
                  const selected = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 11px',
                        borderRadius: 12,
                        border: selected ? '1.5px solid #167d45' : '1px solid #e2e8e4',
                        background: selected ? '#e7f6ee' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: selected ? '#105e33' : '#0f1f17',
                        }}
                      >
                        {item.id}
                      </div>
                      <div style={{ fontSize: 11, color: '#72857a', marginTop: 2 }}>
                        {item.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="report-description"
                style={{
                  display: 'block',
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: '#0f1f17',
                  marginBottom: 6,
                }}
              >
                Description
              </label>
              <textarea
                id="report-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue (e.g., plastic bottles blocking culvert near bus stop)..."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: '1px solid #e2e8e4',
                  fontSize: 13,
                  resize: 'vertical',
                  outline: 'none',
                }}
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
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', padding: '13px 18px' }}
            >
              <UploadCloud size={17} />
              {submitting ? 'Submitting Report…' : 'Submit Report'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
