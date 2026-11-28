import React from 'react';

interface PollutantData {
  name: string;
  value: number;
  unit: string;
  standardLimit: number;
  description: string;
}

interface PollutantGridProps {
  pollutants: Record<string, number>;
}

const CPCB_LIMITS: Record<string, { limit: number; unit: string; desc: string }> = {
  'PM2.5': { limit: 60, unit: 'µg/m³', desc: 'Fine respirable particles' },
  'PM10': { limit: 100, unit: 'µg/m³', desc: 'Inhalable coarse particles' },
  'NO2': { limit: 80, unit: 'µg/m³', desc: 'Nitrogen dioxide' },
  'SO2': { limit: 80, unit: 'µg/m³', desc: 'Sulphur dioxide' },
  'CO': { limit: 2.0, unit: 'mg/m³', desc: 'Carbon monoxide' },
  'O3': { limit: 100, unit: 'µg/m³', desc: 'Ground-level ozone' }
};

export function PollutantGrid({ pollutants }: PollutantGridProps) {
  const pollutantKeys = ['PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3'];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {pollutantKeys.map((key) => {
        const val = pollutants[key] ?? 0;
        const config = CPCB_LIMITS[key] || { limit: 100, unit: 'µg/m³', desc: '' };
        const pct = Math.min(Math.round((val / config.limit) * 100), 200);

        // Safe vs Moderate vs Exceeded
        let statusColor = 'text-emerald-600 dark:text-emerald-400';
        let barColor = 'bg-emerald-500';
        let statusBadge = 'Safe';
        let badgeBg = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800';

        if (val > config.limit * 1.5) {
          statusColor = 'text-rose-600 dark:text-rose-400';
          barColor = 'bg-rose-500';
          statusBadge = 'Exceeded';
          badgeBg = 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800';
        } else if (val > config.limit) {
          statusColor = 'text-amber-600 dark:text-amber-400';
          barColor = 'bg-amber-500';
          statusBadge = 'Moderate';
          badgeBg = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800';
        }

        return (
          <div
            key={key}
            className="bg-white dark:bg-stone-900 rounded-xl p-3.5 border border-stone-200/80 dark:border-stone-800 shadow-xs flex flex-col justify-between hover:shadow-sm transition-shadow"
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-extrabold text-sm text-charcoal dark:text-stone-100">
                  {key}
                </span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${badgeBg}`}>
                  {statusBadge}
                </span>
              </div>
              <p className="text-[10px] text-charcoal-muted dark:text-stone-400 mb-2 truncate">
                {config.desc}
              </p>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <span className={`text-xl font-black ${statusColor}`}>
                  {typeof val === 'number' ? (key === 'CO' ? val.toFixed(2) : Math.round(val)) : val}
                </span>
                <span className="text-[11px] font-semibold text-charcoal-muted dark:text-stone-400">
                  {config.unit}
                </span>
              </div>

              {/* Progress bar vs safe limit */}
              <div className="w-full bg-stone-100 dark:bg-stone-800 rounded-full h-1.5 overflow-hidden mb-1">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>

              <div className="flex justify-between text-[9px] text-charcoal-muted dark:text-stone-500">
                <span>Safe: ≤{config.limit}</span>
                <span>{pct}% limit</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
