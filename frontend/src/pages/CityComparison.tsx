import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { ComparisonResponse, MetadataResponse } from '../types';
import { AQIBadge } from '../components/AQIBadge';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LineChart,
  Line
} from 'recharts';
import {
  Scale,
  Award,
  TrendingDown,
  TrendingUp,
  Plus,
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface CityComparisonProps {
  metadata: MetadataResponse | null;
}

export function CityComparison({ metadata }: CityComparisonProps) {
  const allCities = metadata?.cities || ['Delhi', 'Mumbai', 'Bengaluru', 'Kolkata', 'Chennai', 'Hyderabad'];
  const [selectedCities, setSelectedCities] = useState<string[]>(['Delhi', 'Bengaluru']);
  const [compData, setCompData] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchComparison = (citiesToCompare: string[]) => {
    if (citiesToCompare.length < 2) return;
    setLoading(true);
    api.getComparison(citiesToCompare)
      .then((data) => {
        setCompData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Comparison error', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchComparison(selectedCities);
  }, [selectedCities]);

  const toggleCity = (city: string) => {
    if (selectedCities.includes(city)) {
      if (selectedCities.length <= 2) {
        alert('Please keep at least 2 cities for a meaningful comparison.');
        return;
      }
      setSelectedCities(selectedCities.filter((c) => c !== city));
    } else {
      if (selectedCities.length >= 5) {
        alert('Maximum 5 cities can be compared simultaneously.');
        return;
      }
      setSelectedCities([...selectedCities, city]);
    }
  };

  // Find winner (lowest average AQI) and runner-up
  const sortedSummary = compData?.summary
    ? [...compData.summary].sort((a: any, b: any) => (a['Average AQI'] || 0) - (b['Average AQI'] || 0))
    : [];

  const cleanestCity = sortedSummary.length > 0 ? sortedSummary[0] : null;
  const mostPollutedCity = sortedSummary.length > 1 ? sortedSummary[sortedSummary.length - 1] : null;

  let cleanerPct = 0;
  if (cleanestCity && mostPollutedCity && mostPollutedCity['Average AQI'] > 0) {
    cleanerPct = Math.round(
      ((mostPollutedCity['Average AQI'] - cleanestCity['Average AQI']) / mostPollutedCity['Average AQI']) * 100
    );
  }

  // Bar chart data for AQI & PM2.5
  const barChartData = sortedSummary.map((item: any) => ({
    city: item.City,
    'Average AQI': Math.round(item['Average AQI'] || 0),
    'PM2.5 (µg/m³)': Math.round(item['PM2.5'] || 0),
    'PM10 (µg/m³)': Math.round(item['PM10'] || 0)
  }));

  return (
    <div className="space-y-6">
      {/* Header & City Selector Pills */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-forest-50 dark:bg-forest-950/50 text-forest-700 dark:text-forest-400 border border-forest-200 dark:border-forest-800">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-charcoal dark:text-stone-100">
                City Air Quality Comparison
              </h1>
              <p className="text-xs text-charcoal-muted dark:text-stone-400">
                Compare multiple cities side-by-side to determine which has cleaner, healthier air
              </p>
            </div>
          </div>

          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-charcoal-muted dark:text-stone-400">
            {selectedCities.length} Cities Selected
          </span>
        </div>

        {/* City Toggle Buttons */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-100 dark:border-stone-800">
          <span className="text-xs font-bold text-charcoal-muted dark:text-stone-400 self-center mr-1">
            Toggle Cities:
          </span>
          {allCities.map((city) => {
            const isSelected = selectedCities.includes(city);
            return (
              <button
                key={city}
                onClick={() => toggleCity(city)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-forest-700 text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-stone-800 text-charcoal dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {isSelected ? <CheckCircle className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {city}
              </button>
            );
          })}
        </div>
      </div>

      {/* PROMINENT WINNER / VERDICT CARD */}
      {cleanestCity && mostPollutedCity && (
        <div className="bg-gradient-to-r from-emerald-500 via-teal-600 to-forest-800 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-white/20 backdrop-blur border border-white/20 uppercase tracking-wider mb-2">
                <Award className="w-4 h-4 text-amber-300" />
                Air Quality Verdict
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                🏆 {cleanestCity.City} has the Cleanest Air!
              </h2>
              <p className="mt-1 text-sm text-emerald-100 leading-relaxed">
                With an average AQI of <strong className="text-white font-extrabold">{Math.round(cleanestCity['Average AQI'])}</strong> ({cleanestCity.Category}),{' '}
                <strong>{cleanestCity.City}</strong> is{' '}
                <span className="bg-amber-400 text-stone-900 px-1.5 py-0.5 rounded font-black">
                  {cleanerPct}% cleaner
                </span>{' '}
                than <strong>{mostPollutedCity.City}</strong> (AQI {Math.round(mostPollutedCity['Average AQI'])}).
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/20">
              <div className="text-center px-3 border-r border-white/20">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200 block">
                  Best City
                </span>
                <span className="text-2xl font-black block">{cleanestCity.City}</span>
                <span className="text-xs font-bold text-emerald-200">
                  AQI {Math.round(cleanestCity['Average AQI'])}
                </span>
              </div>
              <div className="text-center px-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-200 block">
                  Most Polluted
                </span>
                <span className="text-2xl font-black block">{mostPollutedCity.City}</span>
                <span className="text-xs font-bold text-rose-200">
                  AQI {Math.round(mostPollutedCity['Average AQI'])}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedSummary.map((c: any, idx: number) => {
          const isWinner = idx === 0;
          return (
            <div
              key={c.City}
              className={`rounded-2xl p-5 border transition-all relative ${
                isWinner
                  ? 'bg-emerald-50/70 border-emerald-300 dark:bg-emerald-950/30 dark:border-emerald-800 shadow-sm'
                  : 'bg-white dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 shadow-xs'
              }`}
            >
              {isWinner && (
                <span className="absolute top-4 right-4 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Award className="w-3 h-3" /> Cleanest
                </span>
              )}

              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-xs font-extrabold text-charcoal-muted dark:text-stone-400">
                  Rank #{idx + 1}
                </span>
                <h3 className="text-xl font-black text-charcoal dark:text-stone-100">
                  {c.City}
                </h3>
              </div>

              <div className="flex items-baseline gap-2 mb-3">
                <span
                  className="text-4xl font-black tracking-tight"
                  style={{ color: c.Color }}
                >
                  {Math.round(c['Average AQI'])}
                </span>
                <span className="text-xs font-bold uppercase" style={{ color: c.Color }}>
                  {c.Category}
                </span>
              </div>

              {/* Pollutant meters */}
              <div className="space-y-2 text-xs pt-3 border-t border-stone-100 dark:border-stone-800">
                <div className="flex justify-between font-semibold">
                  <span className="text-charcoal-muted dark:text-stone-400">PM2.5 Concentration</span>
                  <span className="text-charcoal dark:text-stone-200 font-bold">
                    {Math.round(c['PM2.5'] || 0)} µg/m³
                  </span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span className="text-charcoal-muted dark:text-stone-400">PM10 Concentration</span>
                  <span className="text-charcoal dark:text-stone-200 font-bold">
                    {Math.round(c['PM10'] || 0)} µg/m³
                  </span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span className="text-charcoal-muted dark:text-stone-400">Peak Spike (Max AQI)</span>
                  <span className="text-rose-600 font-bold">
                    {Math.round(c['Max AQI'] || 0)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison Charts */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs">
        <h3 className="font-extrabold text-base text-charcoal dark:text-stone-100 mb-1">
          Direct Pollutant & AQI Metric Benchmark
        </h3>
        <p className="text-xs text-charcoal-muted dark:text-stone-400 mb-4">
          Lower values signify cleaner, healthier air quality
        </p>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barChartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="city" tick={{ fontSize: 12, fontWeight: 700 }} />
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
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="Average AQI" fill="#059669" radius={[4, 4, 0, 0]} />
              <Bar dataKey="PM2.5 (µg/m³)" fill="#D97706" radius={[4, 4, 0, 0]} />
              <Bar dataKey="PM10 (µg/m³)" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Comparison Matrix Table */}
      {compData?.summary && (
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs">
          <h3 className="font-extrabold text-base text-charcoal dark:text-stone-100 mb-3">
            Comprehensive City Comparison Table
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-stone-50 dark:bg-stone-800/50 text-charcoal-muted dark:text-stone-400 uppercase font-bold text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">City</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Average AQI</th>
                  <th className="py-2.5 px-3">Max AQI</th>
                  <th className="py-2.5 px-3">Min AQI</th>
                  <th className="py-2.5 px-3">PM2.5</th>
                  <th className="py-2.5 px-3">PM10</th>
                  <th className="py-2.5 px-3">NO2</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {sortedSummary.map((row: any, idx: number) => (
                  <tr
                    key={row.City}
                    className="hover:bg-stone-50 dark:hover:bg-stone-800/40 transition-colors"
                  >
                    <td className="py-2.5 px-3 font-extrabold text-charcoal dark:text-stone-100">
                      {idx === 0 ? '🏆 ' : ''}{row.City}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          backgroundColor: `${row.Color}20`,
                          color: row.Color
                        }}
                      >
                        {row.Category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-black text-sm">{Math.round(row['Average AQI'] || 0)}</td>
                    <td className="py-2.5 px-3 font-bold text-rose-600">{Math.round(row['Max AQI'] || 0)}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-600">{Math.round(row['Min AQI'] || 0)}</td>
                    <td className="py-2.5 px-3 font-semibold">{Math.round(row['PM2.5'] || 0)}</td>
                    <td className="py-2.5 px-3 font-semibold">{Math.round(row['PM10'] || 0)}</td>
                    <td className="py-2.5 px-3 font-semibold">{Math.round(row['NO2'] || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
