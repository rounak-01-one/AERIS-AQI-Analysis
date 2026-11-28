import React from 'react';
import {
  LayoutDashboard,
  MapPin,
  GitCompare,
  TrendingUp,
  Cpu,
  Database,
  Info,
  ChevronLeft,
  ChevronRight,
  Wind
} from 'lucide-react';

export type PageId = 'overview' | 'city' | 'compare' | 'trends' | 'predict' | 'data' | 'about';

interface SidebarProps {
  activePage: PageId;
  onPageChange: (page: PageId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  datasetSource?: string;
  isDemo?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onPageChange,
  collapsed,
  onToggleCollapse,
  datasetSource,
  isDemo
}) => {
  const navItems = [
    { id: 'overview' as PageId, label: 'Overview', icon: LayoutDashboard },
    { id: 'city' as PageId, label: 'City Explorer', icon: MapPin },
    { id: 'compare' as PageId, label: 'Area Comparison', icon: GitCompare },
    { id: 'trends' as PageId, label: 'Pollution Trends', icon: TrendingUp },
    { id: 'predict' as PageId, label: 'AQI Prediction', icon: Cpu },
    { id: 'data' as PageId, label: 'Data Explorer', icon: Database },
    { id: 'about' as PageId, label: 'About Project', icon: Info },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-30 flex flex-col bg-surface-card border-r border-surface-border transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-surface-border">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-lg bg-forest-900 text-white flex items-center justify-center font-bold text-lg shadow-sm flex-shrink-0">
            <Wind className="w-5 h-5 text-forest-300" />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="font-bold text-base tracking-tight text-charcoal">AERIS</span>
              <span className="text-[11px] text-charcoal-muted tracking-tight truncate">Air Quality Intelligence</span>
            </div>
          )}
        </div>
        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-md hover:bg-surface-muted text-charcoal-muted hover:text-charcoal transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-forest-50 text-forest-800 font-semibold border-l-4 border-forest-700 pl-2'
                  : 'text-charcoal-muted hover:text-charcoal hover:bg-surface-muted'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-forest-700' : 'text-charcoal-muted'}`} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom Status Box */}
      {!collapsed ? (
        <div className="p-4 border-t border-surface-border bg-surface-muted/50">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-forest-500 animate-pulse"></span>
            <span className="text-xs font-semibold text-charcoal">Analytics Engine Active</span>
          </div>
          <p className="text-[11px] text-charcoal-muted leading-tight truncate">
            {datasetSource || 'CPCB Standards Engine'}
          </p>
          {isDemo && (
            <span className="inline-block mt-2 px-2 py-0.5 text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 rounded">
              Demonstration Mode
            </span>
          )}
        </div>
      ) : (
        <div className="p-3 border-t border-surface-border flex justify-center">
          <span className="w-2 h-2 rounded-full bg-forest-500" title="Engine Active"></span>
        </div>
      )}
    </aside>
  );
};
