import React, { useEffect, useMemo, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { CheckCircle2, Globe2, MapPin, Megaphone, Sparkles } from 'lucide-react';
import { AuthUserAccount, StudentParticipant } from '../types/classroom';

interface WorldCoverageMapProps {
  students: StudentParticipant[];
  registeredAccounts: AuthUserAccount[];
  onTargetUncoveredRegion?: (regionName: string) => void;
  isDarkMode?: boolean;
}

interface WorldRegionDef {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  countriesSummary: string;
  keywords: string[];
}

const WORLD_REGIONS: WorldRegionDef[] = [
  {
    id: 'south-asia',
    name: 'South Asia',
    lat: 23.8103,
    lng: 78.9629,
    radiusMeters: 1650000,
    countriesSummary: 'Bangladesh, Pakistan, India, Sri Lanka',
    keywords: [
      'bd',
      'bangladesh',
      'dhaka',
      'sylhet',
      'chattogram',
      'chittagong',
      'pakistan',
      'karachi',
      'lahore',
      'india',
      'delhi',
      'mumbai',
      'kolkata',
    ],
  },
  {
    id: 'mena',
    name: 'Middle East & North Africa',
    lat: 25.2048,
    lng: 42.6753,
    radiusMeters: 1950000,
    countriesSummary: 'Saudi Arabia, UAE, Qatar, Egypt, Jordan, Morocco, Turkey',
    keywords: [
      'saudi',
      'makkah',
      'madinah',
      'riyadh',
      'jeddah',
      'uae',
      'dubai',
      'abu dhabi',
      'qatar',
      'doha',
      'kuwait',
      'egypt',
      'cairo',
      'jordan',
      'morocco',
      'oman',
      'bahrain',
      'turkey',
      'istanbul',
    ],
  },
  {
    id: 'europe',
    name: 'Europe',
    lat: 50.1109,
    lng: 8.6821,
    radiusMeters: 1550000,
    countriesSummary: 'United Kingdom, France, Germany, Spain, Netherlands',
    keywords: [
      'uk',
      'united kingdom',
      'london',
      'birmingham',
      'manchester',
      'france',
      'paris',
      'germany',
      'berlin',
      'spain',
      'italy',
      'netherlands',
      'sweden',
      'europe',
    ],
  },
  {
    id: 'north-america',
    name: 'North America',
    lat: 41.8781,
    lng: -96.6298,
    radiusMeters: 2300000,
    countriesSummary: 'United States, Canada',
    keywords: [
      'us',
      'usa',
      'united states',
      'chicago',
      'new york',
      'texas',
      'california',
      'ca',
      'canada',
      'toronto',
      'vancouver',
      'montreal',
    ],
  },
  {
    id: 'southeast-asia',
    name: 'Southeast Asia',
    lat: 1.3521,
    lng: 105.8198,
    radiusMeters: 1650000,
    countriesSummary: 'Malaysia, Indonesia, Singapore, Brunei',
    keywords: [
      'my',
      'malaysia',
      'kuala lumpur',
      'indonesia',
      'jakarta',
      'singapore',
      'brunei',
      'thailand',
    ],
  },
  {
    id: 'sub-saharan-africa',
    name: 'Sub-Saharan Africa',
    lat: 6.5244,
    lng: 18.4951,
    radiusMeters: 2150000,
    countriesSummary: 'Nigeria, Kenya, South Africa, Senegal, Somalia',
    keywords: [
      'nigeria',
      'lagos',
      'abuja',
      'kenya',
      'nairobi',
      'south africa',
      'cape town',
      'senegal',
      'somalia',
      'ghana',
      'tanzania',
    ],
  },
  {
    id: 'east-asia-oceania',
    name: 'East Asia & Oceania',
    lat: -23.8688,
    lng: 136.2093,
    radiusMeters: 2150000,
    countriesSummary: 'Australia, New Zealand, Japan, South Korea',
    keywords: [
      'australia',
      'sydney',
      'melbourne',
      'new zealand',
      'auckland',
      'japan',
      'tokyo',
      'korea',
      'seoul',
    ],
  },
  {
    id: 'latin-america',
    name: 'Latin America & Caribbean',
    lat: -14.235,
    lng: -56.9253,
    radiusMeters: 2250000,
    countriesSummary: 'Brazil, Argentina, Mexico, Colombia, Trinidad',
    keywords: [
      'brazil',
      'sao paulo',
      'argentina',
      'mexico',
      'colombia',
      'chile',
      'peru',
      'trinidad',
    ],
  },
];

interface RegionCoverageEntry {
  region: WorldRegionDef;
  covered: boolean;
  students: Array<{ name: string; location: string }>;
}

function classifyRegion(locationText: string): string | null {
  const normalized = ` ${locationText.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')} `;
  for (const region of WORLD_REGIONS) {
    for (const kw of region.keywords) {
      if (normalized.includes(` ${kw} `)) {
        return region.id;
      }
    }
  }
  return null;
}

const CoverageZoneCircles: React.FC<{
  entries: RegionCoverageEntry[];
  onSelectRegion: (id: string) => void;
}> = ({ entries, onSelectRegion }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps?.Circle) return;

    const circles: google.maps.Circle[] = entries.map((entry) => {
      const circle = new google.maps.Circle({
        map,
        center: { lat: entry.region.lat, lng: entry.region.lng },
        radius: entry.region.radiusMeters,
        // Green for covered student world, contrasting Slate-Indigo for uncovered world
        fillColor: entry.covered ? '#10B981' : '#64748B',
        fillOpacity: entry.covered ? 0.36 : 0.24,
        strokeColor: entry.covered ? '#047857' : '#475569',
        strokeOpacity: entry.covered ? 0.85 : 0.65,
        strokeWeight: entry.covered ? 2 : 1.2,
        clickable: true,
      });
      circle.addListener('click', () => onSelectRegion(entry.region.id));
      return circle;
    });

    return () => {
      circles.forEach((c) => c.setMap(null));
    };
  }, [map, entries, onSelectRegion]);

  return null;
};

