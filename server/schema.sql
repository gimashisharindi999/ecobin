-- EcoBin Smart Waste Management Platform - PostgreSQL Schema
-- Compatible with PostgreSQL 15+ (and optional PostGIS extension)

CREATE TYPE location_type AS ENUM (
  'smart_bin',
  'recycling_centre',
  'collection_point'
);

CREATE TYPE bin_status AS ENUM (
  'available',
  'almost_full',
  'full',
  'unavailable'
);

CREATE TYPE waste_category AS ENUM (
  'Plastic',
  'Paper',
  'Glass',
  'Metal',
  'Electronic Waste'
);

CREATE TYPE report_category AS ENUM (
  'Garbage dumped on roads',
  'Blocked drainage',
  'Overflowing garbage bin',
  'Illegal waste disposal'
);

CREATE TABLE IF NOT EXISTS waste_locations (
  id VARCHAR(24) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  area VARCHAR(120) NOT NULL,
  district VARCHAR(80) NOT NULL DEFAULT 'Colombo',
  type location_type NOT NULL DEFAULT 'smart_bin',
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  capacity_percent SMALLINT NOT NULL DEFAULT 0 CHECK (capacity_percent BETWEEN 0 AND 100),
  status bin_status NOT NULL DEFAULT 'available',
  accepted_waste waste_category[] NOT NULL DEFAULT ARRAY['Plastic', 'Paper']::waste_category[],
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  data_source VARCHAR(32) NOT NULL DEFAULT 'SAMPLE_PROTOTYPE',
  operating_hours VARCHAR(80) DEFAULT '24/7 Smart Access',
  qr_code_payload VARCHAR(120) NOT NULL,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_waste_locations_type_status ON waste_locations (type, status);
CREATE INDEX idx_waste_locations_coords ON waste_locations (latitude, longitude);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  contact_number VARCHAR(32) NOT NULL,
  password_hash TEXT NOT NULL,
  lives_in VARCHAR(160) NOT NULL DEFAULT 'Colombo 07',
  district VARCHAR(80) NOT NULL DEFAULT 'Colombo',
  work_status VARCHAR(80) NOT NULL DEFAULT 'Employed',
  workplace VARCHAR(160),
  eco_points INTEGER NOT NULL DEFAULT 50,
  total_kg_recycled NUMERIC(10, 2) NOT NULL DEFAULT 0,
  co2_saved_kg NUMERIC(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_sessions (
  token VARCHAR(128) PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days')
);

CREATE TABLE IF NOT EXISTS disposal_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  location_id VARCHAR(24) REFERENCES waste_locations(id) ON DELETE CASCADE,
  waste_type waste_category NOT NULL,
  estimated_weight_kg NUMERIC(6, 2) NOT NULL DEFAULT 0.50,
  points_earned INTEGER NOT NULL DEFAULT 15,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS garbage_reports (
  id VARCHAR(24) PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  category report_category NOT NULL,
  description TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  address_label VARCHAR(200),
  photo_url TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
