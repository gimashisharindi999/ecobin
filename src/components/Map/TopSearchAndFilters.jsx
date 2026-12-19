import {
  CheckCircle2,
  Compass,
  Filter,
  Leaf,
  MapPin,
  Recycle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatDistance, getLocationVisuals } from '../../utils/geo.js';

const LOCATION_FILTERS = [
  { id: 'all', label: 'All Locations' },
  { id: 'available', label: 'Available Bins' },
  { id: 'recycling_centre', label: 'Recycling Centres' },
  { id: 'collection_point', label: 'Collection Points' },
];

const WASTE_CATEGORIES = [
  'Plastic',
  'Paper',
  'Glass',
  'Metal',
  'Electronic Waste',
];

export default function TopSearchAndFilters({
  searchQuery,
  onSearchChange,
  allLocations,
  locationFilter,
  onLocationFilterChange,
  selectedWasteCategories,
  onToggleWasteCategory,
  onSelectSearchResult,
  onFindNearest,
  isLiveConnected,
  showLegend,
  onToggleLegend,
  mapEngine,
  onOpenMapSettings,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchMatches = searchQuery.trim()
    ? allLocations
        .filter((loc) => {
          const q = searchQuery.trim().toLowerCase();
          return (
            loc.id.toLowerCase().includes(q) ||
            loc.name.toLowerCase().includes(q) ||
            loc.area.toLowerCase().includes(q) ||
            loc.district.toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : [];

  return (
    <div className="map-top-overlay">
      {/* Search Bar */}
      <div className="search-bar-wrapper" ref={wrapperRef}>
        <div className="search-input-box">
          <span className="brand-pill" title="EcoBin Sri Lanka">
            <Leaf size={13} strokeWidth={2.5} />
            EcoBin
          </span>
          <Search size={17} color="#72857a" style={{ flexShrink: 0 }} />
          <input
            type="text"
            className="search-input"
            value={searchQuery}
            onFocus={() => setDropdownOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setDropdownOpen(true);
            }}
            placeholder="Search for nearby smart bins or recycling centres"
            aria-label="Search for nearby smart bins or recycling centres"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              style={{
                border: 'none',
                background: '#eef2ef',
                width: 24,
                height: 24,
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#4b5e53',
                flexShrink: 0,
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button
          type="button"
          className="icon-btn-circle"
          onClick={onToggleLegend}
          title="Map Legend & Data Source Info"
          aria-label="Toggle map legend"
          style={
            showLegend
              ? { background: '#167d45', color: '#ffffff', borderColor: '#167d45' }
              : undefined
          }
        >
          <Filter size={18} />
        </button>

        {/* Live Search Suggestions Dropdown */}
        {dropdownOpen && searchQuery.trim().length > 0 && (
          <div className="search-dropdown">
            {searchMatches.length === 0 ? (
              <div
                style={{
                  padding: '14px 16px',
                  fontSize: 13,
                  color: '#72857a',
                  textAlign: 'center',
                }}
              >
                No matching bins or centres found in Sri Lanka prototype data.
              </div>
            ) : (
              searchMatches.map((loc) => {
                const visuals = getLocationVisuals(loc);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    className="search-result-item"
                    onClick={() => {
                      onSelectSearchResult(loc);
                      setDropdownOpen(false);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: visuals.color,
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13.5,
                            fontWeight: 600,
                            color: '#0f1f17',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {loc.id} – {loc.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#72857a' }}>
                          {loc.area} • {visuals.label} ({loc.capacity}%)
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#167d45',
                        flexShrink: 0,
                      }}
                    >
                      {formatDistance(loc.distanceMeters)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Primary Location Type Filters */}
      <div className="filter-strip no-scrollbar" role="tablist" aria-label="Location filters">
        <button
          type="button"
          className="filter-chip nearest-chip"
          onClick={onFindNearest}
          title="Locate closest available smart bin"
        >
          <Compass size={14} />
          Nearest Bin
        </button>

        {LOCATION_FILTERS.map((f) => {
          const active = locationFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`filter-chip ${active ? 'active' : ''}`}
              onClick={() => onLocationFilterChange(f.id)}
            >
              {f.id === 'available' && <CheckCircle2 size={13} />}
              {f.id === 'recycling_centre' && <Recycle size={13} />}
              {f.id === 'collection_point' && <MapPin size={13} />}
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Waste Category Filter Pills */}
      <div className="filter-strip no-scrollbar" aria-label="Waste category filters">
        {WASTE_CATEGORIES.map((category) => {
          const active = selectedWasteCategories.includes(category);
          return (
            <button
              key={category}
              type="button"
              className={`filter-chip waste-chip ${active ? 'active' : ''}`}
              onClick={() => onToggleWasteCategory(category)}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Live Telemetry & Data Transparency Strip */}
      <div className="map-meta-row">
        <div className="live-pill">
          <span className="pulse-dot" />
          <span>{isLiveConnected ? 'Live IoT Telemetry' : 'Prototype Sync Active'}</span>
          <span style={{ color: '#94a3b8' }}>•</span>
          <span style={{ color: '#167d45' }}>Sample LK Data</span>
        </div>

        <button
          type="button"
          onClick={onOpenMapSettings}
          className="live-pill"
          style={{ cursor: 'pointer' }}
          title="Configure Google Maps API Key"
        >
          <Sparkles size={12} color="#167d45" />
          <span>
            {mapEngine === 'google' ? 'Google Maps API' : 'Interactive Map (Demo Mode)'}
          </span>
        </button>
      </div>
    </div>
  );
}