const CoverageRegionMarker: React.FC<{
  entry: RegionCoverageEntry;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}> = ({ entry, isSelected, onSelect, onClose }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: entry.region.lat, lng: entry.region.lng }}
        onClick={onSelect}
        title={`${entry.region.name} (${entry.covered ? 'Covered' : 'Not Covered'})`}
      >
        <Pin
          background={entry.covered ? '#059669' : '#64748B'}
          borderColor={entry.covered ? '#064E3B' : '#334155'}
          glyphColor="#FFFFFF"
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose}>
          <div className="p-1 max-w-[220px] text-slate-900">
            <p className="text-xs font-bold text-emerald-950">
              {entry.region.name}
            </p>
            <p
              className={`text-[11px] font-semibold mt-0.5 ${
                entry.covered ? 'text-emerald-700' : 'text-slate-600'
              }`}
            >
              {entry.covered
                ? `Covered · ${entry.students.length} Student${
                    entry.students.length === 1 ? '' : 's'
                  }`
                : 'Not Covered Yet'}
            </p>
            <p className="text-[11px] text-slate-600 mt-1">
              {entry.covered
                ? entry.students.map((s) => `${s.name} (${s.location})`).join(', ')
                : `Open for outreach: ${entry.region.countriesSummary}`}
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const InteractiveCoverageGoogleMap: React.FC<{
  filteredEntries: RegionCoverageEntry[];
  selectedRegionId: string | null;
  onSelectRegion: (id: string | null) => void;
}> = ({ filteredEntries, selectedRegionId, onSelectRegion }) => {
  const apiStatus = useApiLoadingStatus();
  const hasFailed =
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE;

  if (hasFailed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-50 dark:bg-[#081511]">
        <Globe2 className="w-7 h-7 text-emerald-700 dark:text-emerald-400 mb-1.5" />
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Interactive Google Map preview unavailable
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          All covered (green) and uncovered (slate) global regions remain itemized below.
        </p>
      </div>
    );
  }

  return (
    <GoogleMap
      defaultCenter={{ lat: 20, lng: 18 }}
      defaultZoom={2}
      mapId="DEMO_MAP_ID"
      gestureHandling="cooperative"
      streetViewControl={false}
      mapTypeControl={false}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      style={{ width: '100%', height: '100%' }}
    >
      <CoverageZoneCircles
        entries={filteredEntries}
        onSelectRegion={(id) => onSelectRegion(id)}
      />
      {filteredEntries.map((entry) => (
        <CoverageRegionMarker
          key={entry.region.id}
          entry={entry}
          isSelected={selectedRegionId === entry.region.id}
          onSelect={() => onSelectRegion(entry.region.id)}
          onClose={() => onSelectRegion(null)}
        />
      ))}
    </GoogleMap>
  );
};

