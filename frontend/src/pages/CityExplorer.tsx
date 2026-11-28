import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { CityDetailResponse } from '../types';
import { KPICard } from '../components/KPICard';
import { AQIBadge } from '../components/AQIBadge';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell
} from 'recharts';
import { Download, Calendar, Layers, Activity, Award, Flame } from 'lucide-react';

interface CityExplorerProps {
  selectedCity: string;
}

export const CityExplorer: React.FC<CityExplorerProps> = ({ selectedCity }) => {
  const [data, setData] = useState<CityDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMovingAverages, setShowMovingAverages] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    api
      .getCityDetail(selectedCity)
      .then((res) => {
        if (isMounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to load city data');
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
          <span className="text-sm font-medium text-charcoal-muted">Retrieving Atmospheric Records for {selectedCity}...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm">
        {error || 'Unable to retrieve city records.'}
      </div>
    );
  }

  const { kpis, timeline, pollutants, category_distribution } = data;

  const handleDownloadCSV = () => {
    if (!timeline.length) return;
    const headers = ['Date', 'AQI', 'MA_7', 'MA_30', 'PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3', 'Category'];
    const rows = timeline.map((t) => [
      t.date,
      t.aqi,
      t.ma7,
      t.ma30,
      t.pm25,
      t.pm10,
      t.no2,
      t.so2,
      t.co,
      t.o3,
      t.category
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${selectedCity}_air_quality_history.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header with Export Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold tracking-tight text-charcoal">{kpis.city} Atmospheric Profile</h2>
            <AQIBadge category={kpis.latest_category} size="md" />
          </div>
          <p className="text-sm text-charcoal-muted mt-0.5">
            Verified longitudinal observation record over {kpis.total_days.toLocaleString()} days.
          </p>
        </div>

        <button
          onClick={handleDownloadCSV}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-surface-card border border-surface-border hover:bg-surface-muted text-charcoal shadow-card transition-all"
        >
          <Download className="w-4 h-4 text-forest-700" />
          <span>Export Filtered CSV</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Current / Latest AQI"
          value={kpis.latest_aqi}
          subtitle={`Recorded on ${kpis.latest_date}`}
          badge={<AQIBadge category={kpis.latest_category} size="sm" />}
          icon={Activity}
        />
        <KPICard
          title="Historical Average AQI"
          value={kpis.avg_aqi}
          subtitle={`7-Day MA: ${kpis.ma_7}`}
          icon={Layers}
        />
        <KPICard
          title="Cleanest Day"
          value={kpis.min_aqi}
          subtitle={kpis.min_date}
          delta="Record Low"
          deltaType="positive"
          icon={Award}
        />
        <KPICard
          title="Peak Pollution Day"
          value={kpis.max_aqi}
          subtitle={kpis.max_date}
          delta="Record High"
          deltaType="negative"
          icon={Flame}
        />
      </div>

      {/* Large Historical AQI Timeline Chart */}
      <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">Daily AQI Timeline & Moving Averages</h3>
            <p className="text-xs text-charcoal-muted">7-day moving average smooths weekly noise; 30-day moving average highlights seasonal trends</p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer text-charcoal">
              <input
                type="checkbox"
                checked={showMovingAverages}
                onChange={(e) => setShowMovingAverages(e.target.checked)}
                className="rounded border-surface-border text-forest-700 focus:ring-forest-700"
              />
              <span className="text-xs font-medium">Show Moving Averages</span>
            </label>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timeline}>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#78716C' }} stroke="#E7E5E4" minTickGap={30} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#78716C' }} stroke="#E7E5E4" />
              <Tooltip
                contentStyle={{ background: '#FFFFFF', border: '1px solid #E7E5E4', borderRadius: '8px', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Line type="monotone" dataKey="aqi" name="Daily AQI" stroke="#A8A29E" strokeWidth={1} dot={false} opacity={0.5} />
              {showMovingAverages && (
                <>
                  <Line type="monotone" dataKey="ma7" name="7-Day Moving Avg" stroke="#2563EB" strokeWidth={2.2} dot={false} />
                  <Line type="monotone" dataKey="ma30" name="30-Day Seasonal Trend" stroke="#059669" strokeWidth={2.5} strokeDasharray="4 4" dot={false} />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pollutant Breakdown & Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Pollutant Mean Concentrations */}
        <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
          <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">Mean Pollutant Concentrations</h3>
          <p className="text-xs text-charcoal-muted mb-4">Average concentration recorded across all monitoring periods</p>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pollutants}>
                <XAxis dataKey="pollutant" tick={{ fontSize: 11, fill: '#78716C' }} stroke="#E7E5E4" />
                <YAxis tick={{ fontSize: 11, fill: '#78716C' }} stroke="#E7E5E4" />
                <Tooltip
                  contentStyle={{ background: '#FFFFFF', border: '1px solid #E7E5E4', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(val: any, _: any, item: any) => [`${val} ${item.payload.unit}`, 'Mean Concentration']}
                />
                <Bar dataKey="average" fill="#2D6A4F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Particulate Ratio & Category Breakdown */}
        <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">Particulate Chemistry & Quality Distribution</h3>
            <p className="text-xs text-charcoal-muted mb-4">Combustion particulate ratio and annual days distribution</p>

            <div className="p-3.5 bg-surface-muted/60 rounded-lg border border-surface-border mb-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-charcoal block">PM2.5 / PM10 Ratio</span>
                <span className="text-[11px] text-charcoal-muted">Ratio {'>'} 0.5 indicates heavy combustion / vehicular emissions</span>
              </div>
              <span className="text-xl font-bold text-forest-900">{kpis.pm_ratio}</span>
            </div>

            <div className="space-y-2.5">
              {category_distribution.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-charcoal font-medium">{cat.category}</span>
                    <span className="text-charcoal-muted">{cat.percentage}% ({cat.count} days)</span>
                  </div>
                  <div className="w-full bg-surface-muted rounded-full h-1.5 overflow-hidden">
                    <div className="h-1.5 rounded-full" style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-surface-border text-[11px] text-charcoal-muted mt-4">
            Dominant Contributor: <strong className="text-charcoal">{kpis.dominant_pollutant}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
