/**
 * Haversine distance in meters between two lat/lng coordinates.
 */
export function calculateDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatDistance(meters) {
  if (meters === null || meters === undefined || Number.isNaN(meters)) {
    return '—';
  }
  if (meters < 1000) {
    return `${meters} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export function estimateEtaMinutes(meters, mode = 'walk') {
  if (!meters) return '1 min';
  const speedMetersPerMin = mode === 'drive' ? 500 : 80; // ~30 km/h city drive or 4.8 km/h walk
  const mins = Math.max(1, Math.round(meters / speedMetersPerMin));
  return `${mins} min`;
}

/**
 * Marker visual configuration by location type & capacity status:
 * - Green: Available smart bin / collection point
 * - Yellow: Almost-full smart bin
 * - Red: Full or unavailable smart bin
 * - Blue: Recycling centre
 */
export function getLocationVisuals(location) {
  if (location.type === 'recycling_centre') {
    return {
      color: '#2563EB',
      ringColor: '#DBEAFE',
      label: 'Recycling Centre',
      badgeClass: 'badge-blue',
      markerKind: 'centre',
    };
  }

  if (location.status === 'full' || location.status === 'unavailable') {
    return {
      color: '#EF4444',
      ringColor: '#FEE2E2',
      label: location.status === 'unavailable' ? 'Unavailable' : 'Full',
      badgeClass: 'badge-red',
      markerKind: 'bin',
    };
  }

  if (location.status === 'almost_full') {
    return {
      color: '#F59E0B',
      ringColor: '#FEF3C7',
      label: 'Almost Full',
      badgeClass: 'badge-yellow',
      markerKind: 'bin',
    };
  }

  return {
    color: '#22A06B',
    ringColor: '#E7F6EE',
    label: location.type === 'collection_point' ? 'Collection Open' : 'Available',
    badgeClass: 'badge-green',
    markerKind: location.type === 'collection_point' ? 'collection' : 'bin',
  };
}

/**
 * Generates crisp inline SVG pin HTML/data URI shared between Google Maps and Leaflet.
 */
export function createMarkerSvgString(location, isSelected = false) {
  const { color, markerKind } = getLocationVisuals(location);
  const scale = isSelected ? 1.18 : 1;
  const width = Math.round(38 * scale);
  const height = Math.round(46 * scale);

  const innerGlyph =
    markerKind === 'centre'
      ? `<path d="M19 11l3 5h-6l3-5zm-5.5 9.5L16 16l2.5 4.5h-5zm11 0h-5L22 16l2.5 4.5z" fill="#ffffff"/>`
      : markerKind === 'collection'
        ? `<rect x="14" y="13" width="10" height="9" rx="2" fill="none" stroke="#ffffff" stroke-width="2"/><path d="M12 13h14" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`
        : `<path d="M14 14h10l-1 9H15l-1-9zm2-2.5h6v1.5h-6v-1.5z" fill="#ffffff"/>`;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 38 46">
      <defs>
        <filter id="pinShadow" x="-20%" y="-10%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#0f1f17" flood-opacity="0.28"/>
        </filter>
      </defs>
      <path d="M19 2C10.7 2 4 8.7 4 17c0 10.7 13.5 24.4 14.1 25 .5.5 1.3.5 1.8 0C20.5 41.4 34 27.7 34 17 34 8.7 27.3 2 19 2z"
        fill="${color}" stroke="#ffffff" stroke-width="2.5" filter="url(#pinShadow)"/>
      ${innerGlyph}
    </svg>
  `.trim();
}
