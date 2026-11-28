import React from 'react';
import { Search, Globe, Calendar, Menu } from 'lucide-react';

interface NavbarProps {
  title: string;
  subtitle: string;
  cities: string[];
  selectedCity: string;
  onCityChange: (city: string) => void;
  dateRangeStr?: string;
  onOpenLiveSearch: () => void;
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  title,
  subtitle,
  cities,
  selectedCity,
  onCityChange,
  dateRangeStr,
  onOpenLiveSearch,
  onToggleMobileMenu
}) => {
  return (
    <header className="sticky top-0 z-20 h-16 bg-surface-card/90 backdrop-blur-md border-b border-surface-border px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="p-2 md:hidden text-charcoal hover:bg-surface-muted rounded-md"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div>
          <h1 className="text-base font-bold text-charcoal leading-tight">{title}</h1>
          <p className="text-xs text-charcoal-muted leading-none hidden sm:block mt-0.5">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* City Filter Selector */}
        {cities.length > 0 && (
          <div className="relative">
            <select
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              className="text-xs font-semibold bg-surface-muted border border-surface-border rounded-lg pl-3 pr-8 py-2 text-charcoal focus:outline-none focus:ring-1 focus:ring-forest-700 cursor-pointer appearance-none"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-charcoal-muted">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        )}

        {/* Date Range Badge */}
        {dateRangeStr && (
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-surface-border bg-surface-muted text-xs text-charcoal-muted">
            <Calendar className="w-3.5 h-3.5 text-forest-700" />
            <span>{dateRangeStr}</span>
          </div>
        )}

        {/* Live Search Quick Button */}
        <button
          onClick={onOpenLiveSearch}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-forest-900 hover:bg-forest-800 text-white shadow-sm transition-all"
        >
          <Globe className="w-3.5 h-3.5 text-forest-300" />
          <span className="hidden sm:inline">Check Any City (Live)</span>
          <span className="sm:hidden">Live</span>
        </button>
      </div>
    </header>
  );
};
