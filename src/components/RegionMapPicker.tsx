import React, { useCallback, useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  Map as GoogleMap,
  MapCameraChangedEvent,
  MapCameraProps,
  MapMouseEvent,
  Pin,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Crosshair, Loader2, MapPin, Search } from 'lucide-react';
import { useRegionAutocomplete } from '../hooks/useRegionAutocomplete';
import { StudentRegion } from '../types/classroom';

interface RegionMapPickerProps {
  value: StudentRegion;
  onChange: (region: StudentRegion) => void;
}

const REGION_PRESETS: StudentRegion[] = [
  { label: 'Makkah, Saudi Arabia', lat: 21.4225, lng: 39.8262 },
  { label: 'Dhaka, Bangladesh', lat: 23.8103, lng: 90.4125 },
  { label: 'London, United Kingdom', lat: 51.5072, lng: -0.1276 },
  { label: 'Toronto, Canada', lat: 43.6532, lng: -79.3832 },
  { label: 'Kuala Lumpur, Malaysia', lat: 3.139, lng: 101.6869 },
];

const InnerRegionMap: React.FC<RegionMapPickerProps> = ({ value, onChange }) => {
  const placesLib = useMapsLibrary('places');
  const map = useMap();
  const apiStatus = useApiLoadingStatus();

  const [searchQuery, setSearchQuery] = useState('');
  const [cameraProps, setCameraProps] = useState<MapCameraProps>({
    center: { lat: value.lat, lng: value.lng },
    zoom: 6,
  });
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  const { suggestions, isLoading, resetSession } =
    useRegionAutocomplete(searchQuery);

  useEffect(() => {
    setCameraProps((prev) => ({
      ...prev,
      center: { lat: value.lat, lng: value.lng },
    }));
  }, [value.lat, value.lng]);

  const handleCameraChange = useCallback((ev: MapCameraChangedEvent) => {
    setCameraProps(ev.detail);
  }, []);

  const handleMapClick = useCallback(
    (ev: MapMouseEvent) => {
      const latLng = ev.detail.latLng;
      if (!latLng) return;
      const lat = Number(latLng.lat.toFixed(4));
      const lng = Number(latLng.lng.toFixed(4));
      onChange({
        label: `Pinned Region (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
        lat,
        lng,
      });
    },
    [onChange]
  );

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
        });
        const loc = place.location;
        if (loc) {
          const lat = loc.lat();
          const lng = loc.lng();
          const label =
            place.formattedAddress ||
            place.displayName ||
            suggestion.placePrediction.text.text;
          onChange({ label, lat, lng });
          setCameraProps({ center: { lat, lng }, zoom: 8 });
          if (map && place.viewport) {
            map.fitBounds(place.viewport);
          }
        }
        setSearchQuery('');
        resetSession();
      } catch (err) {
        const msg = String(err ?? '').toUpperCase();
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }
    },
    [placesLib, map, onChange, resetSession]
  );

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported in this browser.');
      return;
    }
    setGeoStatus('Detecting location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        onChange({
          label: `My Location (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
          lat,
          lng,
        });
        setCameraProps({ center: { lat, lng }, zoom: 9 });
        setGeoStatus(null);
      },
      () => {
        setGeoStatus('Location access denied. Search or tap the map instead.');
      },
      { timeout: 8000 }
    );
  };

  const hasFailed =
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="flex flex-col gap-2.5">
      {/* Search Box & Geolocation */}
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your city, country, or region..."
              className="w-full pl-8 pr-8 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
            {isLoading && (
              <Loader2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            className="btn-3d-tactile px-3 py-2 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            title="Use current GPS location"
          >
            <Crosshair className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="hidden sm:inline">My Location</span>
          </button>
        </div>

        {/* Autocomplete Dropdown */}
        {suggestions.length > 0 && (
          <ul
            role="listbox"
            className="absolute z-20 mt-1 w-full rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 shadow-lg max-h-44 overflow-y-auto divide-y divide-slate-100 dark:divide-emerald-400/10"
          >
            {suggestions.map((suggestion, index) => {
              const label = suggestion.placePrediction?.text.text ?? '';
              if (!label) return null;
              return (
                <li key={suggestion.placePrediction?.placeId ?? index}>
                  <button
                    type="button"
                    onClick={() => void handleSelectSuggestion(suggestion)}
                    className="w-full text-left px-3 py-2 text-xs text-slate-800 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 flex items-center gap-2 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Quick Regional Hub Jumps */}
      <div className="flex flex-wrap items-center gap-1.5">
        {REGION_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              onChange(preset);
              setCameraProps({
                center: { lat: preset.lat, lng: preset.lng },
                zoom: 8,
              });
            }}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
              value.label === preset.label
                ? 'bg-emerald-900 dark:bg-emerald-600 text-white border-emerald-900 dark:border-emerald-500'
                : 'bg-slate-50 dark:bg-[#0D211B] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-emerald-400/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-950 dark:hover:text-emerald-100'
            }`}
          >
            {preset.label.split(',')[0]}
          </button>
        ))}
      </div>

      {/* Interactive Google Map Container (explicit height per CF2) */}
      <div className="relative w-full h-[220px] sm:h-[240px] rounded-xl overflow-hidden border border-emerald-950/15 dark:border-emerald-400/20 bg-slate-100 dark:bg-[#06120E] shadow-inner">
        {hasFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-50 dark:bg-[#081511]">
            <MapPin className="w-6 h-6 text-amber-600 dark:text-amber-400 mb-1.5" />
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Map preview unavailable right now
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              You can still select a regional hub above or enter your region name below.
            </p>
          </div>
        ) : (
          <GoogleMap
            {...cameraProps}
            mapId="DEMO_MAP_ID"
            gestureHandling="greedy"
            disableDefaultUI={false}
            streetViewControl={false}
            mapTypeControl={false}
            onCameraChanged={handleCameraChange}
            onClick={handleMapClick}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <AdvancedMarker
              position={{ lat: value.lat, lng: value.lng }}
              title={value.label}
            >
              <Pin
                background="#064E3B"
                borderColor="#D97706"
                glyphColor="#FBBF24"
              />
            </AdvancedMarker>
          </GoogleMap>
        )}
      </div>

      {/* Selected Region Summary & Manual Label Adjustment */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/45 border border-emerald-200/80 dark:border-emerald-400/20 text-xs">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <input
            type="text"
            value={value.label}
            onChange={(e) => onChange({ ...value, label: e.target.value })}
            aria-label="Selected region display name"
            className="w-full bg-transparent font-semibold text-emerald-950 dark:text-emerald-100 focus:outline-none truncate"
          />
        </div>
        <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 shrink-0">
          {value.lat.toFixed(2)}, {value.lng.toFixed(2)}
        </span>
      </div>

      {geoStatus && (
        <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">{geoStatus}</p>
      )}
    </div>
  );
};

export const RegionMapPicker: React.FC<RegionMapPickerProps> = ({
  value,
  onChange,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  if (!apiKey) {
    return (
      <div className="flex flex-col gap-2">
        <div className="rounded-xl p-4 bg-slate-50 dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-center">
          <MapPin className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mx-auto mb-1" />
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Select Your Region
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Choose a regional hub or type your city &amp; country below.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {REGION_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(preset)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                value.label === preset.label
                  ? 'bg-emerald-900 dark:bg-emerald-600 text-white border-emerald-900 dark:border-emerald-500'
                  : 'bg-white dark:bg-[#0D211B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-emerald-400/20'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} language="en">
      <InnerRegionMap value={value} onChange={onChange} />
    </APIProvider>
  );
};
