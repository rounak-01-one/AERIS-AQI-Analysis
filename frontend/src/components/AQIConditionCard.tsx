import React, { useState } from 'react';
import {
  ShieldAlert,
  Wind,
  CheckCircle2,
  AlertTriangle,
  HeartPulse,
  Home,
  Fan,
  Activity,
  Trees
} from 'lucide-react';

interface AQIConditionCardProps {
  aqi: number;
  usAqi?: number;
  cityName: string;
  stateOrSub?: string;
  primaryPollutant?: string;
  observationTime?: string;
  isLive?: boolean;
}

export function AQIConditionCard({
  aqi,
  usAqi,
  cityName,
  stateOrSub = 'India',
  primaryPollutant = 'PM2.5',
  observationTime,
  isLive = false
}: AQIConditionCardProps) {
  // If usAqi is provided, default to US-EPA standard (matching Google Search and aqi.in)
  const [activeStandard, setActiveStandard] = useState<'US-EPA' | 'CPCB'>(usAqi ? 'US-EPA' : 'CPCB');

  const currentDisplayAqi = activeStandard === 'US-EPA' && usAqi ? usAqi : aqi;

  // Determine standard Tier based on active standard
  const getTier = (val: number, standard: 'US-EPA' | 'CPCB') => {
    if (standard === 'US-EPA') {
      // US-EPA Standard (Google Search & aqi.in default)
      if (val <= 50) {
        return {
          bucket: 'Good',
          color: '#059669',
          bgLight: 'bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-100',
          badgeBg: 'bg-emerald-600 text-white',
          statusDesc: 'Air quality is considered satisfactory, and air pollution poses little or no risk.',
          characterMood: 'happy',
          advice: {
            mask: { needed: false, label: 'Mask Not Needed', sub: 'Air is clean and fresh to breathe freely' },
            windows: { open: true, label: 'Open Windows', sub: 'Let fresh outdoor air circulate inside' },
            purifier: { needed: false, label: 'Purifier Off', sub: 'Natural indoor air is safe and pure' },
            exercise: { allowed: true, label: 'Outdoor Exercise', sub: 'Ideal for running, sports & cycling' }
          }
        };
      }
      if (val <= 100) {
        return {
          bucket: 'Moderate',
          color: '#D97706',
          bgLight: 'bg-amber-50 border-amber-200 text-amber-950 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-100',
          badgeBg: 'bg-amber-600 text-white',
          statusDesc: 'Air quality is acceptable; very sensitive people may experience minor discomfort.',
          characterMood: 'calm',
          advice: {
            mask: { needed: false, label: 'Mask Optional', sub: 'Sensitive groups can consider light mask' },
            windows: { open: true, label: 'Ventilate Clean Air', sub: 'Safe to open windows during day' },
            purifier: { needed: false, label: 'Purifier Optional', sub: 'Not strictly required today' },
            exercise: { allowed: true, label: 'Enjoy Outdoors', sub: 'Good for normal outdoor recreation' }
          }
        };
      }
      if (val <= 150) {
        return {
          bucket: 'Unhealthy for Sensitive',
          color: '#EA580C',
          bgLight: 'bg-orange-50 border-orange-200 text-orange-950 dark:bg-orange-950/40 dark:border-orange-800 dark:text-orange-100',
          badgeBg: 'bg-orange-600 text-white',
          statusDesc: 'Members of sensitive groups (asthma, children, elderly) may experience health effects.',
          characterMood: 'cautious',
          advice: {
            mask: { needed: true, label: 'Mask for Sensitive', sub: 'Children and asthma patients wear mask' },
            windows: { open: false, label: 'Close Windows', sub: 'Limit dust & outdoor particles entry' },
            purifier: { needed: true, label: 'Purifier on Auto', sub: 'Helpful for sensitive family members' },
            exercise: { allowed: false, label: 'Moderate Workout', sub: 'Avoid heavy early-morning jogging' }
          }
        };
      }
      if (val <= 200) {
        return {
          bucket: 'Unhealthy',
          color: '#DC2626',
          bgLight: 'bg-red-50 border-red-200 text-red-950 dark:bg-red-950/40 dark:border-red-800 dark:text-red-100',
          badgeBg: 'bg-red-600 text-white',
          statusDesc: 'Everyone may begin to experience health effects; sensitive groups experience more serious effects.',
          characterMood: 'distressed',
          advice: {
            mask: { needed: true, label: 'Wear N95 Mask', sub: 'Mandatory when commuting outdoors' },
            windows: { open: false, label: 'Keep Windows Shut', sub: 'Keep polluted outdoor air out' },
            purifier: { needed: true, label: 'Run Air Purifier', sub: 'Keep indoor air filtration active' },
            exercise: { allowed: false, label: 'Avoid Outdoors', sub: 'Exercise indoors to protect lungs' }
          }
        };
      }
      if (val <= 300) {
        return {
          bucket: 'Very Unhealthy',
          color: '#9333EA',
          bgLight: 'bg-purple-50 border-purple-200 text-purple-950 dark:bg-purple-950/40 dark:border-purple-800 dark:text-purple-100',
          badgeBg: 'bg-purple-800 text-white',
          statusDesc: 'Health alert: The risk of health effects is increased for the entire population.',
          characterMood: 'respirator',
          advice: {
            mask: { needed: true, label: 'N95 / HEPA Mask', sub: 'Do not step out without high filtration mask' },
            windows: { open: false, label: 'Seal Doors & Windows', sub: 'Heavy smog infiltration hazard' },
            purifier: { needed: true, label: 'Run Purifier High', sub: 'Continuous HEPA filtration required' },
            exercise: { allowed: false, label: 'No Outdoor Sports', sub: 'Stay strictly indoors' }
          }
        };
      }
      return {
        bucket: 'Hazardous',
        color: '#7F1D1D',
        bgLight: 'bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-100',
        badgeBg: 'bg-rose-900 text-white',
        statusDesc: 'Emergency condition: Health warning of emergency conditions. The entire population is affected.',
        characterMood: 'hazmat',
        advice: {
          mask: { needed: true, label: 'High Filtration Mask', sub: 'Extreme hazard. Limit any outdoor exposure' },
          windows: { open: false, label: 'Strict Indoor Quarantine', sub: 'Hazardous atmospheric condition' },
          purifier: { needed: true, label: 'Purifier Turbo Mode', sub: 'High risk of indoor particulate spike' },
          exercise: { allowed: false, label: 'Stay Indoors', sub: 'Strictly avoid all physical outdoor effort' }
        }
      };
    } else {
      // CPCB India NAAQS Standard
      if (val <= 50) {
        return {
          bucket: 'Good',
          color: '#059669',
          bgLight: 'bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-100',
          badgeBg: 'bg-emerald-600 text-white',
          statusDesc: 'Air quality is satisfactory, posing little or no health risk.',
          characterMood: 'happy',
          advice: {
            mask: { needed: false, label: 'Mask Not Needed', sub: 'Air is clean and fresh to breathe freely' },
            windows: { open: true, label: 'Open Windows', sub: 'Let fresh outdoor air circulate inside' },
            purifier: { needed: false, label: 'Purifier Off', sub: 'Natural indoor air is safe and pure' },
            exercise: { allowed: true, label: 'Outdoor Exercise', sub: 'Ideal for running, sports & cycling' }
          }
        };
      }
      if (val <= 100) {
        return {
          bucket: 'Satisfactory',
          color: '#65A30D',
          bgLight: 'bg-lime-50 border-lime-200 text-lime-950 dark:bg-lime-950/40 dark:border-lime-800 dark:text-lime-100',
          badgeBg: 'bg-lime-600 text-white',
          statusDesc: 'Air quality is acceptable. Minor discomfort possible for hypersensitive people.',
          characterMood: 'calm',
          advice: {
            mask: { needed: false, label: 'Mask Optional', sub: 'Sensitive groups can consider light mask' },
            windows: { open: true, label: 'Ventilate Clean Air', sub: 'Safe to open windows during day' },
            purifier: { needed: false, label: 'Purifier Optional', sub: 'Not strictly required today' },
            exercise: { allowed: true, label: 'Enjoy Outdoors', sub: 'Good for normal outdoor recreation' }
          }
        };
      }
      if (val <= 200) {
        return {
          bucket: 'Moderate',
          color: '#D97706',
          bgLight: 'bg-amber-50 border-amber-200 text-amber-950 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-100',
          badgeBg: 'bg-amber-600 text-white',
          statusDesc: 'Breathing discomfort to people with asthma, heart and lung diseases.',
          characterMood: 'cautious',
          advice: {
            mask: { needed: true, label: 'Mask for Sensitive', sub: 'Children and asthma patients wear mask' },
            windows: { open: false, label: 'Close Windows', sub: 'Limit dust & outdoor particles entry' },
            purifier: { needed: true, label: 'Purifier on Auto', sub: 'Helpful for sensitive family members' },
            exercise: { allowed: false, label: 'Moderate Workout', sub: 'Avoid heavy early-morning jogging' }
          }
        };
      }
      if (val <= 300) {
        return {
          bucket: 'Poor',
          color: '#EA580C',
          bgLight: 'bg-orange-50 border-orange-200 text-orange-950 dark:bg-orange-950/40 dark:border-orange-800 dark:text-orange-100',
          badgeBg: 'bg-orange-600 text-white',
          statusDesc: 'Breathing discomfort to most people on prolonged outdoor exposure.',
          characterMood: 'distressed',
          advice: {
            mask: { needed: true, label: 'Wear N95 Mask', sub: 'Mandatory when commuting outdoors' },
            windows: { open: false, label: 'Keep Windows Shut', sub: 'Keep polluted outdoor air out' },
            purifier: { needed: true, label: 'Run Air Purifier', sub: 'Keep indoor air filtration active' },
            exercise: { allowed: false, label: 'Avoid Outdoors', sub: 'Exercise indoors to protect lungs' }
          }
        };
      }
      if (val <= 400) {
        return {
          bucket: 'Very Poor',
          color: '#DC2626',
          bgLight: 'bg-red-50 border-red-200 text-red-950 dark:bg-red-950/40 dark:border-red-800 dark:text-red-100',
          badgeBg: 'bg-red-600 text-white',
          statusDesc: 'Respiratory illness on prolonged exposure. Severe effect on sensitive groups.',
          characterMood: 'respirator',
          advice: {
            mask: { needed: true, label: 'N95 / HEPA Mask', sub: 'Do not step out without high filtration mask' },
            windows: { open: false, label: 'Seal Doors & Windows', sub: 'Heavy smog infiltration hazard' },
            purifier: { needed: true, label: 'Run Purifier High', sub: 'Continuous HEPA filtration required' },
            exercise: { allowed: false, label: 'No Outdoor Sports', sub: 'Stay strictly indoors' }
          }
        };
      }
      return {
        bucket: 'Severe',
        color: '#7F1D1D',
        bgLight: 'bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-100',
        badgeBg: 'bg-rose-900 text-white',
        statusDesc: 'Emergency health warning: Entire population is at risk of serious respiratory impact.',
        characterMood: 'hazmat',
        advice: {
          mask: { needed: true, label: 'High Filtration Mask', sub: 'Extreme hazard. Limit any outdoor exposure' },
          windows: { open: false, label: 'Strict Indoor Quarantine', sub: 'Hazardous atmospheric condition' },
          purifier: { needed: true, label: 'Purifier Turbo Mode', sub: 'High risk of indoor particulate spike' },
          exercise: { allowed: false, label: 'Stay Indoors', sub: 'Strictly avoid all physical outdoor effort' }
        }
      };
    }
  };

  const tier = getTier(currentDisplayAqi, activeStandard);

  const renderMascot = () => {
    switch (tier.characterMood) {
      case 'happy':
        return (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-md" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="44" fill="#059669" />
            <circle cx="50" cy="50" r="41" fill="#10B981" />
            <path d="M33 42 C33 36 41 36 41 42" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <path d="M59 42 C59 36 67 36 67 42" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <path d="M34 54 C42 68 58 68 66 54" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="28" cy="50" r="5" fill="#34D399" opacity="0.6" />
            <circle cx="72" cy="50" r="5" fill="#34D399" opacity="0.6" />
            <path d="M50 8 C48 0 38 6 42 16 C46 12 52 14 50 8 Z" fill="#34D399" />
          </svg>
        );
      case 'calm':
        return (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-md" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="44" fill="#65A30D" />
            <circle cx="50" cy="50" r="41" fill="#84CC16" />
            <circle cx="36" cy="42" r="4" fill="#FFFFFF" />
            <circle cx="64" cy="42" r="4" fill="#FFFFFF" />
            <path d="M38 56 C46 63 54 63 62 56" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M48 2 C44 -2 36 2 40 10 C44 7 50 8 48 2 Z" fill="#BEF264" />
          </svg>
        );
      case 'cautious':
        return (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-md" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="44" fill="#D97706" />
            <circle cx="50" cy="50" r="41" fill="#F59E0B" />
            <circle cx="35" cy="40" r="4.5" fill="#FFFFFF" />
            <circle cx="65" cy="40" r="4.5" fill="#FFFFFF" />
            <path d="M30 33 L40 36" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M70 33 L60 36" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M28 50 C28 46 72 46 72 50 L68 70 C62 76 38 76 32 70 Z" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
            <path d="M28 50 L16 54" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
            <path d="M72 50 L84 54" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'distressed':
        return (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-md" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="44" fill="#C2410C" />
            <circle cx="50" cy="50" r="41" fill="#EA580C" />
            <path d="M30 38 L42 43" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M70 38 L58 43" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="36" cy="45" r="4" fill="#FFFFFF" />
            <circle cx="64" cy="45" r="4" fill="#FFFFFF" />
            <polygon points="50,48 74,56 68,76 50,82 32,76 26,56" fill="#FFFFFF" stroke="#9A3412" strokeWidth="2.5" />
            <ellipse cx="50" cy="66" rx="6" ry="6" fill="#E4E4E7" stroke="#71717A" strokeWidth="1.5" />
            <path d="M26 58 L12 54" stroke="#9A3412" strokeWidth="2" />
            <path d="M74 58 L88 54" stroke="#9A3412" strokeWidth="2" />
          </svg>
        );
      case 'respirator':
        return (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-md" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="44" fill="#991B1B" />
            <circle cx="50" cy="50" r="41" fill="#DC2626" />
            <path d="M28 35 L44 42" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <path d="M72 35 L56 42" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <circle cx="36" cy="45" r="4" fill="#FFFFFF" />
            <circle cx="64" cy="45" r="4" fill="#FFFFFF" />
            <polygon points="50,48 76,56 70,78 50,84 30,78 24,56" fill="#18181B" stroke="#71717A" strokeWidth="2" />
            <circle cx="34" cy="68" r="8" fill="#F43F5E" stroke="#881337" strokeWidth="2" />
            <circle cx="66" cy="68" r="8" fill="#F43F5E" stroke="#881337" strokeWidth="2" />
          </svg>
        );
      default:
        return (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-md" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="44" fill="#4C0519" />
            <circle cx="50" cy="50" r="41" fill="#881337" />
            <rect x="22" y="34" width="24" height="16" rx="6" fill="#FACC15" stroke="#18181B" strokeWidth="2.5" />
            <rect x="54" y="34" width="24" height="16" rx="6" fill="#FACC15" stroke="#18181B" strokeWidth="2.5" />
            <path d="M46 42 L54 42" stroke="#18181B" strokeWidth="3" />
            <polygon points="50,54 75,62 68,84 50,90 32,84 25,62" fill="#09090B" stroke="#27272A" strokeWidth="2" />
            <circle cx="50" cy="74" r="10" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="50" cy="74" r="4" fill="#FFFFFF" />
          </svg>
        );
    }
  };

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 transition-all duration-300 shadow-sm ${tier.bgLight}`}>
      {/* Top Bar: City, Status & Standard Toggle Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 border-b pb-4 border-black/10 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {cityName}
            </h2>
            {isLive && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500 text-white animate-pulse">
                ● Live API
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-charcoal-muted dark:text-stone-400 mt-0.5">
            {stateOrSub} {observationTime ? `• Updated: ${observationTime}` : ''}
          </p>
        </div>

        {/* Standard Selector Toggle */}
        <div className="flex items-center gap-2">
          {usAqi !== undefined && (
            <div className="inline-flex rounded-xl bg-white/80 dark:bg-stone-900/80 p-0.5 border border-black/10 dark:border-white/10 text-xs font-bold shadow-xs">
              <button
                type="button"
                onClick={() => setActiveStandard('US-EPA')}
                className={`px-2.5 py-1 rounded-lg transition-all ${activeStandard === 'US-EPA'
                    ? 'bg-forest-700 text-white shadow-xs'
                    : 'text-charcoal-muted dark:text-stone-400 hover:text-charcoal dark:hover:text-stone-200'
                  }`}
                title="Google Search & aqi.in matching standard"
              >
                Google / US: {usAqi}
              </button>
              <button
                type="button"
                onClick={() => setActiveStandard('CPCB')}
                className={`px-2.5 py-1 rounded-lg transition-all ${activeStandard === 'CPCB'
                    ? 'bg-forest-700 text-white shadow-xs'
                    : 'text-charcoal-muted dark:text-stone-400 hover:text-charcoal dark:hover:text-stone-200'
                  }`}
                title="Official Indian Central Pollution Control Board standard"
              >
                CPCB (India): {Math.round(aqi)}
              </button>
            </div>
          )}

          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${tier.badgeBg}`}>
            {tier.bucket}
          </span>
        </div>
      </div>

      {/* Main Center Grid: Prominent AQI Number + Visual Mascot */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left: Huge Numeric Score & Category */}
        <div className="md:col-span-4 flex flex-col items-center sm:items-start text-center sm:text-left">
          <div className="flex items-baseline gap-2">
            <span
              className="text-6xl sm:text-7xl font-black tracking-tight"
              style={{ color: tier.color }}
            >
              {Math.round(currentDisplayAqi)}
            </span>
            <span className="text-sm font-semibold text-charcoal-muted dark:text-stone-400">
              AQI
            </span>
          </div>

          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold bg-white/70 dark:bg-stone-900/70 backdrop-blur shadow-xs border border-black/5 dark:border-white/10">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: tier.color }} />
            <span>Air Quality is {tier.bucket}</span>
          </div>

          {/* Standard Indicator Note */}
          {usAqi !== undefined && (
            <p className="mt-1 text-[11px] text-charcoal-muted dark:text-stone-400 font-semibold">
              {activeStandard === 'US-EPA'
                ? `✓ Matches Google Search & aqi.in • Indian CPCB: ${Math.round(aqi)}`
                : `Official Indian CPCB Standard • Google Search AQI: ${usAqi}`}
            </p>
          )}

          <p className="mt-2 text-xs sm:text-sm text-charcoal dark:text-stone-300 leading-relaxed max-w-sm">
            {tier.statusDesc}
          </p>

          {primaryPollutant && (
            <div className="mt-3 text-xs font-semibold text-charcoal-muted dark:text-stone-400">
              Primary Pollutant: <span className="text-charcoal dark:text-stone-200 font-bold">{primaryPollutant}</span>
            </div>
          )}
        </div>

        {/* Center: Expressive Visual Mascot Badge */}
        <div className="md:col-span-3 flex flex-col items-center justify-center p-3">
          <div className="relative p-2 rounded-2xl bg-white/60 dark:bg-stone-900/60 backdrop-blur border border-black/5 dark:border-white/10">
            {renderMascot()}
          </div>
          <span className="mt-2 text-[11px] font-semibold text-charcoal-muted dark:text-stone-400 uppercase tracking-wider">
            {tier.bucket} Air Condition
          </span>
        </div>

        {/* Right: Actionable Health Precautions (Like aqi.in) */}
        <div className="md:col-span-5">
          <div className="bg-white/80 dark:bg-stone-900/80 rounded-xl p-3.5 sm:p-4 border border-black/5 dark:border-white/10 backdrop-blur">
            <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-muted dark:text-stone-400 mb-2.5 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              Health Advisories & Precautions
            </h4>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {/* Mask Advisory */}
              <div className={`p-2 rounded-lg border ${tier.advice.mask.needed ? 'bg-amber-50/80 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200' : 'bg-emerald-50/60 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200'}`}>
                <div className="flex items-center gap-1.5 font-bold mb-0.5">
                  <Wind className="w-3.5 h-3.5" />
                  <span>{tier.advice.mask.label}</span>
                </div>
                <p className="text-[10px] leading-tight opacity-80">{tier.advice.mask.sub}</p>
              </div>

              {/* Windows Advisory */}
              <div className={`p-2 rounded-lg border ${tier.advice.windows.open ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200' : 'bg-rose-50/80 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-200'}`}>
                <div className="flex items-center gap-1.5 font-bold mb-0.5">
                  <Home className="w-3.5 h-3.5" />
                  <span>{tier.advice.windows.label}</span>
                </div>
                <p className="text-[10px] leading-tight opacity-80">{tier.advice.windows.sub}</p>
              </div>

              {/* Air Purifier Advisory */}
              <div className={`p-2 rounded-lg border ${tier.advice.purifier.needed ? 'bg-amber-50/80 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200' : 'bg-stone-50 border-stone-200 text-stone-800 dark:bg-stone-800/40 dark:border-stone-700 dark:text-stone-300'}`}>
                <div className="flex items-center gap-1.5 font-bold mb-0.5">
                  <Fan className="w-3.5 h-3.5" />
                  <span>{tier.advice.purifier.label}</span>
                </div>
                <p className="text-[10px] leading-tight opacity-80">{tier.advice.purifier.sub}</p>
              </div>

              {/* Outdoor Exercise Advisory */}
              <div className={`p-2 rounded-lg border ${tier.advice.exercise.allowed ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200' : 'bg-rose-50/80 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-200'}`}>
                <div className="flex items-center gap-1.5 font-bold mb-0.5">
                  <Activity className="w-3.5 h-3.5" />
                  <span>{tier.advice.exercise.label}</span>
                </div>
                <p className="text-[10px] leading-tight opacity-80">{tier.advice.exercise.sub}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