export const WorldCoverageMap: React.FC<WorldCoverageMapProps> = ({
  students,
  registeredAccounts,
  onTargetUncoveredRegion,
  isDarkMode = false,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'covered' | 'uncovered'>('all');
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  const coverageEntries = useMemo<RegionCoverageEntry[]>(() => {
    const bucket = new Map<string, Array<{ name: string; location: string }>>();
    for (const r of WORLD_REGIONS) {
      bucket.set(r.id, []);
    }

    for (const st of students) {
      const matchedAccount = registeredAccounts.find(
        (acc) =>
          acc.id === st.id ||
          acc.fullName.toLowerCase() === st.fullName.toLowerCase()
      );
      const loc = matchedAccount?.region?.label || st.location;
      const regionId = classifyRegion(loc);
      if (regionId) {
        bucket.get(regionId)?.push({ name: st.fullName, location: loc });
      }
    }

    return WORLD_REGIONS.map((region) => {
      const list = bucket.get(region.id) ?? [];
      return {
        region,
        covered: list.length > 0,
        students: list,
      };
    });
  }, [students, registeredAccounts]);

  const coveredRegions = coverageEntries.filter((e) => e.covered);
  const uncoveredRegions = coverageEntries.filter((e) => !e.covered);
  const coveragePct = Math.round(
    (coveredRegions.length / WORLD_REGIONS.length) * 100
  );

  const uniqueCountriesCount = useMemo(() => {
    const tokens = new Set<string>();
    for (const st of students) {
      const parts = st.location.split(',');
      const last = (parts[parts.length - 1] || st.location).trim().toLowerCase();
      if (last) tokens.add(last);
    }
    return tokens.size;
  }, [students]);

  const filteredEntries = useMemo(() => {
    if (filterMode === 'covered') return coveredRegions;
    if (filterMode === 'uncovered') return uncoveredRegions;
    return coverageEntries;
  }, [filterMode, coveredRegions, uncoveredRegions, coverageEntries]);

  return (
    <section className="surface-3d rounded-2xl p-5 flex flex-col gap-4">
      {/* Header & Global KPI Summary */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Global Student Coverage &amp; Uncovered World Regions</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Green zones mark covered student regions worldwide; slate zones highlight uncovered regions
          </p>
        </div>

        {/* Filter Segmented Control */}
        <div
          role="group"
          aria-label="Filter world regions"
          className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 self-start"
        >
          {(
            [
              { key: 'all', label: `All World (${WORLD_REGIONS.length})` },
              { key: 'covered', label: `Covered Green (${coveredRegions.length})` },
              { key: 'uncovered', label: `Uncovered (${uncoveredRegions.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterMode(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                filterMode === tab.key
                  ? 'bg-emerald-900 dark:bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-emerald-950 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Coverage Progress Bar & Distinct Green vs Slate Legend */}
      <div className="rounded-xl p-3.5 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-bold text-emerald-950 dark:text-emerald-100 font-mono-tabular">
              {coveragePct}% World Region Reach ({coveredRegions.length} of{' '}
              {WORLD_REGIONS.length} macro-regions)
            </span>
            <span className="text-slate-600 dark:text-slate-400 font-mono-tabular">
              · {uniqueCountriesCount} Active Countries · {students.length} Total Students
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <span className="w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-emerald-700/40" />
              Covered (Green)
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="w-3 h-3 rounded-full bg-slate-500 ring-2 ring-slate-400/40" />
              Rest of World (Uncovered)
            </span>
          </div>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-700 to-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${coveragePct}%` }}
          />
        </div>
      </div>

      {/* Interactive Map Container (explicit height) */}
      <div className="relative w-full h-[320px] sm:h-[340px] rounded-2xl overflow-hidden border border-emerald-950/15 dark:border-emerald-400/20 bg-slate-100 dark:bg-[#06120E] shadow-inner">
        {apiKey ? (
          <APIProvider apiKey={apiKey} language="en">
            <InteractiveCoverageGoogleMap
              filteredEntries={filteredEntries}
              selectedRegionId={selectedRegionId}
              onSelectRegion={setSelectedRegionId}
            />
          </APIProvider>
        ) : (
          <div
            className={`w-full h-full p-4 flex flex-col justify-between ${
              isDarkMode ? 'bg-[#071611]' : 'bg-[#F3F8F5]'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Global Coverage Atlas (Green = Covered · Slate = Uncovered)
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Click any region card below for details
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-auto">
              {filteredEntries.map((entry) => (
                <button
                  key={entry.region.id}
                  type="button"
                  onClick={() => setSelectedRegionId(entry.region.id)}
                  className={`rounded-xl p-3 border text-left transition-all ${
                    entry.covered
                      ? 'bg-emerald-500/20 dark:bg-emerald-600/30 border-emerald-600 dark:border-emerald-400'
                      : 'bg-slate-200/80 dark:bg-slate-800/75 border-slate-400/60 dark:border-slate-600'
                  } ${
                    selectedRegionId === entry.region.id
                      ? 'ring-2 ring-emerald-500'
                      : ''
                  }`}
                >
                  <p
                    className={`text-xs font-bold truncate ${
                      entry.covered
                        ? 'text-emerald-950 dark:text-emerald-100'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {entry.region.name}
                  </p>
                  <p className="text-[11px] font-semibold mt-1 font-mono-tabular text-slate-700 dark:text-slate-300">
                    {entry.covered
                      ? `${entry.students.length} student(s)`
                      : 'Uncovered (0)'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2-Column Covered (Green) vs Not Covered (Slate) Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Covered World Regions */}
        <div className="rounded-xl p-4 bg-emerald-50/75 dark:bg-emerald-950/40 border border-emerald-300/80 dark:border-emerald-500/30 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Covered Regions — Green ({coveredRegions.length})</span>
            </h3>
            <span className="text-[11px] font-mono-tabular font-semibold text-emerald-800 dark:text-emerald-300">
              {students.length} Enrolled
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {coveredRegions.map((entry) => (
              <div
                key={entry.region.id}
                onClick={() => setSelectedRegionId(entry.region.id)}
                className="rounded-xl p-3 bg-white dark:bg-[#081511] border border-emerald-300/80 dark:border-emerald-500/30 cursor-pointer hover:border-emerald-500 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-950 dark:text-emerald-100">
                    {entry.region.name}
                  </span>
                  <span className="text-[11px] font-mono-tabular font-bold text-emerald-700 dark:text-emerald-300">
                    {entry.students.length} Student
                    {entry.students.length === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                  {entry.students
                    .map((s) => `${s.name} (${s.location})`)
                    .join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Not Covered World Regions */}
        <div className="rounded-xl p-4 bg-slate-100/85 dark:bg-slate-900/45 border border-slate-300/80 dark:border-slate-700 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              <span>Rest of World — Not Covered ({uncoveredRegions.length})</span>
            </h3>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              Outreach Needed
            </span>
          </div>

          {uncoveredRegions.length === 0 ? (
            <div className="rounded-xl p-4 bg-white dark:bg-[#081511] border border-emerald-300 dark:border-emerald-500/30 text-xs font-semibold text-emerald-800 dark:text-emerald-300 text-center">
              MashaAllah — every global macro-region has active students enrolled!
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {uncoveredRegions.map((entry) => (
                <div
                  key={entry.region.id}
                  onClick={() => setSelectedRegionId(entry.region.id)}
                  className="rounded-xl p-3 bg-white dark:bg-[#081511] border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 cursor-pointer hover:border-slate-400 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {entry.region.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Not covered: {entry.region.countriesSummary}
                    </p>
                  </div>
                  {onTargetUncoveredRegion && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTargetUncoveredRegion(entry.region.name);
                      }}
                      className="btn-3d-tactile px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 shrink-0"
                    >
                      <Megaphone className="w-3 h-3" />
                      <span>Invite Region</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
