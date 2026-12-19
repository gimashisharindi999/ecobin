import L from 'leaflet';
import { useEffect, useRef } from 'react';
import { createMarkerSvgString } from '../../utils/geo.js';

const SRI_LANKA_DEFAULT_CENTER = { lat: 6.8935, lng: 79.92 };

const ECO_GOOGLE_MAP_STYLE = [
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#cfe8f3' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#edf4ef' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#d6e2db' }] },
];

function loadGoogleMapsScript(apiKey) {
  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }
  return new Promise((resolve, reject) => {
    const existing = document.getElementById('ecobin-gmaps-script');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google?.maps));
      existing.addEventListener('error', () => reject(new Error('Google Maps script failed to load')));
      return;
    }

    window.gm_authFailure = () => {
      reject(new Error('Google Maps API key authentication failed'));
    };

    const script = document.createElement('script');
    script.id = 'ecobin-gmaps-script';
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error('Google Maps object unavailable'));
      }
    };
    script.onerror = () => reject(new Error('Network error loading Google Maps JS API'));
    document.head.appendChild(script);
  });
}

export default function InteractiveMap({
  apiKey,
  engine,
  onEngineResolved,
  locations,
  selectedLocation,
  onSelectLocation,
  userCoords,
  directionsTarget,
  onRouteComputed,
  recenterSignal,
}) {
  const containerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const leafletMarkersRef = useRef([]);
  const leafletUserRef = useRef(null);
  const leafletRouteRef = useRef(null);

  const googleMapRef = useRef(null);
  const googleMarkersRef = useRef([]);
  const googleUserRef = useRef(null);
  const googleDirectionsRendererRef = useRef(null);
  const googleFallbackLineRef = useRef(null);

  const callbacksRef = useRef({
    onEngineResolved,
    onSelectLocation,
    onRouteComputed,
  });
  useEffect(() => {
    callbacksRef.current = {
      onEngineResolved,
      onSelectLocation,
      onRouteComputed,
    };
  });
  const initialCenterRef = useRef(userCoords || SRI_LANKA_DEFAULT_CENTER);

  // Initialize either Google Maps JS API or Leaflet fallback
  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;

    function cleanupMaps() {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
      leafletMarkersRef.current = [];
      leafletUserRef.current = null;
      leafletRouteRef.current = null;

      googleMarkersRef.current.forEach((m) => m.setMap(null));
      googleMarkersRef.current = [];
      if (googleUserRef.current) {
        googleUserRef.current.marker?.setMap(null);
        googleUserRef.current.circle?.setMap(null);
        googleUserRef.current = null;
      }
      if (googleDirectionsRendererRef.current) {
        googleDirectionsRendererRef.current.setMap(null);
        googleDirectionsRendererRef.current = null;
      }
      if (googleFallbackLineRef.current) {
        googleFallbackLineRef.current.setMap(null);
        googleFallbackLineRef.current = null;
      }
      googleMapRef.current = null;
      container.innerHTML = '';
    }

    function initLeaflet() {
      cleanupMaps();
      if (cancelled) return;
      callbacksRef.current.onEngineResolved?.('leaflet');

      const center = initialCenterRef.current;
      const startCenter = [center.lat, center.lng];

      const map = L.map(container, {
        center: startCenter,
        zoom: 12,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomleft' }).addTo(map);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      map.on('click', () => {
        callbacksRef.current.onSelectLocation(null);
      });

      leafletMapRef.current = map;
    }

    async function initGoogleMaps() {
      cleanupMaps();
      try {
        const maps = await loadGoogleMapsScript(apiKey);
        if (cancelled) return;

        const startCenter = initialCenterRef.current;
        const map = new maps.Map(container, {
          center: { lat: startCenter.lat, lng: startCenter.lng },
          zoom: 12,
          disableDefaultUI: true,
          zoomControl: true,
          zoomControlOptions: {
            position: maps.ControlPosition.LEFT_BOTTOM,
          },
          styles: ECO_GOOGLE_MAP_STYLE,
          clickableIcons: false,
        });

        map.addListener('click', () => {
          callbacksRef.current.onSelectLocation(null);
        });

        googleMapRef.current = map;
        callbacksRef.current.onEngineResolved?.('google');
      } catch {
        if (!cancelled) {
          initLeaflet();
        }
      }
    }

    if (apiKey && apiKey.trim().length > 10) {
      initGoogleMaps();
    } else {
      initLeaflet();
    }

    return () => {
      cancelled = true;
      cleanupMaps();
    };
  }, [apiKey]);

  // Sync markers whenever locations, selection, or engine change
  useEffect(() => {
    const selectedId = selectedLocation?.id;

    if (engine === 'google' && googleMapRef.current && window.google?.maps) {
      const maps = window.google.maps;
      googleMarkersRef.current.forEach((m) => m.setMap(null));
      googleMarkersRef.current = [];

      locations.forEach((loc) => {
        const isSelected = loc.id === selectedId;
        const svg = createMarkerSvgString(loc, isSelected);
        const iconUrl = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
        const size = isSelected ? new maps.Size(45, 54) : new maps.Size(38, 46);

        const marker = new maps.Marker({
          position: { lat: loc.lat, lng: loc.lng },
          map: googleMapRef.current,
          title: `${loc.id} – ${loc.name}`,
          icon: {
            url: iconUrl,
            scaledSize: size,
            anchor: new maps.Point(size.width / 2, size.height),
          },
          zIndex: isSelected ? 100 : 10,
        });

        marker.addListener('click', () => {
          callbacksRef.current.onSelectLocation(loc);
          googleMapRef.current?.panTo({ lat: loc.lat, lng: loc.lng });
        });

        googleMarkersRef.current.push(marker);
      });
      return;
    }

    if (engine === 'leaflet' && leafletMapRef.current) {
      const map = leafletMapRef.current;
      leafletMarkersRef.current.forEach((m) => m.remove());
      leafletMarkersRef.current = [];

      locations.forEach((loc) => {
        const isSelected = loc.id === selectedId;
        const svg = createMarkerSvgString(loc, isSelected);
        const w = isSelected ? 45 : 38;
        const h = isSelected ? 54 : 46;

        const icon = L.divIcon({
          html: svg,
          className: 'ecobin-marker-icon',
          iconSize: [w, h],
          iconAnchor: [w / 2, h],
        });

        const marker = L.marker([loc.lat, loc.lng], {
          icon,
          zIndexOffset: isSelected ? 500 : 0,
        }).addTo(map);

        marker.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          callbacksRef.current.onSelectLocation(loc);
          map.flyTo([loc.lat, loc.lng], Math.max(map.getZoom(), 14), { duration: 0.45 });
        });

        leafletMarkersRef.current.push(marker);
      });
    }
  }, [locations, selectedLocation?.id, engine]);

  // Sync user current location marker + accuracy ring
  useEffect(() => {
    if (!userCoords) return;

    if (engine === 'google' && googleMapRef.current && window.google?.maps) {
      const maps = window.google.maps;
      if (googleUserRef.current) {
        googleUserRef.current.marker.setPosition(userCoords);
        googleUserRef.current.circle.setCenter(userCoords);
      } else {
        const marker = new maps.Marker({
          position: userCoords,
          map: googleMapRef.current,
          title: 'Your Current Location',
          icon: {
            path: maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#2563EB',
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 3,
          },
          zIndex: 200,
        });
        const circle = new maps.Circle({
          map: googleMapRef.current,
          center: userCoords,
          radius: Math.min(userCoords.accuracy || 180, 400),
          fillColor: '#2563EB',
          fillOpacity: 0.12,
          strokeColor: '#2563EB',
          strokeOpacity: 0.35,
          strokeWeight: 1,
        });
        googleUserRef.current = { marker, circle };
      }
      return;
    }

    if (engine === 'leaflet' && leafletMapRef.current) {
      const map = leafletMapRef.current;
      if (leafletUserRef.current) {
        leafletUserRef.current.marker.setLatLng([userCoords.lat, userCoords.lng]);
        leafletUserRef.current.circle.setLatLng([userCoords.lat, userCoords.lng]);
      } else {
        const marker = L.marker([userCoords.lat, userCoords.lng], {
          icon: L.divIcon({
            className: 'user-location-pulse',
            iconSize: [18, 18],
            iconAnchor: [9, 9],
          }),
          zIndexOffset: 900,
        }).addTo(map);
        const circle = L.circle([userCoords.lat, userCoords.lng], {
          radius: Math.min(userCoords.accuracy || 180, 400),
          color: '#2563EB',
          weight: 1,
          opacity: 0.4,
          fillColor: '#2563EB',
          fillOpacity: 0.12,
        }).addTo(map);
        leafletUserRef.current = { marker, circle };
      }
    }
  }, [userCoords, engine]);

  // Recenter map when user clicks Locate Me or Nearest Bin
  useEffect(() => {
    if (!recenterSignal) return;
    const target = recenterSignal.coords;
    const zoom = recenterSignal.zoom || 14;
    if (!target) return;

    if (engine === 'google' && googleMapRef.current) {
      googleMapRef.current.panTo(target);
      googleMapRef.current.setZoom(zoom);
    } else if (engine === 'leaflet' && leafletMapRef.current) {
      leafletMapRef.current.flyTo([target.lat, target.lng], zoom, { duration: 0.6 });
    }
  }, [recenterSignal, engine]);

  // Render Directions route when directionsTarget is set
  useEffect(() => {
    if (engine === 'google' && googleMapRef.current && window.google?.maps) {
      const maps = window.google.maps;
      if (googleDirectionsRendererRef.current) {
        googleDirectionsRendererRef.current.setMap(null);
      }
      if (googleFallbackLineRef.current) {
        googleFallbackLineRef.current.setMap(null);
      }
      if (!directionsTarget || !userCoords) return;

      const service = new maps.DirectionsService();
      const renderer = new maps.DirectionsRenderer({
        map: googleMapRef.current,
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: '#167D45',
          strokeWeight: 5,
          strokeOpacity: 0.88,
        },
      });
      googleDirectionsRendererRef.current = renderer;

      service.route(
        {
          origin: { lat: userCoords.lat, lng: userCoords.lng },
          destination: { lat: directionsTarget.lat, lng: directionsTarget.lng },
          travelMode: maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === 'OK' && result) {
            renderer.setDirections(result);
            const leg = result.routes[0]?.legs[0];
            callbacksRef.current.onRouteComputed?.({
              distanceText: leg?.distance?.text,
              durationText: leg?.duration?.text,
              mode: 'Google Route',
            });
          } else {
            // Fallback straight-line route if Directions API is disabled on the key
            const line = new maps.Polyline({
              path: [
                { lat: userCoords.lat, lng: userCoords.lng },
                { lat: directionsTarget.lat, lng: directionsTarget.lng },
              ],
              geodesic: true,
              strokeColor: '#167D45',
              strokeOpacity: 0.85,
              strokeWeight: 4,
              map: googleMapRef.current,
            });
            googleFallbackLineRef.current = line;
            const bounds = new maps.LatLngBounds();
            bounds.extend(userCoords);
            bounds.extend({ lat: directionsTarget.lat, lng: directionsTarget.lng });
            googleMapRef.current.fitBounds(bounds, 70);
          }
        }
      );
      return;
    }

    if (engine === 'leaflet' && leafletMapRef.current) {
      const map = leafletMapRef.current;
      if (leafletRouteRef.current) {
        leafletRouteRef.current.remove();
        leafletRouteRef.current = null;
      }
      if (!directionsTarget || !userCoords) return;

      const line = L.polyline(
        [
          [userCoords.lat, userCoords.lng],
          [directionsTarget.lat, directionsTarget.lng],
        ],
        {
          color: '#167D45',
          weight: 5,
          opacity: 0.88,
          dashArray: '10, 8',
        }
      ).addTo(map);
      leafletRouteRef.current = line;
      map.fitBounds(line.getBounds(), { padding: [90, 60] });
    }
  }, [directionsTarget, userCoords, engine]);

  return (
    <div
      ref={containerRef}
      className="map-canvas"
      aria-label="EcoBin interactive waste management map"
    />
  );
}
