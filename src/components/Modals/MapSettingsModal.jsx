import { KeyRound, Map, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';

export default function MapSettingsModal({
  open,
  onClose,
  apiKey,
  onSaveApiKey,
  activeEngine,
}) {
  const [draftKey, setDraftKey] = useState(apiKey || '');

  if (!open) return null;

  function handleSave(e) {
    e.preventDefault();
    onSaveApiKey(draftKey.trim());
    onClose();
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Google Maps Configuration">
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
              <Map size={20} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 17.5, color: '#0f1f17' }}>
                Map Engine Settings
              </h2>
              <p style={{ margin: 0, fontSize: 12, color: '#72857a' }}>
                Active: {activeEngine === 'google' ? 'Google Maps JS API' : 'Interactive Demo Map'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close map settings"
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

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: '#f4f7f5',
              fontSize: 12.5,
              color: '#4b5e53',
              lineHeight: 1.5,
            }}
          >
            EcoBin uses the <strong>Google Maps JavaScript API</strong> when{' '}
            <code>VITE_GOOGLE_MAPS_API_KEY</code> or a runtime key is provided, and seamlessly switches to an interactive Sri Lanka map when no API key is configured.
          </div>

          <div>
            <label
              htmlFor="gmaps-key-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12.5,
                fontWeight: 600,
                color: '#0f1f17',
                marginBottom: 6,
              }}
            >
              <KeyRound size={14} /> Google Maps JavaScript API Key
            </label>
            <input
              id="gmaps-key-input"
              type="text"
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="AIzaSy..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid #e2e8e4',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 11.5,
              color: '#167d45',
            }}
          >
            <ShieldCheck size={15} />
            <span>Stored locally in your browser session only.</span>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ flex: 1 }}
              onClick={() => {
                setDraftKey('');
                onSaveApiKey('');
                onClose();
              }}
            >
              Use Demo Map
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              Apply Key
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
