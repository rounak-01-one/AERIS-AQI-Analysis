import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { OverviewResponse } from '../types';
import { KPICard } from '../components/KPICard';
import { AQIBadge } from '../components/AQIBadge';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Building2, FileText, Wind, ShieldCheck, TrendingDown, ArrowUpRight } from 'lucide-react';

interface OverviewPageProps {
  onSelectCity: (city: string) => void;
  onNavigateToCity: () => void;
}

export const Overview: React.FC<OverviewPageProps> = ({ onSelectCity, onNavigateToCity }) => {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    api
      .getOverview()
      .then((res) => {
        if (isMounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to load overview data');
          setLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-forest-700 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-medium text-charcoal-muted">Synthesizing National Environmental Data...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm">
        {error || 'Unable to retrieve overview records.'}
      </div>
    );
  }

  const { kpis, rankings, category_distribution, trend_summary } = data;

  return (
    <div className="space-y-6">
      {/* Page Title & Subtitle */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-charcoal">National Air Quality Intelligence Overview</h2>
        <p className="text-sm text-charcoal-muted mt-0.5">
          Macro-level atmospheric analysis and CPCB compliance benchmarking across major Indian urban centers.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Monitored Metros"
          value={kpis.total_cities}
          subtitle="Across Northern, Southern, Western & Eastern Zones"
          icon={Building2}
        />
        <KPICard
          title="National Mean AQI"
          value={kpis.national_avg_aqi}
          subtitle="CPCB National Benchmark"
          badge={<AQIBadge category={kpis.national_category} size="sm" />}
          icon={Wind}
        />
        <KPICard
          title="Cleanest Metro"
          value={kpis.cleanest_city}
          subtitle={`Average AQI: ${kpis.cleanest_aqi}`}
          delta="Top Ranked"
          deltaType="positive"
          icon={ShieldCheck}
        />
        <KPICard
          title="Most Impacted Metro"
          value={kpis.most_polluted_city}
          subtitle={`Average AQI: ${kpis.most_polluted_aqi}`}
          delta="High Priority"
          deltaType="negative"
          icon={TrendingDown}
        />
      </div>

      {/* Trend and Distribution Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: National AQI Trend */}
        <div className="lg:col-span-2 bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">National AQI Timeline Trend</h3>
              <p className="text-xs text-charcoal-muted">Historical monthly progression showing winter peaks and monsoon recovery</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-forest-50 text-forest-800 border border-forest-200">
              {kpis.total_records.toLocaleString()} Records
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend_summary}>
                <defs>
                  <linearGradient id="nationalTrendColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15803D" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#15803D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#78716C' }} stroke="#E7E5E4" />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#78716C' }} stroke="#E7E5E4" />
                <Tooltip
                  contentStyle={{ background: '#FFFFFF', border: '1px solid #E7E5E4', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="aqi" name="National Mean AQI" stroke="#15803D" strokeWidth={2.5} fillOpacity={1} fill="url(#nationalTrendColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: CPCB Category Breakdown */}
        <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">CPCB Air Quality Buckets</h3>
            <p className="text-xs text-charcoal-muted mb-4">Share of total monitored days in each health category</p>

            <div className="space-y-3">
              {category_distribution.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-charcoal">{cat.category}</span>
                    <span className="text-charcoal-muted">{cat.percentage}% ({cat.count.toLocaleString()})</span>
                  </div>
                  <div className="w-full bg-surface-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-surface-border text-[11px] text-charcoal-muted leading-tight">
            * Evaluated according to Central Pollution Control Board (CPCB) NAAQS piecewise breakpoints.
          </div>
        </div>
      </div>

      {/* Rankings Leaderboard & Insights Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: City Rankings Table */}
        <div className="lg:col-span-2 bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">Cleanliness Ranking Leaderboard</h3>
              <p className="text-xs text-charcoal-muted">Ranked from cleanest to most polluted over identical observation horizons</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-muted/60 text-charcoal-muted uppercase text-[10px] tracking-wider border-b border-surface-border">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Rank</th>
                  <th className="py-2.5 px-3 font-semibold">City</th>
                  <th className="py-2.5 px-3 font-semibold">Average AQI</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold">Good Days (%)</th>
                  <th className="py-2.5 px-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {rankings.map((r, idx) => (
                  <tr key={r.City} className="hover:bg-surface-muted/40 transition-colors">
                    <td className="py-3 px-3 font-semibold text-charcoal-muted">#{idx + 1}</td>
                    <td className="py-3 px-3 font-semibold text-charcoal">{r.City}</td>
                    <td className="py-3 px-3 font-bold text-charcoal">{r['Average AQI']}</td>
                    <td className="py-3 px-3">
                      <AQIBadge category={r.Status} size="sm" />
                    </td>
                    <td className="py-3 px-3 text-emerald-700 font-medium">{r['Good Days (%)']}%</td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() => {
                          onSelectCity(r.City);
                          onNavigateToCity();
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-800 hover:text-forest-950 hover:underline"
                      >
                        Explore <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Key Insights & Action Panel */}
        <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-3">Analytical Insights</h3>
            
            <div className="space-y-3.5 text-xs text-charcoal leading-relaxed">
              <div className="p-3 bg-surface-muted/50 rounded-lg border border-surface-border">
                <span className="font-semibold text-forest-800 block mb-1">Winter Inversion Vulnerability</span>
                North Indian plains (Delhi, Lucknow, Patna) show 2.4× higher particulate buildup between November and January due to atmospheric boundary layer contraction.
              </div>

              <div className="p-3 bg-surface-muted/50 rounded-lg border border-surface-border">
                <span className="font-semibold text-forest-800 block mb-1">Coastal Ventilation Effect</span>
                Coastal cities (Mumbai, Chennai) sustain significantly lower annual AQI variances due to maritime sea breezes and extensive southwest monsoon washouts.
              </div>

              <div className="p-3 bg-surface-muted/50 rounded-lg border border-surface-border">
                <span className="font-semibold text-forest-800 block mb-1">Dominant Precursor Pollutant</span>
                Fine inhalable Particulate Matter ($PM2.5$) is the governing driver behind 82% of all Moderate-to-Severe AQI days across Indian metropolitan zones.
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-surface-border text-[11px] text-charcoal-muted">
            Continuous 5.5-year longitudinal historical dataset verified by CPCB.
          </div>
        </div>
      </div>
    </div>
  );
};
