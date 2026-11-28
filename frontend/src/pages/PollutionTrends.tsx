import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { TrendsResponse } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { TrendingUp, SunMedium, CloudRain, Snowflake, Thermometer } from 'lucide-react';

interface PollutionTrendsProps {
  selectedCity: string;
}

export const PollutionTrends: React.FC<PollutionTrendsProps> = ({ selectedCity }) => {
  const [data, setData] = useState<TrendsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    api
      .getTrends(selectedCity)
      .then((res) => {
        if (isMounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to load pollution trends.');
          setLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [selectedCity]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-forest-700 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-medium text-charcoal-muted">Computing Longitudinal Seasonal Dynamics...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm">
        {error || 'Unable to retrieve trend data.'}
      </div>
    );
  }

  const { monthly, seasonal, correlation } = data;

  const getSeasonIcon = (name: string) => {
    if (name.includes('Winter')) return <Snowflake className="w-4 h-4 text-sky-600" />;
    if (name.includes('Summer')) return <Thermometer className="w-4 h-4 text-amber-600" />;
    if (name.includes('Monsoon') && !name.includes('Post')) return <CloudRain className="w-4 h-4 text-emerald-600" />;
    return <SunMedium className="w-4 h-4 text-orange-600" />;
  };

  const getCorrColor = (val: number) => {
    if (val >= 0.8) return 'bg-rose-100 text-rose-900 font-bold';
    if (val >= 0.5) return 'bg-amber-100 text-amber-900 font-semibold';
    if (val >= 0.2) return 'bg-emerald-50 text-emerald-900';
    if (val <= -0.2) return 'bg-sky-100 text-sky-900';
    return 'bg-stone-50 text-stone-600';
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-charcoal">Historical Pollution Dynamics — {selectedCity}</h2>
        <p className="text-sm text-charcoal-muted mt-0.5">
          Longitudinal analysis of cyclical seasonal inversions, monthly variations, and cross-pollutant chemical correlations.
        </p>
      </div>

      {/* Monthly Bar Chart */}
      <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
        <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">
          Monthly Mean AQI Variations (Annual Cycle)
        </h3>
        <p className="text-xs text-charcoal-muted mb-4">
          Captures winter particulate accumulation in Nov–Jan vs. precipitation washout during monsoon (Jul–Aug)
        </p>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78716C' }} stroke="#E7E5E4" />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#78716C' }} stroke="#E7E5E4" />
              <Tooltip
                contentStyle={{ background: '#FFFFFF', border: '1px solid #E7E5E4', borderRadius: '8px', fontSize: '12px' }}
                formatter={(val: any) => [`${val}`, 'Mean AQI']}
              />
              <Bar dataKey="avg_aqi" fill="#2D6A4F" radius={[4, 4, 0, 0]}>
                {monthly.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.avg_aqi > 250 ? '#DC2626' : entry.avg_aqi > 150 ? '#D97706' : '#2D6A4F'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Seasonal Breakdown Cards & Correlation Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 1 Col: Seasonal Breakdown */}
        <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">Indian Meteorological Seasons</h3>
            <p className="text-xs text-charcoal-muted">Seasonal atmospheric loading</p>
          </div>

          <div className="space-y-3">
            {seasonal.map((s) => (
              <div key={s.season} className="p-3.5 bg-surface-muted/50 border border-surface-border rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-white rounded-lg border border-surface-border shadow-2xs">
                    {getSeasonIcon(s.season)}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-charcoal block">{s.season}</span>
                    <span className="text-[11px] text-charcoal-muted">
                      PM2.5: {s.avg_pm25} • PM10: {s.avg_pm10}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-extrabold text-charcoal block">{s.avg_aqi}</span>
                  <span className="text-[10px] text-charcoal-muted uppercase font-semibold">Peak: {s.max_aqi}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 2 Cols: Correlation Matrix */}
        <div className="lg:col-span-2 bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
          <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">
            Inter-Pollutant Pearson Correlation Matrix
          </h3>
          <p className="text-xs text-charcoal-muted mb-4">
            Highlights shared emission sources: high correlation between PM2.5 and PM10 indicates shared combustion / dust dynamics
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-muted/60 text-charcoal-muted uppercase text-[10px] tracking-wider border-b border-surface-border">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Pollutant</th>
                  {correlation.map((c) => (
                    <th key={c.pollutant} className="py-2.5 px-3 font-semibold text-center">
                      {c.pollutant}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {correlation.map((row) => (
                  <tr key={row.pollutant} className="hover:bg-surface-muted/30">
                    <td className="py-2.5 px-3 font-bold text-charcoal">{row.pollutant}</td>
                    {correlation.map((col) => {
                      const val = row[col.pollutant] ?? 0;
                      return (
                        <td key={col.pollutant} className="py-2.5 px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-[11px] ${getCorrColor(val)}`}>
                            {val}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
