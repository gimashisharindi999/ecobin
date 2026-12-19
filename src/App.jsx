import {
  AlertTriangle,
  ExternalLink,
  LocateFixed,
  Navigation,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import AuthScreen from './components/Auth/AuthScreen.jsx';
import InteractiveMap from './components/Map/InteractiveMap.jsx';
import MapLegend from './components/Map/MapLegend.jsx';
import SmartBinCard from './components/Map/SmartBinCard.jsx';
import TopSearchAndFilters from './components/Map/TopSearchAndFilters.jsx';
import MapSettingsModal from './components/Modals/MapSettingsModal.jsx';
import QRScannerModal from './components/Modals/QRScannerModal.jsx';
import ReportGarbageModal from './components/Modals/ReportGarbageModal.jsx';
import BottomNav from './components/Navigation/BottomNav.jsx';
import HomeView from './components/Views/HomeView.jsx';
import ProfileView from './components/Views/ProfileView.jsx';
import RewardsView from './components/Views/RewardsView.jsx';
import {
  fetchCurrentUser,
  fetchLocations,
  fetchNearestAvailableBin,
  fetchProfileBundle,
  getStoredToken,
  logoutAccount,
  setStoredToken,
  simulateBinTelemetry,
  subscribeToLocationUpdates,
} from './services/api.js';
import {
  calculateDistanceMeters,
  estimateEtaMinutes,
  formatDistance,
} from './utils/geo.js';
import {
  INITIAL_REPORTS,
  INITIAL_USER_PROFILE,
  REWARDS_CATALOG,
} from '../server/data/seedLocations.js';

// Default coordinates near SLTC Campus / Colombo corridor when Geolocation is unavailable
const DEFAULT_SL_COORDS = {
  lat: 6.8612,
  lng: 80.0885,
  accuracy: 250,
  isFallback: true,
};

export default function App() {
  const [authReady, setAuthReady] = useState(() => !getStoredToken());
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('map');
  const [locations, setLocations] = useState([]);
  const [userCoords, setUserCoords] = useState(DEFAULT_SL_COORDS);
  const [selectedLocationId, setSelectedLocationId] = useState('BIN001');

  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [selectedWasteCategories, setSelectedWasteCategories] = useState([]);

  const [directionsTarget, setDirectionsTarget] = useState(null);
  const [routeSummary, setRouteSummary] = useState(null);
  const [recenterSignal, setRecenterSignal] = useState(null);

  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [scannerModalOpen, setScannerModalOpen] = useState(false);
  const [scannerPreselect, setScannerPreselect] = useState(null);
  const [mapSettingsOpen, setMapSettingsOpen] = useState(false);

  const [googleApiKey, setGoogleApiKey] = useState(() => {
    return (
      import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
      localStorage.getItem('ecobin_gmaps_key') ||
      ''
    );
  });
  const [mapEngine, setMapEngine] = useState('leaflet');

  const [profile, setProfile] = useState(INITIAL_USER_PROFILE);
  const [disposalHistory, setDisposalHistory] = useState([]);
  const [rewardsCatalog, setRewardsCatalog] = useState(REWARDS_CATALOG);
  const [redeemedRewards, setRedeemedRewards] = useState([]);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3600);
  }, []);

  const detectCurrentLocation = useCallback(() => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        showToast('Geolocation unavailable — using Sri Lanka demo coordinates.');
        resolve(DEFAULT_SL_COORDS);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            isFallback: false,
          };
          setUserCoords(coords);
          setRecenterSignal({ coords, zoom: 14, ts: Date.now() });
          resolve(coords);
        },
        () => {
          showToast('Location permission declined — centered on Sri Lanka prototype area.');
          setRecenterSignal({ coords: DEFAULT_SL_COORDS, zoom: 13, ts: Date.now() });
          resolve(DEFAULT_SL_COORDS);
        },
        { enableHighAccuracy: true, timeout: 7000 }
      );
    });
  }, [showToast]);

  // Check saved auth session on mount
  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    fetchCurrentUser()
      .then((res) => {
        if (res.profile) {
          setProfile(res.profile);
          setIsAuthenticated(true);
        }
      })
      .catch(() => {
        setStoredToken('');
      })
      .finally(() => {
        setAuthReady(true);
      });
  }, []);

  // Load map data & live telemetry once authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    detectCurrentLocation();

    fetchLocations(DEFAULT_SL_COORDS).then((locs) => {
      setLocations(locs);
    });

    fetchProfileBundle().then((bundle) => {
      if (bundle.profile) setProfile(bundle.profile);
      if (bundle.disposalHistory) setDisposalHistory(bundle.disposalHistory);
      if (bundle.rewardsCatalog) setRewardsCatalog(bundle.rewardsCatalog);
      if (bundle.redeemedRewards) setRedeemedRewards(bundle.redeemedRewards);
      if (bundle.reports) setReports(bundle.reports);
    });

    const unsubscribe = subscribeToLocationUpdates((updatedLocations) => {
      setIsLiveConnected(true);
      setLocations(updatedLocations);
    });

    return () => {
      unsubscribe();
    };
  }, [isAuthenticated, detectCurrentLocation]);

  // Enrich locations with live distance from userCoords
  const enrichedLocations = useMemo(() => {
    return locations.map((loc) => ({
      ...loc,
      distanceMeters: userCoords
        ? calculateDistanceMeters(userCoords.lat, userCoords.lng, loc.lat, loc.lng)
        : loc.distanceMeters,
    }));
  }, [locations, userCoords]);

  // Filtered locations for map markers
  const filteredLocations = useMemo(() => {
    return enrichedLocations.filter((loc) => {
      if (locationFilter === 'available') {
        if (loc.type !== 'smart_bin' || loc.status !== 'available') return false;
      } else if (locationFilter === 'recycling_centre') {
        if (loc.type !== 'recycling_centre') return false;
      } else if (locationFilter === 'collection_point') {
        if (loc.type !== 'collection_point') return false;
      }

      if (selectedWasteCategories.length > 0) {
        const matchesWaste = selectedWasteCategories.some((cat) =>
          loc.acceptedWaste.includes(cat)
        );
        if (!matchesWaste) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesText =
          loc.id.toLowerCase().includes(q) ||
          loc.name.toLowerCase().includes(q) ||
          loc.area.toLowerCase().includes(q) ||
          loc.district.toLowerCase().includes(q);
        if (!matchesText) return false;
      }

      return true;
    });
  }, [enrichedLocations, locationFilter, selectedWasteCategories, searchQuery]);

  const selectedLocation = useMemo(
    () => enrichedLocations.find((l) => l.id === selectedLocationId) || null,
    [enrichedLocations, selectedLocationId]
  );

  function handleToggleWasteCategory(category) {
    setSelectedWasteCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  }

  async function handleFindNearest() {
    const activeWaste =
      selectedWasteCategories.length === 1 ? selectedWasteCategories[0] : 'All';
    const nearest = await fetchNearestAvailableBin(userCoords, activeWaste);
    if (!nearest) {
      showToast('No available smart bins match the current filter.');
      return;
    }
    setLocationFilter('all');
    setSelectedLocationId(nearest.id);
    setRecenterSignal({
      coords: { lat: nearest.lat, lng: nearest.lng },
      zoom: 15,
      ts: Date.now(),
    });
    showToast(
      `Nearest bin: ${nearest.id} – ${nearest.name} (${formatDistance(
        calculateDistanceMeters(userCoords.lat, userCoords.lng, nearest.lat, nearest.lng)
      )})`
    );
  }

  function handleGetDirections(loc) {
    setDirectionsTarget(loc);
    const dist = calculateDistanceMeters(userCoords.lat, userCoords.lng, loc.lat, loc.lng);
    setRouteSummary({
      distanceText: formatDistance(dist),
      durationText: `${estimateEtaMinutes(dist, 'walk')} walk • ${estimateEtaMinutes(dist, 'drive')} drive`,
      mode: 'Direct Route',
    });
  }

  function handleOpenScanner(loc = null) {
    setScannerPreselect(loc);
    setScannerModalOpen(true);
  }

  function handleSaveGoogleKey(key) {
    setGoogleApiKey(key);
    if (key) {
      localStorage.setItem('ecobin_gmaps_key', key);
      showToast('Google Maps API key applied.');
    } else {
      localStorage.removeItem('ecobin_gmaps_key');
      showToast('Switched to interactive demo map.');
    }
  }

  async function handleSimulateTelemetry(id, capacity) {
    try {
      const res = await simulateBinTelemetry(id, capacity);
      setLocations((prev) => prev.map((l) => (l.id === id ? res.location : l)));
      showToast(`${id} updated to ${capacity}% capacity.`);
    } catch {
      // Local fallback update
      setLocations((prev) =>
        prev.map((l) =>
          l.id === id
            ? {
                ...l,
                capacity,
                status: capacity >= 90 ? 'full' : capacity >= 70 ? 'almost_full' : 'available',
                lastUpdated: new Date().toISOString(),
              }
            : l
        )
      );
      showToast(`${id} updated locally to ${capacity}%.`);
    }
  }

  async function handleLogout() {
    await logoutAccount();
    setIsAuthenticated(false);
    setActiveTab('map');
    showToast('You have been signed out.');
  }

  if (!authReady) {
    return (
      <div className="auth-page">
        <div className="live-pill">Loading EcoBin Sri Lanka…</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuthScreen
        onAuthenticated={(userProfile, welcomeMsg) => {
          setProfile(userProfile);
          setIsAuthenticated(true);
          setActiveTab('map');
          if (welcomeMsg) showToast(welcomeMsg);
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      {toast && (
        <div className="toast-banner" role="status">
          <span>{toast}</span>
        </div>
      )}

      <main className="app-main">
        {activeTab === 'map' && (
          <div className="map-screen">
            <InteractiveMap
              apiKey={googleApiKey}
              engine={mapEngine}
              onEngineResolved={setMapEngine}
              locations={filteredLocations}
              selectedLocation={selectedLocation}
              onSelectLocation={(loc) => setSelectedLocationId(loc ? loc.id : null)}
              userCoords={userCoords}
              directionsTarget={directionsTarget}
              onRouteComputed={setRouteSummary}
              recenterSignal={recenterSignal}
            />

            <TopSearchAndFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              allLocations={enrichedLocations}
              locationFilter={locationFilter}
              onLocationFilterChange={setLocationFilter}
              selectedWasteCategories={selectedWasteCategories}
              onToggleWasteCategory={handleToggleWasteCategory}
              onSelectSearchResult={(loc) => {
                setSelectedLocationId(loc.id);
                setRecenterSignal({
                  coords: { lat: loc.lat, lng: loc.lng },
                  zoom: 15,
                  ts: Date.now(),
                });
              }}
              onFindNearest={handleFindNearest}
              isLiveConnected={isLiveConnected}
              showLegend={showLegend}
              onToggleLegend={() => setShowLegend((v) => !v)}
              mapEngine={mapEngine}
              onOpenMapSettings={() => setMapSettingsOpen(true)}
            />

            <MapLegend open={showLegend} onClose={() => setShowLegend(false)} />

            {/* Directions Banner */}
            {directionsTarget && (
              <div className="directions-banner">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <Navigation size={18} color="#4ade80" style={{ flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      Route to {directionsTarget.id} – {directionsTarget.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#cbd5e1' }}>
                      {routeSummary?.distanceText} • {routeSummary?.durationText}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${directionsTarget.lat},${directionsTarget.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Open in Google Maps"
                    style={{
                      color: '#4ade80',
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: 4,
                    }}
                  >
                    <ExternalLink size={16} />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setDirectionsTarget(null);
                      setRouteSummary(null);
                    }}
                    aria-label="Clear directions"
                    style={{
                      border: 'none',
                      background: 'rgba(255,255,255,0.15)',
                      color: '#ffffff',
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Right Floating Actions: Current Location + Report Garbage FAB */}
            <div className={`map-right-controls ${selectedLocation ? 'card-open' : ''}`}>
              <button
                type="button"
                className="icon-btn-circle"
                onClick={detectCurrentLocation}
                title="Locate my current position"
                aria-label="Locate my current position"
              >
                <LocateFixed size={20} color="#167d45" />
              </button>

              <button
                type="button"
                className="fab-report"
                onClick={() => setReportModalOpen(true)}
              >
                <AlertTriangle size={17} />
                Report Garbage
              </button>
            </div>

            {/* Smart Bin Information Card */}
            <SmartBinCard
              location={selectedLocation}
              onClose={() => setSelectedLocationId(null)}
              onGetDirections={handleGetDirections}
              onScanQR={(loc) => handleOpenScanner(loc)}
            />
          </div>
        )}

        {activeTab === 'home' && (
          <HomeView
            profile={profile}
            locations={enrichedLocations}
            disposalHistory={disposalHistory}
            onNavigateToMap={() => setActiveTab('map')}
            onSelectBinOnMap={(bin) => {
              setSelectedLocationId(bin.id);
              setActiveTab('map');
              setRecenterSignal({
                coords: { lat: bin.lat, lng: bin.lng },
                zoom: 15,
                ts: Date.now(),
              });
            }}
            onOpenScanner={handleOpenScanner}
            onOpenReport={() => setReportModalOpen(true)}
          />
        )}

        {activeTab === 'rewards' && (
          <RewardsView
            profile={profile}
            rewardsCatalog={rewardsCatalog}
            redeemedRewards={redeemedRewards}
            onRewardRedeemed={(res) => {
              if (res.profile) setProfile(res.profile);
              if (res.voucher) setRedeemedRewards((prev) => [res.voucher, ...prev]);
            }}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            reports={reports}
            locations={enrichedLocations}
            onSimulateBinFill={handleSimulateTelemetry}
            onOpenMapSettings={() => setMapSettingsOpen(true)}
            onProfileUpdated={(updated) => {
              setProfile(updated);
              showToast('Profile details updated.');
            }}
            onLogout={handleLogout}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenScanner={() => handleOpenScanner(selectedLocation)}
      />

      {reportModalOpen && (
        <ReportGarbageModal
          open={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
          userCoords={userCoords}
          onDetectLocation={detectCurrentLocation}
          onReportSubmitted={(res) => {
            if (res.report) setReports((prev) => [res.report, ...prev]);
            if (res.profile) setProfile(res.profile);
          }}
        />
      )}

      {scannerModalOpen && (
        <QRScannerModal
          key={scannerPreselect?.id || 'default-scanner'}
          open={scannerModalOpen}
          onClose={() => setScannerModalOpen(false)}
          initialLocation={scannerPreselect}
          locations={enrichedLocations}
          onDisposalComplete={(res) => {
            if (res.profile) setProfile(res.profile);
            if (res.session) setDisposalHistory((prev) => [res.session, ...prev]);
            if (res.location) {
              setLocations((prev) =>
                prev.map((l) => (l.id === res.location.id ? res.location : l))
              );
            }
          }}
        />
      )}

      <MapSettingsModal
        open={mapSettingsOpen}
        onClose={() => setMapSettingsOpen(false)}
        apiKey={googleApiKey}
        onSaveApiKey={handleSaveGoogleKey}
        activeEngine={mapEngine}
      />
    </div>
  );
}
