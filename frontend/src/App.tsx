import React, { useState, useEffect } from 'react';
import { api } from './api';
import { MetadataResponse } from './types';
import { DatasetDashboard } from './pages/DatasetDashboard';
import { CityComparison } from './pages/CityComparison';
import { PredictionLab } from './pages/PredictionLab';
import { LiveCityAQI } from './pages/LiveCityAQI';
import { SettingsModal } from './components/SettingsModal';
import {
  Layers,
  Scale,
  Cpu,
  Radio,
  Sun,
  Moon,
  Settings as SettingsIcon,
  Wind,
  ShieldCheck,
  CheckCircle2,
  Menu,
  X
} from 'lucide-react';

export type ActiveTab = 'dashboard' | 'compare' | 'predict' | 'live';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [metadata, setMetadata] = useState<MetadataResponse | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>('Delhi');

  // Dark / Light Mode State — read from localStorage synchronously to prevent flash
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('aeris_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      // Fall back to OS preference
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  // Settings State
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aqiStandard, setAqiStandard] = useState('CPCB');
  const [refreshInterval, setRefreshInterval] = useState(0);
  const [sensitiveMode, setSensitiveMode] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Apply dark class to <html> and <body> immediately
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('aeris_theme', 'dark');
    } else {
      root.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('aeris_theme', 'light');
    }
  }, [isDark]);

  // Initial metadata fetch
  useEffect(() => {
    api.getMetadata()
      .then((meta) => {
        setMetadata(meta);
        if (meta.cities && meta.cities.length > 0) {
          if (!meta.cities.includes(selectedCity)) {
            setSelectedCity(meta.cities[0]);
          }
        }
      })
      .catch((err) => console.error('Failed to load metadata', err));
  }, []);

  const navItems = [
    { id: 'dashboard' as ActiveTab, label: 'Dataset Dashboard', icon: Layers, desc: 'Clean CPCB dataset view & city deep-dive' },
    { id: 'compare' as ActiveTab, label: 'City Comparison', icon: Scale, desc: 'Compare cities & see which has cleaner air' },
    { id: 'predict' as ActiveTab, label: 'AQI Prediction', icon: Cpu, desc: 'Predict today condition with 95%+ ML model' },
    { id: 'live' as ActiveTab, label: 'Check Your City AQI', icon: Radio, desc: 'Live open API lookup with recommendations' }
  ];

  return (
    <div className="min-h-screen bg-surface dark:bg-stone-950 text-charcoal dark:text-stone-100 flex flex-col font-sans transition-colors duration-200">
      {/* ----------------- TOP NAVBAR (aqi.in inspired) ----------------- */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-stone-900/95 backdrop-blur border-b border-stone-200/80 dark:border-stone-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-forest-700 text-white flex items-center justify-center font-black shadow-sm">
              <Wind className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg tracking-tight text-forest-900 dark:text-forest-100">
                  AERIS
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-forest-50 dark:bg-forest-950 text-forest-700 dark:text-forest-300 border border-forest-200 dark:border-forest-800">
                  Air Quality Intelligence
                </span>
              </div>
              <p className="text-[10px] text-charcoal-muted dark:text-stone-400 hidden sm:block">
                Explore air quality. Understand pollution. Make informed decisions.
              </p>
            </div>
          </div>

          {/* Center: Navigation Tabs (Desktop) */}
          <nav className="hidden md:flex items-center gap-1 bg-stone-100 dark:bg-stone-800/80 p-1 rounded-xl border border-stone-200/60 dark:border-stone-700/60">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${isActive
                      ? 'bg-white dark:bg-stone-900 text-forest-900 dark:text-forest-200 shadow-xs'
                      : 'text-charcoal-muted dark:text-stone-400 hover:text-charcoal dark:hover:text-stone-200'
                    }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-forest-700 dark:text-forest-400' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Actions (Dark Mode, Settings, Mobile Menu) */}
          <div className="flex items-center gap-2">
            {/* Dark / Light Mode Toggle Button with Clear Visual Label */}
            <button
              onClick={() => setIsDark(!isDark)}
              className="px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold text-charcoal hover:text-forest-900 dark:text-stone-200 dark:hover:text-white bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors border border-stone-200/80 dark:border-stone-700 cursor-pointer shadow-xs"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-stone-700" />
                  <span className="hidden sm:inline">Dark Mode</span>
                </>
              )}
            </button>

            {/* Settings Modal Button */}
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-xl text-charcoal-muted hover:text-charcoal dark:text-stone-300 dark:hover:text-white bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
              title="Settings & AQI Standards"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>

            {/* Mobile Nav Toggle */}
            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="md:hidden p-2 rounded-xl text-charcoal-muted hover:text-charcoal dark:text-stone-300 bg-stone-100 dark:bg-stone-800"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-stone-200 dark:border-stone-800 p-3 bg-white dark:bg-stone-900 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${isActive
                      ? 'bg-forest-50 dark:bg-forest-950 text-forest-800 dark:text-forest-200'
                      : 'text-charcoal-muted dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800'
                    }`}
                >
                  <Icon className="w-4 h-4 text-forest-700 dark:text-forest-400" />
                  <div className="text-left">
                    <span className="block font-black">{item.label}</span>
                    <span className="text-[10px] opacity-70 block font-normal">{item.desc}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ----------------- MAIN VIEW CONTENT ----------------- */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DatasetDashboard
            metadata={metadata}
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
          />
        )}

        {activeTab === 'compare' && (
          <CityComparison metadata={metadata} />
        )}

        {activeTab === 'predict' && (
          <PredictionLab
            metadata={metadata}
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
          />
        )}

        {activeTab === 'live' && (
          <LiveCityAQI />
        )}
      </main>

      {/* ----------------- BOTTOM STATUS FOOTER ----------------- */}
      <footer className="border-t border-stone-200/80 dark:border-stone-800/80 bg-white dark:bg-stone-900 py-4 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-charcoal-muted dark:text-stone-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-bold text-forest-700 dark:text-forest-400">
              <span className="w-2 h-2 rounded-full bg-forest-600 animate-pulse" />
              AERIS v2.0 Active
            </span>
            <span>•</span>
            <span>Standard: <strong>CPCB NAAQS (India)</strong></span>
            <span>•</span>
            <span>Open API: <strong>Open-Meteo Integration</strong></span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>B.Tech Minor Data Science Project</span>
            <span>•</span>
            <button
              onClick={() => setSettingsOpen(true)}
              className="text-forest-700 dark:text-forest-400 font-bold hover:underline"
            >
              Configure Settings
            </button>
          </div>
        </div>
      </footer>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        aqiStandard={aqiStandard}
        setAqiStandard={setAqiStandard}
        refreshInterval={refreshInterval}
        setRefreshInterval={setRefreshInterval}
        sensitiveMode={sensitiveMode}
        setSensitiveMode={setSensitiveMode}
      />
    </div>
  );
}
export default App;
