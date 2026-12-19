import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import {
  INITIAL_LOCATIONS,
  INITIAL_REPORTS,
  INITIAL_USER_PROFILE,
  REWARDS_CATALOG,
} from './data/seedLocations.js';
import { deriveStatusFromCapacity, distanceMeters } from './utils/geo.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '8mb' }));

function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(':');
  if (!salt || !keyHex) return false;
  const derived = scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return timingSafeEqual(derived, keyBuf);
}

function sanitizeUser(user) {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

// In-memory runtime store initialized from Sri Lankan prototype dataset.
// In production, replace with PostgreSQL (`server/schema.sql`) or Firebase Firestore.
let locations = INITIAL_LOCATIONS.map((loc) => ({ ...loc }));
let reports = INITIAL_REPORTS.map((rep) => ({ ...rep }));

const users = [
  {
    ...INITIAL_USER_PROFILE,
    passwordHash: hashPassword('ecobin123'),
  },
];
const sessions = new Map(); // token -> userId

let disposalHistory = [
  {
    id: 'DSP-8821',
    userId: INITIAL_USER_PROFILE.id,
    locationId: 'BIN001',
    locationName: 'SLTC Campus',
    wasteType: 'Plastic',
    weightKg: 0.8,
    pointsEarned: 25,
    createdAt: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
  },
  {
    id: 'DSP-8809',
    userId: INITIAL_USER_PROFILE.id,
    locationId: 'BIN004',
    locationName: 'Independence Square',
    wasteType: 'Paper',
    weightKg: 1.2,
    pointsEarned: 30,
    createdAt: new Date(Date.now() - 52 * 3600 * 1000).toISOString(),
  },
];
let redeemedRewards = [];

function resolveRequestUser(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token && sessions.has(token)) {
    const userId = sessions.get(token);
    const found = users.find((u) => u.id === userId);
    if (found) return { user: found, token };
  }
  return { user: users[0], token: null };
}

// Connected Server-Sent Events (SSE) clients for live telemetry updates
const sseClients = new Set();

function broadcastLocations(changedIds = []) {
  const payload = JSON.stringify({
    type: 'locations_update',
    changedIds,
    locations,
    timestamp: new Date().toISOString(),
  });
  for (const res of sseClients) {
    res.write(`data: ${payload}\n\n`);
  }
}

// Simulated IoT telemetry heartbeat: updates 1-2 smart bins periodically so
// capacity bars and map marker colours react dynamically in real time.
setInterval(() => {
  const smartBins = locations.filter((l) => l.type === 'smart_bin');
  if (smartBins.length === 0) return;

  const pick = smartBins[Math.floor(Math.random() * smartBins.length)];
  let nextCap = pick.capacity;
  let nextStatus = pick.status;

  if (pick.status === 'unavailable') {
    if (Math.random() < 0.2) {
      nextCap = 12;
      nextStatus = 'available';
    }
  } else if (pick.capacity >= 95) {
    nextCap = 10 + Math.floor(Math.random() * 15);
    nextStatus = deriveStatusFromCapacity(nextCap, 'available');
  } else {
    const delta = Math.floor(Math.random() * 9) - 1;
    nextCap = Math.max(5, Math.min(98, pick.capacity + delta));
    nextStatus = deriveStatusFromCapacity(nextCap, 'available');
  }

  if (nextCap !== pick.capacity || nextStatus !== pick.status) {
    pick.capacity = nextCap;
    pick.status = nextStatus;
    pick.lastUpdated = new Date().toISOString();
    broadcastLocations([pick.id]);
  }
}, 9000);

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'ecobin-api',
    storageMode: process.env.DATABASE_URL ? 'postgresql' : 'prototype-memory',
    locationCount: locations.length,
    registeredUsers: users.length,
  });
});

