import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { ComparisonResponse } from '../types';
import { AQIBadge } from '../components/AQIBadge';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { GitCompare, Layers, Info } from 'lucide-react';

interface AreaComparisonProps {
  availableCities: string[];
}

const CITY_COLORS = ['#1B4332', '#2563EB', '#D97706', '#9333EA', '#DC2626'];

export const AreaComparison: React.FC<AreaComparisonProps> = ({ availableCities }) => {
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [data, setData] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (availableCities.length >= 2 && selectedCities.length === 0) {
      const defaults = ['Delhi', 'Mumbai', 'Bengaluru'].filter((c) => availableCities.includes(c));
      setSelectedCities(defaults.length >= 2 ? defaults : availableCities.slice(0, 3));
    }
  }, [availableCities]);

  useEffect(() => {
    if (selectedCities.length < 2) return;
    let isMounted = true;
    setLoading(true);
    api
      .getComparison(selectedCities)
      .then((res) => {
        if (isMounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Comparison request failed.');
          setLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [selectedCities]);

  const toggleCity = (city: string) => {
    if (selectedCities.includes(city)) {
      if (selectedCities.length > 2) {
        setSelectedCities(selectedCities.filter((c) => c !== city));
      }
    } else {
      if (selectedCities.length < 5) {
        setSelectedCities([...selectedCities, city]);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-charcoal">Multi-City Comparative Intelligence</h2>
        <p className="text-sm text-charcoal-muted mt-0.5">
          Benchmark air quality indices, pollutant profiles, and compliance rates across selected Indian metropolitan areas.
        </p>
      </div>

      {/* City Multi-Select Bar */}
      <div className="p-4 bg-surface-card border border-surface-border rounded-xl shadow-card">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-charcoal-muted">
            Select 2 to 5 Metropolitan Areas to Benchmark:
          </span>
          <span className="text-xs text-charcoal-muted">({selectedCities.length} Selected)</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {availableCities.map((city) => {
            const isSelected = selectedCities.includes(city);
            return (
              <button
                key={city}
                onClick={() => toggleCity(city)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  isSelected
                    ? 'bg-forest-900 text-white border-forest-900 shadow-sm'
                    : 'bg-surface-muted text-charcoal hover:bg-stone-200/60 border-surface-border'
                }`}
              >
                {city}
              </button>
            );
          })}
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-forest-700 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-medium text-charcoal-muted">Synchronizing Comparative Records...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm">
          {error}
        </div>
      )}

      {!loading && data && (
        <>
          {/* Comparison Summary Table */}
          <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">
              Synchronized Performance Matrix
            </h3>
            <p className="text-xs text-charcoal-muted mb-4">Calculated over identical chronological date ranges</p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-muted/60 text-charcoal-muted uppercase text-[10px] tracking-wider border-b border-surface-border">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">City</th>
                    <th className="py-2.5 px-3 font-semibold">Average AQI</th>
                    <th className="py-2.5 px-3 font-semibold">Peak AQI</th>
                    <th className="py-2.5 px-3 font-semibold">Cleanest AQI</th>
                    <th className="py-2.5 px-3 font-semibold">Current AQI</th>
                    <th className="py-2.5 px-3 font-semibold">Good Days (%)</th>
                    <th className="py-2.5 px-3 font-semibold">Severe Days (%)</th>
                    <th className="py-2.5 px-3 font-semibold">Dominant Pollutant</th>
                    <th className="py-2.5 px-3 font-semibold">PM2.5 / PM10</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {data.summary.map((row) => (
                    <tr key={row.City} className="hover:bg-surface-muted/40 transition-colors">
                      <td className="py-3 px-3 font-bold text-charcoal">{row.City}</td>
                      <td className="py-3 px-3 font-extrabold text-charcoal">{row['Average AQI']}</td>
                      <td className="py-3 px-3 text-rose-700 font-semibold">{row['Max AQI']}</td>
                      <td className="py-3 px-3 text-emerald-700 font-semibold">{row['Min AQI']}</td>
                      <td className="py-3 px-3">
                        <AQIBadge category={row.Category} size="sm" />
                      </td>
                      <td className="py-3 px-3 text-emerald-700 font-semibold">{row['Good Days (%)']}%</td>
                      <td className="py-3 px-3 text-rose-700 font-semibold">{row['Severe Days (%)']}%</td>
                      <td className="py-3 px-3 font-medium text-purple-800">{row['Dominant Pollutant']}</td>
                      <td className="py-3 px-3 text-charcoal font-semibold">{row['PM2.5/PM10 Ratio']}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Synchronized Timeline & Radar Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Synchronized Timeline */}
            <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
              <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">
                Comparative Daily AQI Progression
              </h3>
              <p className="text-xs text-charcoal-muted mb-4">Multi-line progression across selected cities</p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.timeline}>
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#78716C' }} stroke="#E7E5E4" minTickGap={30} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#78716C' }} stroke="#E7E5E4" />
                    <Tooltip
                      contentStyle={{ background: '#FFFFFF', border: '1px solid #E7E5E4', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    {selectedCities.map((city, idx) => (
                      <Line
                        key={city}
                        type="monotone"
                        dataKey={city}
                        stroke={CITY_COLORS[idx % CITY_COLORS.length]}
                        strokeWidth={2}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pollutant Radar Fingerprint */}
            <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
              <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">
                Multi-City Pollutant Fingerprint Radar
              </h3>
              <p className="text-xs text-charcoal-muted mb-4">Normalized relative intensity across key chemical precursors</p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={data.radar}>
                    <PolarGrid stroke="#E7E5E4" />
                    <PolarAngleAxis dataKey="pollutant" tick={{ fontSize: 11, fill: '#44403C' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#A8A29E' }} />
                    <Tooltip
                      contentStyle={{ background: '#FFFFFF', border: '1px solid #E7E5E4', borderRadius: '8px', fontSize: '12px' }}
                      formatter={(val: any) => [`${val}% of baseline`, 'Intensity']}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    {selectedCities.map((city, idx) => (
                      <Radar
                        key={city}
                        name={city}
                        dataKey={city}
                        stroke={CITY_COLORS[idx % CITY_COLORS.length]}
                        fill={CITY_COLORS[idx % CITY_COLORS.length]}
                        fillOpacity={0.2}
                      />
                    ))}
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
