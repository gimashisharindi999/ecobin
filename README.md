# EcoBin Sri Lanka — Smart Waste & Recycling Map Platform

EcoBin connects Sri Lankan citizens with smart garbage bins, recycling centres, and collection points to reduce urban pollution, prevent drainage blockages, and reward responsible recycling.

## Features Implemented
- **Full-Screen Interactive Map**: Supports **Google Maps JavaScript API** (`VITE_GOOGLE_MAPS_API_KEY`) with automatic fallback to an interactive Leaflet/CartoDB map when no API key is configured.
- **Colour-Coded Smart Markers**:
  - Green: Available smart bin (`< 70%`)
  - Yellow: Almost-full smart bin (`70%–89%`)
  - Red: Full or unavailable smart bin (`90%+`)
  - Blue: Recycling centre
- **Search & Multi-Dimensional Filters**: Live search across IDs, landmarks, and areas; filter by `All Locations`, `Available Bins`, `Recycling Centres`, `Collection Points`, plus waste categories (`Plastic`, `Paper`, `Glass`, `Metal`, `Electronic Waste`) and one-tap **Nearest Bin** discovery.
- **Smart Bin Information Card**: Displays bin ID, location name, distance, animated capacity progress bar, status, accepted waste categories, last updated timestamp, **Sample Prototype** vs **Verified Active Unit** badge, **Get Directions**, and **Scan QR Code**.
- **Garbage Reporting**: Floating Action Button (`Report Garbage`) with photo upload preview, browser Geolocation API auto-detection, category selection (`Garbage dumped on roads`, `Blocked drainage`, `Overflowing garbage bin`, `Illegal waste disposal`), and ticket submission.
- **Real-Time Telemetry & Backend API**: Express REST + Server-Sent Events (`/api/locations/stream`) backend (`server/index.js`) and production PostgreSQL schema (`server/schema.sql`).

## Running Locally
```bash
npm install
npm run dev:full
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001`