// Authentication & Registration Routes
app.post('/api/auth/register', (req, res) => {
  const {
    name,
    email,
    contactNumber,
    livesIn,
    district = 'Colombo',
    workStatus,
    workplace = '',
    password,
  } = req.body ?? {};

  const trimmedName = String(name || '').trim();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const trimmedPhone = String(contactNumber || '').trim();
  const trimmedLivesIn = String(livesIn || '').trim();
  const trimmedWorkStatus = String(workStatus || '').trim();
  const rawPassword = String(password || '');

  if (trimmedName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (trimmedPhone.length < 7) {
    return res.status(400).json({ error: 'Please enter a valid contact number.' });
  }
  if (trimmedLivesIn.length < 2) {
    return res.status(400).json({ error: 'Please enter where you live.' });
  }
  if (!trimmedWorkStatus) {
    return res.status(400).json({ error: 'Please select your work status.' });
  }
  if (rawPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({
      error: 'An EcoBin account with this email already exists. Please sign in.',
    });
  }

  const newUser = {
    id: `usr-lk-${String(users.length + 1).padStart(3, '0')}`,
    name: trimmedName,
    email: normalizedEmail,
    contactNumber: trimmedPhone,
    livesIn: trimmedLivesIn,
    district: String(district || 'Colombo').trim(),
    city: `${trimmedLivesIn} • ${String(district || 'Colombo').trim()}`,
    workStatus: trimmedWorkStatus,
    workplace: String(workplace || '').trim(),
    ecoPoints: 50,
    totalDisposals: 0,
    totalKgRecycled: 0,
    co2SavedKg: 0,
    streakDays: 1,
    rankTitle: 'Eco Starter',
    passwordHash: hashPassword(rawPassword),
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  const token = randomBytes(24).toString('hex');
  sessions.set(token, newUser.id);

  res.status(201).json({
    token,
    profile: sanitizeUser(newUser),
  });
});

app.post('/api/auth/login', (req, res) => {
  const { identifier, email, password } = req.body ?? {};
  const loginKey = String(identifier || email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!loginKey || !rawPassword) {
    return res.status(400).json({
      error: 'Please enter your email or contact number and password.',
    });
  }

  const normalizedDigits = loginKey.replace(/\s+/g, '');
  const user = users.find(
    (u) =>
      u.email.toLowerCase() === loginKey ||
      u.contactNumber.replace(/\s+/g, '').toLowerCase() === normalizedDigits
  );

  if (!user || !verifyPassword(rawPassword, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid credentials. Please check and try again.' });
  }

  const token = randomBytes(24).toString('hex');
  sessions.set(token, user.id);

  res.json({
    token,
    profile: sanitizeUser(user),
  });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const user = users.find((u) => u.id === sessions.get(token));
  if (!user) {
    return res.status(401).json({ error: 'Session expired' });
  }
  res.json({ profile: sanitizeUser(user) });
});

app.patch('/api/profile', (req, res) => {
  const { user } = resolveRequestUser(req);
  const { name, contactNumber, livesIn, district, workStatus, workplace } = req.body ?? {};

  if (name && String(name).trim().length >= 2) user.name = String(name).trim();
  if (contactNumber && String(contactNumber).trim().length >= 7) {
    user.contactNumber = String(contactNumber).trim();
  }
  if (livesIn && String(livesIn).trim().length >= 2) {
    user.livesIn = String(livesIn).trim();
  }
  if (district && String(district).trim()) {
    user.district = String(district).trim();
  }
  user.city = `${user.livesIn} • ${user.district}`;
  if (workStatus && String(workStatus).trim()) {
    user.workStatus = String(workStatus).trim();
  }
  if (workplace !== undefined) {
    user.workplace = String(workplace).trim();
  }

  res.json({ profile: sanitizeUser(user) });
});

app.get('/api/locations', (req, res) => {
  const { filter = 'all', waste, q = '', lat, lng } = req.query;
  const userLat = lat !== undefined ? Number(lat) : null;
  const userLng = lng !== undefined ? Number(lng) : null;
  const query = String(q).trim().toLowerCase();

  let results = locations.map((loc) => ({
    ...loc,
    distanceMeters:
      userLat !== null && userLng !== null && !Number.isNaN(userLat) && !Number.isNaN(userLng)
        ? distanceMeters(userLat, userLng, loc.lat, loc.lng)
        : null,
  }));

  if (filter === 'available') {
    results = results.filter((l) => l.type === 'smart_bin' && l.status === 'available');
  } else if (filter === 'recycling_centre') {
    results = results.filter((l) => l.type === 'recycling_centre');
  } else if (filter === 'collection_point') {
    results = results.filter((l) => l.type === 'collection_point');
  }

  if (waste && waste !== 'All') {
    const wasteList = String(waste)
      .split(',')
      .map((w) => w.trim())
      .filter(Boolean);
    if (wasteList.length > 0) {
      results = results.filter((l) =>
        wasteList.some((w) => l.acceptedWaste.includes(w))
      );
    }
  }

  if (query) {
    results = results.filter(
      (l) =>
        l.id.toLowerCase().includes(query) ||
        l.name.toLowerCase().includes(query) ||
        l.area.toLowerCase().includes(query) ||
        l.district.toLowerCase().includes(query) ||
        l.subtitle.toLowerCase().includes(query)
    );
  }

  if (userLat !== null && userLng !== null) {
    results.sort((a, b) => (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity));
  }

  res.json({ locations: results });
});

app.get('/api/locations/nearest', (req, res) => {
  const lat = Number(req.query.lat ?? 6.8588);
  const lng = Number(req.query.lng ?? 80.0916);
  const waste = req.query.waste ? String(req.query.waste) : null;

  let candidates = locations.filter(
    (l) => l.type === 'smart_bin' && l.status === 'available'
  );
  if (waste && waste !== 'All') {
    candidates = candidates.filter((l) => l.acceptedWaste.includes(waste));
  }
  if (candidates.length === 0) {
    candidates = locations.filter((l) => l.status !== 'full' && l.status !== 'unavailable');
  }

  const enriched = candidates
    .map((l) => ({
      ...l,
      distanceMeters: distanceMeters(lat, lng, l.lat, l.lng),
    }))
    .sort((a, b) => a.distanceMeters - b.distanceMeters);

  if (enriched.length === 0) {
    return res.status(404).json({ error: 'No available bins found nearby' });
  }

  res.json({ nearest: enriched[0] });
});

app.get('/api/locations/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(
    `data: ${JSON.stringify({
      type: 'connected',
      locations,
      timestamp: new Date().toISOString(),
    })}\n\n`
  );

  sseClients.add(res);
  req.on('close', () => {
    sseClients.delete(res);
  });
});

app.post('/api/locations/:id/telemetry', (req, res) => {
  const { id } = req.params;
  const { capacity, status } = req.body ?? {};
  const loc = locations.find((l) => l.id === id);
  if (!loc) return res.status(404).json({ error: 'Location not found' });

  if (typeof capacity === 'number') {
    loc.capacity = Math.max(0, Math.min(100, Math.round(capacity)));
    loc.status = status || deriveStatusFromCapacity(loc.capacity, 'available');
  } else if (status) {
    loc.status = status;
  }
  loc.lastUpdated = new Date().toISOString();
  broadcastLocations([loc.id]);
  res.json({ location: loc });
});

app.post('/api/disposals', (req, res) => {
  const { user } = resolveRequestUser(req);
  const { locationId, wasteType = 'Plastic', weightKg = 0.6 } = req.body ?? {};
  const loc = locations.find((l) => l.id === locationId);
  if (!loc) {
    return res.status(404).json({ error: 'Smart bin or centre not found' });
  }
  if (loc.status === 'full' || loc.status === 'unavailable') {
    return res.status(409).json({ error: 'This bin is currently full or unavailable' });
  }

  const parsedWeight = Math.max(0.1, Math.min(25, Number(weightKg) || 0.5));
  const pointsMultiplier = wasteType === 'Electronic Waste' ? 50 : wasteType === 'Metal' ? 35 : 25;
  const pointsEarned = Math.max(10, Math.round(parsedWeight * pointsMultiplier));

  const capIncrease = Math.max(2, Math.min(12, Math.round(parsedWeight * 5)));
  loc.capacity = Math.min(100, loc.capacity + capIncrease);
  loc.status = deriveStatusFromCapacity(loc.capacity, loc.status);
  loc.lastUpdated = new Date().toISOString();

  user.ecoPoints += pointsEarned;
  user.totalDisposals += 1;
  user.totalKgRecycled = Number((user.totalKgRecycled + parsedWeight).toFixed(2));
  user.co2SavedKg = Number((user.co2SavedKg + parsedWeight * 1.45).toFixed(2));

  const session = {
    id: `DSP-${Math.floor(1000 + Math.random() * 9000)}`,
    userId: user.id,
    locationId: loc.id,
    locationName: loc.name,
    wasteType,
    weightKg: parsedWeight,
    pointsEarned,
    createdAt: new Date().toISOString(),
  };
  disposalHistory.unshift(session);
  broadcastLocations([loc.id]);

  res.status(201).json({
    session,
    location: loc,
    profile: sanitizeUser(user),
  });
});

app.get('/api/reports', (_req, res) => {
  res.json({ reports });
});

app.post('/api/reports', (req, res) => {
  const { user } = resolveRequestUser(req);
  const { category, description, lat, lng, addressLabel, photoDataUrl } = req.body ?? {};
  if (!category || !description || String(description).trim().length < 5) {
    return res.status(400).json({
      error: 'Please select a report category and provide a short description.',
    });
  }

  const report = {
    id: `REP-2026-${Math.floor(105 + Math.random() * 890)}`,
    userId: user.id,
    category,
    description: String(description).trim(),
    lat: Number(lat) || 6.9271,
    lng: Number(lng) || 79.8612,
    addressLabel: addressLabel || 'Detected GPS Coordinate, Sri Lanka',
    photoUrl: photoDataUrl || null,
    status: 'Submitted to Municipal Queue',
    createdAt: new Date().toISOString(),
  };

  reports.unshift(report);
  user.ecoPoints += 15;
  res.status(201).json({ report, bonusPoints: 15, profile: sanitizeUser(user) });
});

app.get('/api/profile', (req, res) => {
  const { user } = resolveRequestUser(req);
  res.json({
    profile: sanitizeUser(user),
    disposalHistory: disposalHistory.filter((d) => d.userId === user.id),
    rewardsCatalog: REWARDS_CATALOG,
    redeemedRewards: redeemedRewards.filter((r) => r.userId === user.id),
    reports,
  });
});

app.post('/api/rewards/redeem', (req, res) => {
  const { user } = resolveRequestUser(req);
  const { rewardId } = req.body ?? {};
  const reward = REWARDS_CATALOG.find((r) => r.id === rewardId);
  if (!reward) return res.status(404).json({ error: 'Reward not found' });
  if (user.ecoPoints < reward.pointsCost) {
    return res.status(400).json({ error: 'Insufficient Eco Points for this reward' });
  }

  user.ecoPoints -= reward.pointsCost;
  const voucher = {
    id: `VCH-${Math.floor(10000 + Math.random() * 89999)}`,
    userId: user.id,
    rewardId: reward.id,
    title: reward.title,
    partner: reward.partner,
    code: `ECO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    redeemedAt: new Date().toISOString(),
  };
  redeemedRewards.unshift(voucher);

  res.json({ voucher, profile: sanitizeUser(user) });
});

// Serve built React frontend in production / single-server sharing mode
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`EcoBin API server listening on http://localhost:${PORT}`);
});
