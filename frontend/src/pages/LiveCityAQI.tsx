import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { LiveCityResponse } from '../types';
import { AQIHeroCard } from '../components/AQIHeroCard';
import { MajorAirPollutants } from '../components/MajorAirPollutants';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Radio,
  Search,
  MapPin,
  RefreshCw,
  AlertCircle,
  Clock,
  Compass,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export function LiveCityAQI() {
  const [queryCity, setQueryCity] = useState('');
  const [queryState, setQueryState] = useState('');
  const [suggestions, setSuggestions] = useState<Array<{ city: string; state: string; country: string }>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveData, setLiveData] = useState<LiveCityResponse | null>(null);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const currentRequestId = useRef<number>(0);

  // Popular quick-pick cities across India
  const popularPicks = [
    { city: 'Delhi', state: 'Delhi' },
    { city: 'Mumbai', state: 'Maharashtra' },
    { city: 'Bengaluru', state: 'Karnataka' },
    { city: 'Kolkata', state: 'West Bengal' },
    { city: 'Chennai', state: 'Tamil Nadu' },
    { city: 'Hyderabad', state: 'Telangana' },
    { city: 'Ahmedabad', state: 'Gujarat' },
    { city: 'Pune', state: 'Maharashtra' },
    { city: 'Jaipur', state: 'Rajasthan' },
    { city: 'Lucknow', state: 'Uttar Pradesh' },
    { city: 'Patna', state: 'Bihar' }
  ];

  // ❌ REMOVED: Do NOT auto-load Delhi on mount — user must explicitly search a city
  // The page should start empty with the search box ready.

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions when query changes
  useEffect(() => {
    if (!queryCity.trim()) {
      // Show default recommendations when empty
      api.suggestLiveCities('').then((res) => setSuggestions(res)).catch(() => { });
      return;
    }

    const timer = setTimeout(() => {
      api.suggestLiveCities(queryCity)
        .then((res) => {
          setSuggestions(res);
        })
        .catch(() => { });
    }, 200);

    return () => clearTimeout(timer);
  }, [queryCity]);

  const fetchLiveAQI = (city: string, state: string = '') => {
    if (!city.trim()) return;
    const reqId = ++currentRequestId.current;
    setLoading(true);
    setError(null);
    setShowSuggestions(false);

    api.getLiveCity(city.trim(), state.trim())
      .then((data) => {
        // Only update if this is still the latest request (prevent race conditions)
        if (reqId === currentRequestId.current) {
          setLiveData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (reqId === currentRequestId.current) {
          setError(err.message || `Unable to locate atmospheric data for '${city}'.`);
          setLoading(false);
        }
      });
  };

  const handleSelectSuggestion = (item: { city: string; state: string }) => {
    setQueryCity(item.city);
    setQueryState(item.state);
    fetchLiveAQI(item.city, item.state);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryCity.trim()) return;
    fetchLiveAQI(queryCity, queryState);
  };

  return (
    <div className="space-y-6">
      {/* Search & Autocomplete Recommendation Box */}
      <div
        ref={searchContainerRef}
        className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs relative"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-forest-50 dark:bg-forest-950/50 text-forest-700 dark:text-forest-400 border border-forest-200 dark:border-forest-800">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-charcoal dark:text-stone-100">
                Check Real-Time City AQI (Live Open API)
              </h1>
              <p className="text-xs text-charcoal-muted dark:text-stone-400">
                Free real-time atmospheric measurements and 7-day hourly forecasts across India
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Open-Meteo & CPCB Engine Active</span>
          </div>
        </div>

        {/* Input Form with Live Suggestions */}
        <form onSubmit={handleSearchSubmit} className="pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-6 relative">
              <label className="block text-[11px] font-bold text-charcoal-muted dark:text-stone-400 uppercase tracking-wider mb-1">
                Enter City Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={queryCity}
                  onChange={(e) => {
                    setQueryCity(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="e.g. Delhi, Jaipur, Varanasi, Patna..."
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-charcoal dark:text-stone-100 font-semibold text-xs sm:text-sm py-2.5 pl-9 pr-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-forest-500"
                />
                <Search className="w-4 h-4 text-charcoal-muted dark:text-stone-400 absolute left-3 top-3" />
              </div>

              {/* Suggestions / Recommendations Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-30 left-0 right-0 mt-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-charcoal-muted dark:text-stone-400 bg-stone-50 dark:bg-stone-800/50 border-b border-stone-100 dark:border-stone-800">
                    Recommended Cities & States
                  </div>
                  {suggestions.map((item, idx) => (
                    <button
                      key={`${item.city}-${item.state}-${idx}`}
                      type="button"
                      onClick={() => handleSelectSuggestion(item)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-forest-50 dark:hover:bg-forest-950/40 flex items-center justify-between border-b border-stone-50 dark:border-stone-800/30 transition-colors"
                    >
                      <span className="font-bold text-charcoal dark:text-stone-100">
                        📍 {item.city}
                      </span>
                      <span className="text-[11px] text-charcoal-muted dark:text-stone-400">
                        {item.state}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-bold text-charcoal-muted dark:text-stone-400 uppercase tracking-wider mb-1">
                State (Optional)
              </label>
              <input
                type="text"
                value={queryState}
                onChange={(e) => setQueryState(e.target.value)}
                placeholder="e.g. Maharashtra, Bihar..."
                className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-charcoal dark:text-stone-100 font-semibold text-xs sm:text-sm py-2.5 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all shadow-xs disabled:opacity-50"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                {loading ? 'Fetching...' : 'Check AQI'}
              </button>
            </div>
          </div>
        </form>

        {/* Quick-Pick Popular City Recommendations */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-stone-100 dark:border-stone-800 text-xs">
          <span className="text-[11px] font-bold text-charcoal-muted dark:text-stone-400 mr-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" /> Quick Recommendations:
          </span>
          {popularPicks.map((p) => (
            <button
              key={p.city}
              type="button"
              onClick={() => {
                setQueryCity(p.city);
                setQueryState(p.state);
                fetchLiveAQI(p.city, p.state);
              }}
              className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-forest-100 dark:hover:bg-forest-950 text-charcoal dark:text-stone-300 text-[11px] font-semibold transition-colors"
            >
              {p.city}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* LIVE DATA RESULTS — Empty welcome state when no search done yet */}
      {!liveData && !loading && !error && (
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-10 border border-stone-200/80 dark:border-stone-800 shadow-xs text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-forest-50 dark:bg-forest-950/50 mb-4 border border-forest-200 dark:border-forest-800">
            <Radio className="w-8 h-8 text-forest-700 dark:text-forest-400 animate-pulse" />
          </div>
          <h2 className="text-xl font-extrabold text-charcoal dark:text-stone-100 mb-2">
            Enter a City to Check Live AQI
          </h2>
          <p className="text-sm text-charcoal-muted dark:text-stone-400 max-w-md mx-auto mb-5">
            Type your city name in the search box above and press <strong>Check AQI</strong>, or click one of the quick recommendation chips below to instantly load real-time air quality data.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {popularPicks.slice(0, 6).map((p) => (
              <button
                key={p.city}
                onClick={() => {
                  setQueryCity(p.city);
                  setQueryState(p.state);
                  fetchLiveAQI(p.city, p.state);
                }}
                className="px-3.5 py-2 rounded-xl bg-forest-50 dark:bg-forest-950/50 text-forest-800 dark:text-forest-300 border border-forest-200 dark:border-forest-800 text-xs font-bold hover:bg-forest-100 dark:hover:bg-forest-950 transition-colors"
              >
                📍 {p.city}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* LIVE DATA RESULTS */}
      {liveData && (
        <div className="space-y-6">
          {/* Authentic AQI.in Hero Card (Image 1 & Image 5) */}
          <AQIHeroCard
            cityName={liveData.city}
            stateName={liveData.state}
            countryName={liveData.country}
            usAqi={liveData.us_aqi || Math.round(liveData.cpcb_aqi)}
            cpcbAqi={liveData.cpcb_aqi}
            pm25={liveData.pollutants['PM2.5'] || 31}
            pm10={liveData.pollutants['PM10'] || 40}
            observationTime={liveData.observation_time}
            weather={liveData.weather}
            rank={liveData.rank}
            isLive={true}
          />

          {/* Major Air Pollutants Grid (Image 4) */}
          <MajorAirPollutants
            cityName={liveData.city}
            pollutants={liveData.pollutants}
            pollutantsPpb={liveData.pollutants_ppb}
          />

          {/* 7-Day / Hourly Atmospheric Forecast Chart */}
          {liveData.forecast && liveData.forecast.length > 0 && (
            <div className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-extrabold text-base text-charcoal dark:text-stone-100">
                    Live Hourly Air Quality Projection (Next 48 Hours)
                  </h3>
                  <p className="text-xs text-charcoal-muted dark:text-stone-400">
                    Calculated from atmospheric chemical dispersion models
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  Continuous Forecast Curve
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={liveData.forecast.slice(0, 48)}>
                    <defs>
                      <linearGradient id="liveAqiGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={(val) => {
                        const d = new Date(val);
                        return `${d.getHours()}:00`;
                      }}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      labelFormatter={(label) => new Date(label).toLocaleString()}
                      formatter={(val: any) => [`${Math.round(val)} AQI`, 'Projected AQI']}
                      contentStyle={{
                        borderRadius: '0.75rem',
                        backgroundColor: '#1C1917',
                        color: '#F5F5F4',
                        border: 'none',
                        fontSize: '12px'
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="estimated_aqi"
                      name="Projected AQI"
                      stroke="#059669"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#liveAqiGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
