import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { motion } from 'framer-motion';
import { Filter, Map, TrendingUp, MapPin, RefreshCw } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import PageWrapper from '@/components/layout/PageWrapper';
import { getMockHeatmapPoints, getMockVillageRanking } from '@/services/mockData';
import { CATEGORIES } from '@/config/constants';
import { cn } from '@/utils';
import type { Category } from '@/types';

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => { map.setView(center, 12); }, [center, map]);
  return null;
}

const CATEGORY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'All Categories' },
  ...Object.entries(CATEGORIES).map(([k, v]) => ({ value: k, label: v.label })),
];

const URGENCY_COLORS: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#22c55e',
};

export default function HeatmapPage() {
  const [points, setPoints] = useState(getMockHeatmapPoints());
  const [villages, setVillages] = useState(getMockVillageRanking());
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDate, setFilterDate] = useState('30');
  const [loading, setLoading] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<null | typeof points[0]>(null);

  const [mapCenter, setMapCenter] = useState<[number, number]>([18.5204, 73.8567]); // Default: Pune

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setMapCenter([pos.coords.latitude, pos.coords.longitude]);
        },
        (err) => {
          console.warn('Geolocation not available or permission denied.', err);
        },
        { enableHighAccuracy: true }
      );
    }
  }, []);

  const filtered = filterCategory === 'all'
    ? points
    : points.filter(p => p.category === filterCategory);

  const getCategoryColor = (cat: string): string => {
    return (CATEGORIES[cat as Category]?.color) ?? '#1a56db';
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setPoints(getMockHeatmapPoints());
      setLoading(false);
    }, 800);
  };

  return (
    <PageWrapper noPadding noFooter>
      <div className="pt-16 h-[100dvh] flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-[var(--bg-card)] border-b border-[var(--border)] px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
                <Map size={16} className="text-white" />
              </div>
              <div>
                <h1 className="font-bold text-sm text-[var(--text-primary)]">AI Demand Heatmap</h1>
                <p className="text-xs text-[var(--text-muted)]">{filtered.length} active hotspots</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
              <div className="flex items-center gap-1.5">
                <Filter size={13} className="text-[var(--text-muted)]" />
                <select
                  value={filterCategory}
                  onChange={e => setFilterCategory(e.target.value)}
                  className="input-base py-1 text-xs !rounded-lg w-auto"
                >
                  {CATEGORY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <select
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
                className="input-base py-1 text-xs !rounded-lg w-auto"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="365">Last year</option>
              </select>
              <button onClick={handleRefresh} disabled={loading} className="btn-ghost p-1.5 rounded-lg">
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>
        </div>

        {/* Map + Sidebar */}
        <div className="flex flex-1 overflow-hidden">
          {/* Map */}
          <div className="flex-1 relative">
            <MapContainer
              center={mapCenter}
              zoom={12}
              style={{ height: '100%', width: '100%' }}
              zoomControl={true}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              <MapController center={mapCenter} />

              {filtered.map((p, i) => (
                <CircleMarker
                  key={i}
                  center={[p.lat, p.lng]}
                  radius={p.intensity * 18 + 6}
                  pathOptions={{
                    color: getCategoryColor(p.category),
                    fillColor: getCategoryColor(p.category),
                    fillOpacity: p.intensity * 0.7,
                    weight: 1,
                    opacity: 0.8,
                  }}
                  eventHandlers={{ click: () => setSelectedPoint(p) }}
                >
                  <Popup>
                    <div className="text-xs">
                      <strong>{p.village}</strong><br />
                      {CATEGORIES[p.category as Category]?.icon} {CATEGORIES[p.category as Category]?.label}<br />
                      Intensity: {Math.round(p.intensity * 100)}%
                    </div>
                  </Popup>
                </CircleMarker>
              ))}

              {/* User's current location marker (if it's not the default Pune coords) */}
              {mapCenter[0] !== 18.5204 && mapCenter[1] !== 73.8567 && (
                <CircleMarker
                  center={mapCenter}
                  radius={8}
                  pathOptions={{
                    color: '#fff',
                    fillColor: '#3b82f6',
                    fillOpacity: 1,
                    weight: 2,
                    opacity: 1,
                  }}
                >
                  <Popup>
                    <div className="text-xs font-semibold">You are here</div>
                  </Popup>
                </CircleMarker>
              )}
            </MapContainer>

            {/* Legend overlay */}
            <div className="absolute bottom-4 left-4 glass-card p-3 text-xs z-[1000]">
              <div className="font-semibold text-[var(--text-primary)] mb-2">Intensity</div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-4 h-4 rounded-full bg-red-500 opacity-80" />
                <span className="text-[var(--text-muted)]">Critical demand</span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-3 h-3 rounded-full bg-orange-400 opacity-60" />
                <span className="text-[var(--text-muted)]">High demand</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-400 opacity-40" />
                <span className="text-[var(--text-muted)]">Low demand</span>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="hidden lg:flex w-72 flex-col bg-[var(--bg-card)] border-l border-[var(--border)] overflow-y-auto">
            <div className="p-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp size={14} className="text-blue-400" />
                <span className="font-semibold text-sm text-[var(--text-primary)]">Village Rankings</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">Most active areas</p>
            </div>

            <div className="flex-1 p-3 space-y-2">
              {villages.map((v, i) => (
                <motion.div
                  key={v.village}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--border-strong)] cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                      i === 0 ? 'bg-amber-400 text-amber-900' : i === 1 ? 'bg-slate-400 text-slate-900' : i === 2 ? 'bg-orange-400 text-orange-900' : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                    }`}>{i + 1}</div>
                    <span className="font-medium text-xs text-[var(--text-primary)] truncate">{v.village}</span>
                    <span className="ml-auto badge badge-primary text-[10px]">{v.priorityScore}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                    <span className="flex items-center gap-1">
                      <MapPin size={9} /> {v.district}
                    </span>
                    <span>{v.requestCount} requests</span>
                  </div>
                  <div className="w-full h-1 bg-[var(--bg-card)] rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full rounded-full gradient-bg"
                      style={{ width: `${v.priorityScore}%` }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Category Summary */}
            <div className="p-4 border-t border-[var(--border)]">
              <p className="text-xs font-semibold text-[var(--text-muted)] mb-3">TOP CATEGORIES</p>
              <div className="space-y-2">
                {['roads', 'water_supply', 'electricity', 'schools'].map(cat => (
                  <div key={cat} className="flex items-center gap-2 text-xs">
                    <span>{CATEGORIES[cat as Category]?.icon}</span>
                    <span className="text-[var(--text-secondary)] flex-1 truncate">{CATEGORIES[cat as Category]?.label}</span>
                    <button
                      onClick={() => setFilterCategory(filterCategory === cat ? 'all' : cat)}
                      className={cn(
                        'px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all',
                        filterCategory === cat ? 'gradient-bg text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                      )}
                    >
                      Filter
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
