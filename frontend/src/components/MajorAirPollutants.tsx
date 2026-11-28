import React, { useState } from 'react';
import {
  Wind,
  Flame,
  Factory,
  Car,
  Sun,
  AlertCircle,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

interface MajorAirPollutantsProps {
  cityName: string;
  pollutants: Record<string, number>;
  pollutantsPpb?: Record<string, number>;
}

export function MajorAirPollutants({
  cityName,
  pollutants,
  pollutantsPpb
}: MajorAirPollutantsProps) {
  const [activeTab, setActiveTab] = useState('AQI');

  const tabs = ['AQI', 'History', 'PM2.5', 'PM10', 'CO', 'SO2', 'NO2', 'O3'];

  // Helper values
  const pm25 = Math.round(pollutants['PM2.5'] || 31);
  const pm10 = Math.round(pollutants['PM10'] || 40);
  const co = pollutantsPpb?.['CO'] || (pollutants['CO'] ? Math.round(pollutants['CO'] * 1000) : 1594);
  const so2 = pollutantsPpb?.['SO2'] || (pollutants['SO2'] ? Math.round(pollutants['SO2'] * 0.38) : 6);
  const no2 = pollutantsPpb?.['NO2'] || (pollutants['NO2'] ? Math.round(pollutants['NO2'] * 0.53) : 34);
  const o3 = pollutantsPpb?.['O3'] || (pollutants['O3'] ? Math.round(pollutants['O3'] * 0.51) : 10);

  const pollutantCards = [
    {
      id: 'pm25',
      name: 'Particulate Matter (PM2.5)',
      value: pm25,
      unit: 'µg/m³',
      barColor: pm25 > 60 ? 'border-l-rose-500' : (pm25 > 30 ? 'border-l-amber-400' : 'border-l-emerald-500'),
      icon: Wind,
      hasAlert: false
    },
    {
      id: 'pm10',
      name: 'Particulate Matter (PM10)',
      value: pm10,
      unit: 'µg/m³',
      barColor: pm10 > 100 ? 'border-l-rose-500' : (pm10 > 35 ? 'border-l-amber-400' : 'border-l-emerald-500'),
      icon: Wind,
      hasAlert: true
    },
    {
      id: 'co',
      name: 'Carbon Monoxide (CO)',
      value: co,
      unit: 'ppb',
      barColor: 'border-l-emerald-400',
      icon: Flame,
      hasAlert: false
    },
    {
      id: 'so2',
      name: 'Sulfur Dioxide (SO2)',
      value: so2,
      unit: 'ppb',
      barColor: 'border-l-emerald-400',
      icon: Factory,
      hasAlert: false
    },
    {
      id: 'no2',
      name: 'Nitrogen Dioxide (NO2)',
      value: no2,
      unit: 'ppb',
      barColor: 'border-l-emerald-400',
      icon: Car,
      hasAlert: false
    },
    {
      id: 'o3',
      name: 'Ozone (O3)',
      value: o3,
      unit: 'ppb',
      barColor: 'border-l-emerald-400',
      icon: Sun,
      hasAlert: false
    }
  ];

  return (
    <div className="space-y-4 pt-2">
      {/* Section Header with Tabs (Matching Image 4) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-charcoal dark:text-white tracking-tight">
            Major Air Pollutants
          </h2>
          <p className="text-xs sm:text-sm text-forest-700 dark:text-sky-400 font-semibold">
            {cityName}
          </p>
        </div>

        {/* Top Tabs (Image 4) */}
        <div className="flex flex-wrap items-center gap-1.5 bg-stone-100 dark:bg-stone-900 p-1 rounded-2xl border border-stone-200 dark:border-stone-800 text-xs">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all ${activeTab === tab
                  ? 'bg-forest-700 dark:bg-sky-600 text-white shadow-xs'
                  : 'text-charcoal-muted hover:text-charcoal dark:text-stone-400 dark:hover:text-white'
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* 2x3 Grid of Pollutant Cards (Matching Image 4) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pollutantCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`bg-white dark:bg-stone-900/90 hover:bg-stone-50 dark:hover:bg-stone-850 rounded-2xl p-5 border border-stone-200 dark:border-stone-800/80 border-l-[5px] ${card.barColor} shadow-xs dark:shadow-md flex items-center justify-between transition-all cursor-pointer relative group`}
            >
              {card.hasAlert && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white font-black text-[11px] flex items-center justify-center shadow-md animate-pulse">
                  !
                </span>
              )}

              <div className="flex items-center gap-3.5 pr-2">
                <div className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-charcoal dark:text-stone-300 group-hover:text-forest-700 dark:group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-charcoal dark:text-stone-200 group-hover:text-forest-800 dark:group-hover:text-white transition-colors">
                    {card.name}
                  </h4>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-right">
                  <span className="text-xl sm:text-2xl font-black text-charcoal dark:text-white block leading-none">
                    {card.value}
                  </span>
                  <span className="text-[11px] font-semibold text-charcoal-muted dark:text-stone-400">
                    {card.unit}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-charcoal-muted dark:text-stone-500 group-hover:text-charcoal dark:group-hover:text-stone-300 transition-colors" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
