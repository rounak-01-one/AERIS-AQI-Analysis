import React, { useState } from 'react';
import { WeatherInfo, RankInfo } from '../types';
import {
  Compass,
  Heart,
  Share2,
  CloudRain,
  Sun,
  CloudSun,
  Wind as WindIcon,
  Droplets,
  ArrowUpRight,
  MapPin,
  ExternalLink
} from 'lucide-react';

interface AQIHeroCardProps {
  cityName: string;
  stateName?: string;
  countryName?: string;
  usAqi: number;
  cpcbAqi: number;
  pm25: number;
  pm10: number;
  observationTime?: string;
  weather?: WeatherInfo;
  rank?: RankInfo;
  isLive?: boolean;
}

export function AQIHeroCard({
  cityName,
  stateName = 'India',
  countryName = 'India',
  usAqi,
  cpcbAqi,
  pm25,
  pm10,
  observationTime = '2026-11-27 20:31',
  weather = {
    temperature: 28,
    humidity: 54,
    wind_speed: 10.8,
    uv_index: 8.1,
    condition: 'Patchy rain nearby',
    icon: 'rain'
  },
  rank = {
    position: 541,
    badge: 'Rank 541st',
    description: `Currently, ${cityName} ranks 541st among the cities with the highest AQI levels in the world.`
  },
  isLive = true
}: AQIHeroCardProps) {
  const [standard, setStandard] = useState<'US' | 'CPCB'>('US');
  const displayAqi = standard === 'US' ? usAqi : Math.round(cpcbAqi);

  // Category determination according to US-EPA AQI standard (matching aqi.in)
  const getAQIStatus = (val: number) => {
    if (val <= 50) {
      return {
        label: 'Good',
        color: '#22c55e', // Green
        textColor: 'text-emerald-400',
        pillBg: 'bg-emerald-950/80 border-emerald-500/40 text-emerald-400',
        gradient: 'from-[#0A1A10] via-[#102C1E] to-[#1C4D35]',
        glowColor: '#10B981',
        mood: 'happy'
      };
    }
    if (val <= 100) {
      return {
        label: 'Moderate',
        color: '#eab308', // Yellow
        textColor: 'text-amber-300',
        pillBg: 'bg-[#2A240A] border-amber-500/40 text-amber-300',
        gradient: 'from-[#1A1608] via-[#2E2207] to-[#543E08]',
        glowColor: '#F59E0B',
        mood: 'moderate' // Indian boy in yellow kurta, concerned (Image 1)
      };
    }
    if (val <= 150) {
      return {
        label: 'Poor',
        color: '#f97316', // Orange
        textColor: 'text-orange-400',
        pillBg: 'bg-orange-950/80 border-orange-500/40 text-orange-400',
        gradient: 'from-[#24130A] via-[#3D1D0B] to-[#6E2E0D]',
        glowColor: '#F97316',
        mood: 'masked'
      };
    }
    if (val <= 200) {
      return {
        label: 'Unhealthy',
        color: '#ef4444', // Red
        textColor: 'text-rose-400',
        pillBg: 'bg-[#330F19] border-rose-500/40 text-rose-400',
        gradient: 'from-[#220B14] via-[#4A1224] to-[#731A33]',
        glowColor: '#EF4444',
        mood: 'unhealthy' // Indian boy in pink kurta with face mask (Image 5)
      };
    }
    if (val <= 300) {
      return {
        label: 'Severe',
        color: '#a855f7', // Purple
        textColor: 'text-purple-400',
        pillBg: 'bg-purple-950/80 border-purple-500/40 text-purple-400',
        gradient: 'from-[#1B0C29] via-[#351052] to-[#59158A]',
        glowColor: '#A855F7',
        mood: 'severe'
      };
    }
    return {
      label: 'Hazardous',
      color: '#7f1d1d', // Maroon
      textColor: 'text-rose-300',
      pillBg: 'bg-[#30050E] border-rose-800 text-rose-300',
      gradient: 'from-[#1F040A] via-[#420A17] to-[#6E0F24]',
      glowColor: '#E11D48',
      mood: 'hazardous'
    };
  };

  const status = getAQIStatus(displayAqi);

  // Position percentage on horizontal spectrum bar (0 to 350 scale)
  const pointerPercent = Math.min(Math.max((displayAqi / 350) * 100, 2), 98);

  // Render weather icon
  const renderWeatherIcon = (iconType: string) => {
    switch (iconType) {
      case 'rain':
        return <CloudRain className="w-8 h-8 text-sky-300 drop-shadow" />;
      case 'sunny':
        return <Sun className="w-8 h-8 text-amber-300 drop-shadow" />;
      default:
        return <CloudSun className="w-8 h-8 text-amber-200 drop-shadow" />;
    }
  };

  // Indian Kurta Boy Character Mascot (matching Image 1 & Image 5)
  const renderKurtaBoyMascot = () => {
    if (status.mood === 'happy') {
      return (
        <svg className="w-36 h-52 sm:w-44 sm:h-60 drop-shadow-2xl" viewBox="0 0 160 220" fill="none">
          {/* Indian Boy - Happy & Clean Air */}
          {/* Head & Hair */}
          <ellipse cx="80" cy="52" rx="26" ry="28" fill="#F8C798" />
          <path d="M54 44 C54 22, 106 22, 106 44 C104 30, 95 24, 80 24 C65 24, 56 30, 54 44 Z" fill="#2E1B10" />
          <path d="M52 46 C50 62, 58 72, 60 76 C56 64, 54 50, 54 46 Z" fill="#2E1B10" />
          <path d="M108 46 C110 62, 102 72, 100 76 C104 64, 106 50, 106 46 Z" fill="#2E1B10" />
          {/* Eyes */}
          <ellipse cx="70" cy="54" rx="4.5" ry="5.5" fill="#1C1917" />
          <ellipse cx="90" cy="54" rx="4.5" ry="5.5" fill="#1C1917" />
          <circle cx="71.5" cy="52.5" r="1.5" fill="#FFFFFF" />
          <circle cx="91.5" cy="52.5" r="1.5" fill="#FFFFFF" />
          {/* Smile */}
          <path d="M72 66 C76 72, 84 72, 88 66" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
          {/* Ears */}
          <circle cx="53" cy="54" r="5" fill="#F8C798" />
          <circle cx="107" cy="54" r="5" fill="#F8C798" />
          {/* Neck */}
          <rect x="73" y="78" width="14" height="12" fill="#E8B584" rx="2" />
          {/* Green Kurta */}
          <path d="M60 90 L100 90 L108 170 L52 170 Z" fill="#15803D" />
          <path d="M76 90 L80 120 L84 90 Z" fill="#BBF7D0" />
          {/* Arms */}
          <path d="M60 92 L46 142 L54 145 L66 104 Z" fill="#16A34A" />
          <path d="M100 92 L114 142 L106 145 L94 104 Z" fill="#16A34A" />
          {/* Hands */}
          <circle cx="50" cy="146" r="5" fill="#F8C798" />
          <circle cx="110" cy="146" r="5" fill="#F8C798" />
          {/* White Pajama Pants */}
          <rect x="62" y="170" width="15" height="34" fill="#F4F4F5" rx="3" />
          <rect x="83" y="170" width="15" height="34" fill="#F4F4F5" rx="3" />
          {/* Sandals */}
          <rect x="58" y="202" width="20" height="7" fill="#1C1917" rx="3" />
          <rect x="82" y="202" width="20" height="7" fill="#1C1917" rx="3" />
        </svg>
      );
    }

    if (status.mood === 'moderate') {
      // Indian Boy in Yellow Kurta, concerned eyes (Exact match to Image 1!)
      return (
        <svg className="w-36 h-52 sm:w-44 sm:h-60 drop-shadow-2xl" viewBox="0 0 160 220" fill="none">
          {/* Head & Hair */}
          <ellipse cx="80" cy="52" rx="26" ry="28" fill="#F5C088" />
          <path d="M54 44 C54 20, 106 20, 106 44 C104 28, 95 22, 80 22 C65 22, 56 28, 54 44 Z" fill="#3B2314" />
          <path d="M52 46 C50 62, 58 72, 60 76 C56 64, 54 50, 54 46 Z" fill="#3B2314" />
          <path d="M108 46 C110 62, 102 72, 100 76 C104 64, 106 50, 106 46 Z" fill="#3B2314" />
          {/* Concerned Eyebrows */}
          <path d="M64 47 C68 45, 74 48, 75 50" stroke="#26150B" strokeWidth="2" strokeLinecap="round" />
          <path d="M96 47 C92 45, 86 48, 85 50" stroke="#26150B" strokeWidth="2" strokeLinecap="round" />
          {/* Big Expressive Concerned Eyes */}
          <ellipse cx="69" cy="55" rx="5" ry="6.5" fill="#FFFFFF" />
          <ellipse cx="91" cy="55" rx="5" ry="6.5" fill="#FFFFFF" />
          <ellipse cx="69" cy="55" rx="3.5" ry="5" fill="#2E1B10" />
          <ellipse cx="91" cy="55" rx="3.5" ry="5" fill="#2E1B10" />
          <circle cx="70" cy="53" r="1.5" fill="#FFFFFF" />
          <circle cx="92" cy="53" r="1.5" fill="#FFFFFF" />
          {/* Slight Sad/Uneasy Mouth */}
          <path d="M74 69 C78 66, 82 66, 86 69" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
          {/* Ears */}
          <circle cx="53" cy="54" r="5" fill="#F5C088" />
          <circle cx="107" cy="54" r="5" fill="#F5C088" />
          {/* Neck */}
          <rect x="73" y="78" width="14" height="12" fill="#E2AC74" rx="2" />
          {/* Yellow Traditional Kurta (Image 1) */}
          <path d="M60 90 L100 90 L108 170 L52 170 Z" fill="#EAB308" />
          <path d="M77 90 L80 125 L83 90 Z" fill="#FEF08A" />
          {/* Arms in yellow kurta */}
          <path d="M60 92 L46 142 L54 145 L66 104 Z" fill="#CA8A04" />
          <path d="M100 92 L114 142 L106 145 L94 104 Z" fill="#CA8A04" />
          {/* Hands */}
          <circle cx="50" cy="146" r="5" fill="#F5C088" />
          <circle cx="110" cy="146" r="5" fill="#F5C088" />
          {/* White Pajama Pants */}
          <rect x="62" y="170" width="15" height="34" fill="#F4F4F5" rx="3" />
          <rect x="83" y="170" width="15" height="34" fill="#F4F4F5" rx="3" />
          {/* Dark Sandals */}
          <rect x="58" y="202" width="20" height="7" fill="#1C1917" rx="3" />
          <rect x="82" y="202" width="20" height="7" fill="#1C1917" rx="3" />
        </svg>
      );
    }

    // Default Unhealthy / Poor / Severe Mascot: Indian Boy in Pink Kurta with Surgical Mask (Exact match to Image 5!)
    return (
      <svg className="w-36 h-52 sm:w-44 sm:h-60 drop-shadow-2xl" viewBox="0 0 160 220" fill="none">
        {/* Head & Hair */}
        <ellipse cx="80" cy="52" rx="26" ry="28" fill="#F5C088" />
        <path d="M54 44 C54 20, 106 20, 106 44 C104 28, 95 22, 80 22 C65 22, 56 28, 54 44 Z" fill="#3B2314" />
        <path d="M52 46 C50 62, 58 72, 60 76 C56 64, 54 50, 54 46 Z" fill="#3B2314" />
        <path d="M108 46 C110 62, 102 72, 100 76 C104 64, 106 50, 106 46 Z" fill="#3B2314" />
        {/* Angled Sad Eyebrows */}
        <path d="M63 48 L73 45" stroke="#26150B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M97 48 L87 45" stroke="#26150B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Unhappy Distressed Eyes */}
        <path d="M64 53 C67 50, 73 50, 76 53" stroke="#26150B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M84 53 C87 50, 93 50, 96 53" stroke="#26150B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Surgical White Face Mask (Image 5) */}
        <rect x="60" y="58" width="40" height="20" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
        <path d="M60 62 L52 56" stroke="#94A3B8" strokeWidth="1.5" />
        <path d="M60 74 L52 64" stroke="#94A3B8" strokeWidth="1.5" />
        <path d="M100 62 L108 56" stroke="#94A3B8" strokeWidth="1.5" />
        <path d="M100 74 L108 64" stroke="#94A3B8" strokeWidth="1.5" />
        {/* Mask Folds */}
        <line x1="64" y1="64" x2="96" y2="64" stroke="#E2E8F0" strokeWidth="1" />
        <line x1="64" y1="68" x2="96" y2="68" stroke="#E2E8F0" strokeWidth="1" />
        {/* Ears */}
        <circle cx="53" cy="54" r="5" fill="#F5C088" />
        <circle cx="107" cy="54" r="5" fill="#F5C088" />
        {/* Neck */}
        <rect x="73" y="78" width="14" height="12" fill="#E2AC74" rx="2" />
        {/* Pink/Magenta Kurta (Image 5) */}
        <path d="M60 90 L100 90 L108 170 L52 170 Z" fill="#D946EF" />
        <path d="M77 90 L80 125 L83 90 Z" fill="#F5D0FE" />
        {/* Arms in pink kurta */}
        <path d="M60 92 L46 142 L54 145 L66 104 Z" fill="#C026D3" />
        <path d="M100 92 L114 142 L106 145 L94 104 Z" fill="#C026D3" />
        {/* Hands */}
        <circle cx="50" cy="146" r="5" fill="#F5C088" />
        <circle cx="110" cy="146" r="5" fill="#F5C088" />
        {/* White Pajama Pants */}
        <rect x="62" y="170" width="15" height="34" fill="#F4F4F5" rx="3" />
        <rect x="83" y="170" width="15" height="34" fill="#F4F4F5" rx="3" />
        {/* Dark Sandals */}
        <rect x="58" y="202" width="20" height="7" fill="#1C1917" rx="3" />
        <rect x="82" y="202" width="20" height="7" fill="#1C1917" rx="3" />
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      {/* Title Header Bar (Matching Image 1 & 5) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {isLive && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-rose-600 text-white shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                ● LIVE
              </span>
            )}
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              {cityName} Air Quality Index (AQI) | Air Pollution
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-stone-300">
            Real-time PM2.5, PM10 air pollution level in {cityName}
          </p>
          <p className="text-[11px] text-stone-400 mt-0.5">
            Last Updated: {observationTime} (Local Time)
          </p>
        </div>

        {/* Right Action Icons & Standard Switcher */}
        <div className="flex items-center gap-2">
          {/* 1-Click AQI Standard Selector (AQI-US vs CPCB) */}
          <div className="inline-flex rounded-xl bg-stone-900 border border-stone-800 p-0.5 text-xs font-bold text-stone-300">
            <button
              type="button"
              onClick={() => setStandard('US')}
              className={`px-3 py-1.5 rounded-lg transition-all ${standard === 'US'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'hover:text-white'
                }`}
            >
              🇺🇸 AQI-US ({usAqi})
            </button>
            <button
              type="button"
              onClick={() => setStandard('CPCB')}
              className={`px-3 py-1.5 rounded-lg transition-all ${standard === 'CPCB'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'hover:text-white'
                }`}
            >
              🇮🇳 CPCB ({Math.round(cpcbAqi)})
            </button>
          </div>

          <button
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-bold border border-stone-800 transition-colors"
            title="Locate nearest station"
          >
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Locate me</span>
          </button>
          <button className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-white border border-stone-800">
            <Heart className="w-4 h-4" />
          </button>
          <button className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-white border border-stone-800">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Signature Hero Card + Mini AQI Map (Matching Image 1) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* THE SIGNATURE HERO CARD (9 Cols) */}
        <div
          className={`lg:col-span-9 rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${status.gradient} border border-white/10 shadow-2xl relative overflow-hidden flex flex-col justify-between`}
        >
          {/* Subtle Indian Monument Skyline Silhouette Background */}
          <div className="absolute inset-x-0 bottom-0 h-28 pointer-events-none opacity-15 overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 1000 120" preserveAspectRatio="none" fill="#FFFFFF">
              {/* Skyline silhouette: India Gate arch, temple domes, minarets, trees */}
              <path d="M0,120 L0,95 L40,95 L40,75 L45,70 L55,70 L60,75 L60,95 L110,95 L110,60 L120,50 L130,50 L140,60 L140,95 L180,95 L180,105 L220,105 L220,55 L240,35 L260,35 L280,55 L280,105 L310,105 L330,85 L350,85 L370,105 L420,105 L420,30 L435,20 L445,20 L460,30 L460,105 L490,105 L500,45 L520,25 L550,25 L570,45 L580,105 L620,105 L640,65 L660,65 L680,105 L720,105 L730,40 L745,25 L765,25 L780,40 L790,105 L830,105 L840,70 L860,70 L870,105 L910,105 L930,50 L950,50 L970,105 L1000,105 L1000,120 Z" />
            </svg>
          </div>

          {/* Top content row: Numbers + Mascot + Weather */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center mb-6">
            {/* Left: Giant AQI Score & PM Sub-metrics */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-300">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <span>Live AQI</span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-6xl sm:text-7xl lg:text-8xl font-black text-white tracking-tighter drop-shadow-md">
                  {displayAqi}
                </span>
                <span className="text-xs sm:text-sm font-bold text-stone-300 uppercase tracking-wider">
                  AQI ({standard})
                </span>
              </div>

              {/* Air Quality is [Category] pill */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-300">Air Quality is</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border backdrop-blur ${status.pillBg}`}
                >
                  {status.label}
                </span>
              </div>

              {/* Real-time PM2.5 and PM10 metrics */}
              <div className="flex items-center gap-6 pt-2 text-xs sm:text-sm font-extrabold text-stone-200">
                <span>
                  PM2.5 : <strong className="text-white font-black">{Math.round(pm25)} µg/m³</strong>
                </span>
                <span>
                  PM10 : <strong className="text-white font-black">{Math.round(pm10)} µg/m³</strong>
                </span>
              </div>
            </div>

            {/* Center: The Indian Boy Kurta Mascot */}
            <div className="md:col-span-3 flex justify-center items-center py-2">
              {renderKurtaBoyMascot()}
            </div>

            {/* Right: The Frosted Weather Card */}
            <div className="md:col-span-4">
              <div className="bg-white/10 dark:bg-black/30 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/15 shadow-xl relative hover:bg-white/15 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {renderWeatherIcon(weather.icon)}
                    <span className="text-2xl sm:text-3xl font-black text-white">
                      {weather.temperature} °C
                    </span>
                  </div>
                  <span className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-stone-200 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                <p className="text-xs font-bold text-stone-200 mb-3 capitalize">
                  {weather.condition}
                </p>

                <div className="space-y-1.5 text-xs text-stone-300 border-t border-white/10 pt-2.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5 text-sky-300" /> Humidity
                    </span>
                    <strong className="text-white font-bold">{weather.humidity} %</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <WindIcon className="w-3.5 h-3.5 text-emerald-300" /> Wind Speed
                    </span>
                    <strong className="text-white font-bold">{weather.wind_speed} km/h</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-amber-300" /> UV Index
                    </span>
                    <strong className="text-white font-bold">{weather.uv_index}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom: Horizontal Colored AQI Spectrum Bar with Pointer (Image 1 & 5) */}
          <div className="relative z-10 pt-4 border-t border-white/10">
            {/* Tiers text row */}
            <div className="flex justify-between text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-stone-300 mb-1.5 px-1">
              <span>Good</span>
              <span>Moderate</span>
              <span>Poor</span>
              <span>Unhealthy</span>
              <span>Severe</span>
              <span>Hazardous</span>
            </div>

            {/* Continuous color spectrum gradient bar */}
            <div className="relative w-full h-3.5 rounded-full overflow-hidden shadow-inner bg-black/40">
              <div
                className="w-full h-full rounded-full"
                style={{
                  background:
                    'linear-gradient(to right, #22c55e 0%, #eab308 20%, #f97316 40%, #ef4444 60%, #a855f7 80%, #7f1d1d 100%)'
                }}
              />
            </div>

            {/* Scale numbers row */}
            <div className="flex justify-between text-[9px] sm:text-[10px] font-extrabold text-stone-300 mt-1 px-0.5">
              <span>0</span>
              <span>50</span>
              <span>100</span>
              <span>150</span>
              <span>200</span>
              <span>300</span>
              <span>301+</span>
            </div>

            {/* Pointer / Needle Indicator at current AQI */}
            <div
              className="absolute -bottom-1 transform -translate-x-1/2 flex flex-col items-center pointer-events-none transition-all duration-700"
              style={{ left: `${pointerPercent}%` }}
            >
              <div className="w-3.5 h-3.5 rounded-full bg-white border-2 border-stone-900 shadow-lg ring-2 ring-white/60" />
            </div>
          </div>
        </div>

        {/* BESIDE: Mini AQI Map Card (Image 1) */}
        <div className="lg:col-span-3 rounded-3xl p-5 bg-white/95 dark:bg-gradient-to-br dark:from-stone-900 dark:via-stone-900/90 dark:to-stone-950 border border-stone-200 dark:border-stone-800 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                  AQI Map
                </span>
              </div>
              <ExternalLink className="w-4 h-4 text-stone-400" />
            </div>

            {/* Stylized Radar Station Pins Visualization */}
            <div className="relative h-44 rounded-2xl bg-[#2D1520] border border-rose-900/40 p-3 overflow-hidden flex items-center justify-center">
              {/* Radar rings */}
              <div className="absolute w-36 h-36 rounded-full border border-rose-500/20" />
              <div className="absolute w-24 h-24 rounded-full border border-rose-500/30" />
              <div className="absolute w-12 h-12 rounded-full border border-rose-500/40" />

              {/* Station AQI Pills */}
              <span className="absolute top-4 left-6 px-1.5 py-0.5 rounded-full bg-rose-600/90 text-[10px] font-black text-white shadow">
                270
              </span>
              <span className="absolute top-6 right-8 px-1.5 py-0.5 rounded-full bg-rose-600/90 text-[10px] font-black text-white shadow">
                247
              </span>
              <span className="absolute bottom-10 left-8 px-1.5 py-0.5 rounded-full bg-rose-600/90 text-[10px] font-black text-white shadow">
                285
              </span>
              <span className="absolute bottom-5 right-6 px-1.5 py-0.5 rounded-full bg-amber-500 text-[10px] font-black text-stone-950 shadow">
                {displayAqi}
              </span>

              {/* City Pin in center */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-white text-stone-900 flex items-center justify-center font-bold shadow-lg">
                  <MapPin className="w-4 h-4 text-rose-600" />
                </div>
                <span className="text-[11px] font-extrabold text-white mt-1 bg-black/60 px-2 py-0.5 rounded-md">
                  📍 {cityName}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 text-center">
            <span className="text-xs font-bold text-charcoal dark:text-stone-300">
              Interactive Regional AQI Map
            </span>
            <p className="text-[10px] text-charcoal-muted dark:text-stone-400 mt-0.5">
              Live continuous telemetry from ground stations
            </p>
          </div>
        </div>
      </div>

      {/* BELOW: Global City Ranking Banner (Image 1) */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl p-4 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-wrap items-center gap-3">
        <span className="px-3 py-1 rounded-xl bg-rose-600 text-white font-black text-xs uppercase tracking-wider shadow-xs">
          {rank.badge}
        </span>
        <p className="text-xs sm:text-sm font-semibold text-charcoal dark:text-stone-200">
          {rank.description}
        </p>
      </div>
    </div>
  );
}
