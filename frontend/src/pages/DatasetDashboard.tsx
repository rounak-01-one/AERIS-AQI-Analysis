import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { OverviewResponse, CityDetailResponse, MetadataResponse } from '../types';
import { AQIHeroCard } from '../components/AQIHeroCard';
import { MajorAirPollutants } from '../components/MajorAirPollutants';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';
import {
  Layers,
  MapPin,
  TrendingDown,
  TrendingUp,
  Database,
  Calendar,
  Filter,
  RefreshCw,
  Award
} from 'lucide-react';

interface DatasetDashboardProps {
  metadata: MetadataResponse | null;
  selectedCity: string;
  onSelectCity: (city: string) => void;
}

export function DatasetDashboard({ metadata, selectedCity, onSelectCity }: DatasetDashboardProps) {
  const [viewMode, setViewMode] = useState<'all' | 'specific'>('specific');
  const [overviewData, setOverviewData] = useState<OverviewResponse | null>(null);
  const [cityData, setCityData] = useState<CityDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Load overview data once
  useEffect(() => {
    api.getOverview()
      .then((data) => setOverviewData(data))
      .catch((err) => console.error('Overview error', err));
  }, []);

  // Load specific city data whenever selectedCity changes
  useEffect(() => {
    if (!selectedCity) return;
    setLoading(true);
    api.getCityDetail(selectedCity)
      .then((data) => {
        setCityData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('City detail error', err);
        setLoading(false);
      });
  }, [selectedCity]);

  const cities = metadata?.cities || ['Delhi', 'Mumbai', 'Bengaluru', 'Kolkata', 'Chennai', 'Hyderabad'];

  // Current pollutant map for selected city
  const pollutantMap: Record<string, number> = {};
  if (cityData?.pollutants) {
    cityData.pollutants.forEach((p) => {
      pollutantMap[p.pollutant] = p.average;
    });
  }

  return (
    <div className="space-y-6">
      {/* Top Filter & City Selector Bar */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl p-4 border border-stone-200/80 dark:border-stone-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-forest-50 dark:bg-forest-950/50 text-forest-700 dark:text-forest-400 border border-forest-200 dark:border-forest-800">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-charcoal dark:text-stone-100">
              Dataset Air Quality Dashboard
            </h1>
            <p className="text-xs text-charcoal-muted dark:text-stone-400">
              CPCB National Ambient Air Quality Monitoring Data ({metadata?.total_records?.toLocaleString() || '3,000+'} records)
            </p>
          </div>
        </div>

        {/* City Filter Controls */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-stone-100 dark:bg-stone-800 p-1 border border-stone-200 dark:border-stone-700">
            <button
              onClick={() => setViewMode('specific')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'specific'
                  ? 'bg-white dark:bg-stone-900 text-charcoal dark:text-stone-100 shadow-xs'
                  : 'text-charcoal-muted dark:text-stone-400 hover:text-charcoal'
              }`}
            >
              City Focus
            </button>
            <button
              onClick={() => setViewMode('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'all'
                  ? 'bg-white dark:bg-stone-900 text-charcoal dark:text-stone-100 shadow-xs'
                  : 'text-charcoal-muted dark:text-stone-400 hover:text-charcoal'
              }`}
            >
              All India Overview
            </button>
          </div>

          {viewMode === 'specific' && (
            <div className="relative">
              <select
                value={selectedCity}
                onChange={(e) => onSelectCity(e.target.value)}
                className="appearance-none bg-forest-50 dark:bg-forest-950/60 text-forest-900 dark:text-forest-200 border border-forest-300 dark:border-forest-800 font-bold text-xs sm:text-sm py-2 pl-3 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-forest-500 cursor-pointer"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    📍 {c}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* ----------------- SPECIFIC CITY VIEW ----------------- */}
      {viewMode === 'specific' && (
        <div className="space-y-6">
          {/* Visual Condition Hero Card like aqi.in */}
          {cityData ? (
            <AQIHeroCard
              cityName={selectedCity}
              stateName="Dataset Benchmark"
              countryName="India"
              usAqi={Math.round(cityData.kpis.avg_aqi)}
              cpcbAqi={Math.round(cityData.kpis.avg_aqi)}
              pm25={Math.round(pollutantMap['PM2.5'] || 31)}
              pm10={Math.round(pollutantMap['PM10'] || 40)}
              observationTime="CPCB Validated Dataset Benchmark"
              isLive={false}
            />
          ) : (
            <div className="h-44 bg-stone-100 dark:bg-stone-800/50 rounded-2xl animate-pulse flex items-center justify-center text-sm text-stone-400">
              Loading {selectedCity} air intelligence...
            </div>
          )}

          {/* Key KPI Tiles */}
          {cityData && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
                <span className="text-xs font-semibold text-charcoal-muted dark:text-stone-400 block mb-1">
                  Average AQI
                </span>
                <span className="text-2xl font-black text-charcoal dark:text-stone-100">
                  {Math.round(cityData.kpis.avg_aqi)}
                </span>
                <span className="text-[11px] block text-charcoal-muted dark:text-stone-500 mt-1">
                  Category: {cityData.kpis.latest_category}
                </span>
              </div>

              <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
                <span className="text-xs font-semibold text-charcoal-muted dark:text-stone-400 block mb-1">
                  Peak AQI Recorded
                </span>
                <span className="text-2xl font-black text-rose-600 dark:text-rose-400">
                  {Math.round(cityData.kpis.max_aqi)}
                </span>
                <span className="text-[11px] block text-charcoal-muted dark:text-stone-500 mt-1">
                  Min: {Math.round(cityData.kpis.min_aqi)}
                </span>
              </div>

              <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
                <span className="text-xs font-semibold text-charcoal-muted dark:text-stone-400 block mb-1">
                  Primary Pollutant
                </span>
                <span className="text-2xl font-black text-amber-600 dark:text-amber-400">
                  {cityData.kpis.dominant_pollutant}
                </span>
                <span className="text-[11px] block text-charcoal-muted dark:text-stone-500 mt-1">
                  Leading trigger in {selectedCity}
                </span>
              </div>

              <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
                <span className="text-xs font-semibold text-charcoal-muted dark:text-stone-400 block mb-1">
                  Total Valid Days
                </span>
                <span className="text-2xl font-black text-forest-700 dark:text-forest-400">
                  {cityData.kpis.total_days.toLocaleString()}
                </span>
                <span className="text-[11px] block text-charcoal-muted dark:text-stone-500 mt-1">
                  Cleaned observations
                </span>
              </div>
            </div>
          )}

          {/* Individual Pollutants Breakdown */}
          <MajorAirPollutants
            cityName={selectedCity}
            pollutants={pollutantMap}
          />

          {/* Historical Trend Chart */}
          <div className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-extrabold text-base text-charcoal dark:text-stone-100">
                  {selectedCity} Air Quality Historical Trajectory
                </h3>
                <p className="text-xs text-charcoal-muted dark:text-stone-400">
                  Daily AQI with 7-Day & 30-Day Moving Averages
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="w-2.5 h-0.5 bg-emerald-600 rounded" /> Daily AQI
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400">
                  <span className="w-2.5 h-0.5 bg-blue-600 rounded" /> 7-Day MA
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-purple-600 dark:text-purple-400">
                  <span className="w-2.5 h-0.5 bg-purple-600 rounded" /> 30-Day MA
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              {cityData?.timeline && cityData.timeline.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cityData.timeline.slice(-90)}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '0.75rem',
                        backgroundColor: '#1C1917',
                        color: '#F5F5F4',
                        border: 'none',
                        fontSize: '12px'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="aqi"
                      name="Daily AQI"
                      stroke="#059669"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="ma7"
                      name="7-Day Moving Avg"
                      stroke="#2563EB"
                      strokeWidth={1.5}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="ma30"
                      name="30-Day Moving Avg"
                      stroke="#9333EA"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-stone-400">
                  Loading trend data...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ----------------- ALL INDIA OVERVIEW ----------------- */}
      {viewMode === 'all' && overviewData && (
        <div className="space-y-6">
          {/* Top 4 Macro KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
              <span className="text-xs font-semibold text-charcoal-muted dark:text-stone-400 block mb-1">
                Monitored Cities
              </span>
              <span className="text-3xl font-black text-charcoal dark:text-stone-100">
                {overviewData.kpis.total_cities}
              </span>
              <span className="text-[11px] block text-charcoal-muted dark:text-stone-500 mt-1">
                Active stations across India
              </span>
            </div>

            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
              <span className="text-xs font-semibold text-charcoal-muted dark:text-stone-400 block mb-1">
                National Average AQI
              </span>
              <span
                className="text-3xl font-black"
                style={{ color: overviewData.kpis.national_color }}
              >
                {Math.round(overviewData.kpis.national_avg_aqi)}
              </span>
              <span className="text-[11px] block text-charcoal-muted dark:text-stone-500 mt-1 font-semibold">
                Status: {overviewData.kpis.national_category}
              </span>
            </div>

            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
              <span className="text-xs font-semibold text-charcoal-muted dark:text-stone-400 block mb-1">
                🏆 Cleanest City
              </span>
              <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 truncate block">
                {overviewData.kpis.cleanest_city}
              </span>
              <span className="text-[11px] block text-charcoal-muted dark:text-stone-500 mt-1">
                AQI: {Math.round(overviewData.kpis.cleanest_aqi)}
              </span>
            </div>

            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
              <span className="text-xs font-semibold text-charcoal-muted dark:text-stone-400 block mb-1">
                ⚠️ Most Polluted City
              </span>
              <span className="text-xl font-extrabold text-rose-600 dark:text-rose-400 truncate block">
                {overviewData.kpis.most_polluted_city}
              </span>
              <span className="text-[11px] block text-charcoal-muted dark:text-stone-500 mt-1">
                AQI: {Math.round(overviewData.kpis.most_polluted_aqi)}
              </span>
            </div>
          </div>

          {/* National Visual Mascot Card */}
          <AQIHeroCard
            cityName="National Air Quality (India)"
            stateName="All Cities Benchmark"
            countryName="India"
            usAqi={Math.round(overviewData.kpis.national_avg_aqi)}
            cpcbAqi={Math.round(overviewData.kpis.national_avg_aqi)}
            pm25={Math.round(overviewData.kpis.national_avg_aqi * 0.45)}
            pm10={Math.round(overviewData.kpis.national_avg_aqi * 0.72)}
            observationTime="Dataset Benchmark"
            isLive={false}
          />

          {/* Rankings Table & Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Top 10 Leaderboard */}
            <div className="lg:col-span-7 bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs">
              <h3 className="font-extrabold text-base text-charcoal dark:text-stone-100 mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                City Air Quality Rankings (Cleanest to Most Polluted)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-stone-50 dark:bg-stone-800/50 text-charcoal-muted dark:text-stone-400 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Rank</th>
                      <th className="py-2.5 px-3">City</th>
                      <th className="py-2.5 px-3">Average AQI</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                    {overviewData.rankings.map((r: any, idx: number) => (
                      <tr
                        key={r.City}
                        className="hover:bg-stone-50 dark:hover:bg-stone-800/40 transition-colors"
                      >
                        <td className="py-2.5 px-3 font-extrabold">
                          {idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : `#${idx + 1}`}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-charcoal dark:text-stone-100">
                          {r.City}
                        </td>
                        <td className="py-2.5 px-3 font-black text-sm">
                          {Math.round(r['Average AQI'])}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                            style={{
                              backgroundColor: `${r.Color}20`,
                              color: r.Color
                            }}
                          >
                            {r.Category}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <button
                            onClick={() => {
                              onSelectCity(r.City);
                              setViewMode('specific');
                            }}
                            className="text-[11px] font-bold text-forest-700 dark:text-forest-400 hover:underline"
                          >
                            Inspect →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* AQI Category Distribution Pie */}
            <div className="lg:col-span-5 bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-base text-charcoal dark:text-stone-100 mb-1">
                  Air Quality Bucket Distribution
                </h3>
                <p className="text-xs text-charcoal-muted dark:text-stone-400 mb-4">
                  Percentage of observations in each CPCB standard tier
                </p>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={overviewData.category_distribution}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      innerRadius={40}
                      paddingAngle={3}
                    >
                      {overviewData.category_distribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any, name: any, item: any) => [
                        `${val} days (${item.payload.percentage}%)`,
                        name
                      ]}
                      contentStyle={{
                        borderRadius: '0.75rem',
                        backgroundColor: '#1C1917',
                        color: '#F5F5F4',
                        border: 'none',
                        fontSize: '12px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-stone-100 dark:border-stone-800">
                {overviewData.category_distribution.map((cat) => (
                  <div key={cat.category} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="text-charcoal dark:text-stone-300 font-semibold truncate">
                      {cat.category}: <span className="text-charcoal-muted dark:text-stone-400">{cat.percentage}%</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
