import React, { useState } from 'react';
import { X, Search, Globe, MapPin, AlertCircle, Wind } from 'lucide-react';
import { api } from '../api';
import { LiveCityResponse } from '../types';
import { AQIBadge } from './AQIBadge';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface LiveSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LiveSearchModal: React.FC<LiveSearchModalProps> = ({ isOpen, onClose }) => {
  const [cityName, setCityName] = useState('Patna');
  const [stateName, setStateName] = useState('Bihar');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<LiveCityResponse | null>(null);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityName.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const res = await api.getLiveCity(cityName.trim(), stateName.trim());
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve live data.');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface-card border border-surface-border rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-surface-border flex items-center justify-between bg-surface-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-forest-900 text-white flex items-center justify-center">
              <Globe className="w-4 h-4 text-forest-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-charcoal">Pan-India Live City AQI Search</h2>
              <p className="text-xs text-charcoal-muted">Query real-time atmospheric readings for any city or town in India</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-charcoal-muted hover:text-charcoal hover:bg-surface-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Bar */}
        <form onSubmit={handleSearch} className="p-5 border-b border-surface-border bg-white flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <MapPin className="w-4 h-4 text-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="City / Town Name (e.g. Gaya, Udaipur, Indore)"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              className="w-full text-sm pl-9 pr-3 py-2 bg-surface-muted border border-surface-border rounded-lg focus:outline-none focus:ring-1 focus:ring-forest-700 text-charcoal"
            />
          </div>
          <div className="sm:w-40 relative">
            <input
              type="text"
              placeholder="State (Optional)"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              className="w-full text-sm px-3 py-2 bg-surface-muted border border-surface-border rounded-lg focus:outline-none focus:ring-1 focus:ring-forest-700 text-charcoal"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 text-sm font-semibold rounded-lg bg-forest-900 hover:bg-forest-800 text-white transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? <span className="animate-spin">⏳</span> : <Search className="w-4 h-4" />}
            <span>Search</span>
          </button>
        </form>

        {/* Modal Body / Results */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {data && (
            <div className="space-y-4">
              {/* Location Badge & Score */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-surface-muted/50 rounded-xl border border-surface-border gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-charcoal">{data.city}</h3>
                    <span className="text-xs text-charcoal-muted">({data.state}, {data.country})</span>
                  </div>
                  <span className="text-xs text-charcoal-muted">Coords: {data.coordinates} • Ingested: {data.observation_time}</span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-charcoal">{data.cpcb_aqi}</span>
                  <AQIBadge category={data.cpcb_bucket} size="md" />
                </div>
              </div>

              {/* Pollutants Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {Object.entries(data.pollutants).map(([pol, val]) => (
                  <div key={pol} className="p-3 bg-white border border-surface-border rounded-lg">
                    <span className="text-[11px] font-semibold text-charcoal-muted uppercase">{pol}</span>
                    <div className="text-base font-bold text-charcoal mt-0.5">
                      {val} <span className="text-xs font-normal text-charcoal-muted">{pol === 'CO' ? 'mg/m³' : 'µg/m³'}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* 7-day hourly forecast chart */}
              {data.forecast && data.forecast.length > 0 && (
                <div className="p-4 bg-white border border-surface-border rounded-xl">
                  <h4 className="text-xs font-bold uppercase text-charcoal-muted tracking-wider mb-2">
                    7-Day Atmospheric Trend Forecast
                  </h4>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.forecast.slice(0, 48)}>
                        <defs>
                          <linearGradient id="liveColorAqi" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="timestamp" hide />
                        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#78716C' }} />
                        <Tooltip
                          contentStyle={{ background: '#FFFFFF', border: '1px solid #E7E5E4', borderRadius: '8px', fontSize: '12px' }}
                          labelFormatter={(l) => (l ? new Date(String(l)).toLocaleString() : '')}
                        />
                        <Area type="monotone" dataKey="estimated_aqi" name="Projected AQI" stroke="#2563EB" fillOpacity={1} fill="url(#liveColorAqi)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}

          {!data && !loading && !error && (
            <div className="py-12 text-center text-charcoal-muted space-y-2">
              <Wind className="w-8 h-8 mx-auto text-forest-700 opacity-40" />
              <p className="text-xs">Type any Indian city name above and click search to view real-time atmospheric measurements.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
