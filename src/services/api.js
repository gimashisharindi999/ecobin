import {
  INITIAL_LOCATIONS,
  INITIAL_REPORTS,
  INITIAL_USER_PROFILE,
  REWARDS_CATALOG,
} from '../../server/data/seedLocations.js';
import { calculateDistanceMeters } from '../utils/geo.js';

const API_BASE = '/api';
const TOKEN_KEY = 'ecobin_auth_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export async function loginAccount({ identifier, password }) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
  if (data.token) setStoredToken(data.token);
  return data;
}

export async function registerAccount(payload) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (data.token) setStoredToken(data.token);
  return data;
}

export async function fetchCurrentUser() {
  return request('/auth/me');
}

export async function logoutAccount() {
  try {
    await request('/auth/logout', { method: 'POST' });
  } finally {
    setStoredToken('');
  }
}

export async function updateUserProfile(payload) {
  return request('/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchLocations(userCoords) {
  try {
    const params = userCoords
      ? `?lat=${userCoords.lat}&lng=${userCoords.lng}`
      : '';
    const data = await request(`/locations${params}`);
    return data.locations;
  } catch {
    return INITIAL_LOCATIONS.map((loc) => ({
      ...loc,
      distanceMeters: userCoords
        ? calculateDistanceMeters(userCoords.lat, userCoords.lng, loc.lat, loc.lng)
        : null,
    }));
  }
}

export async function fetchNearestAvailableBin(userCoords, wasteCategory = 'All') {
  try {
    const wasteParam =
      wasteCategory && wasteCategory !== 'All'
        ? `&waste=${encodeURIComponent(wasteCategory)}`
        : '';
    const data = await request(
      `/locations/nearest?lat=${userCoords.lat}&lng=${userCoords.lng}${wasteParam}`
    );
    return data.nearest;
  } catch {
    const candidates = INITIAL_LOCATIONS.filter(
      (l) => l.type === 'smart_bin' && l.status === 'available'
    ).map((l) => ({
      ...l,
      distanceMeters: calculateDistanceMeters(
        userCoords.lat,
        userCoords.lng,
        l.lat,
        l.lng
      ),
    }));
    candidates.sort((a, b) => a.distanceMeters - b.distanceMeters);
    return candidates[0] || null;
  }
}

export async function submitDisposal(payload) {
  return request('/disposals', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitGarbageReport(payload) {
  return request('/reports', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchProfileBundle() {
  try {
    return await request('/profile');
  } catch {
    return {
      profile: INITIAL_USER_PROFILE,
      disposalHistory: [],
      rewardsCatalog: REWARDS_CATALOG,
      redeemedRewards: [],
      reports: INITIAL_REPORTS,
    };
  }
}

export async function redeemReward(rewardId) {
  return request('/rewards/redeem', {
    method: 'POST',
    body: JSON.stringify({ rewardId }),
  });
}

export async function simulateBinTelemetry(locationId, capacity) {
  return request(`/locations/${locationId}/telemetry`, {
    method: 'POST',
    body: JSON.stringify({ capacity }),
  });
}

export function subscribeToLocationUpdates(onLocations) {
  let source;
  try {
    source = new EventSource(`${API_BASE}/locations/stream`);
    source.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (Array.isArray(parsed.locations)) {
          onLocations(parsed.locations, parsed.changedIds || []);
        }
      } catch {
        // Ignore malformed SSE event
      }
    };
  } catch {
    return () => {};
  }

  return () => {
    source?.close();
  };
}
