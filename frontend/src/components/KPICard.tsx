import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  delta?: string;
  deltaType?: 'positive' | 'negative' | 'neutral';
  icon?: LucideIcon;
  badge?: React.ReactNode;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  delta,
  deltaType = 'neutral',
  icon: Icon,
  badge
}) => {
  const deltaColor = {
    positive: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    negative: 'text-rose-700 bg-rose-50 border-rose-200',
    neutral: 'text-stone-600 bg-stone-50 border-stone-200'
  }[deltaType];

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card hover:shadow-card-hover transition-all">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-charcoal-muted tracking-wider uppercase">{title}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-surface-muted flex items-center justify-center text-charcoal-muted">
            <Icon className="w-4 h-4 text-forest-700" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-3 my-1">
        <span className="text-2xl font-bold tracking-tight text-charcoal">{value}</span>
        {badge}
      </div>

      <div className="flex items-center justify-between text-xs text-charcoal-muted mt-2">
        {subtitle && <span>{subtitle}</span>}
        {delta && (
          <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ml-auto ${deltaColor}`}>
            {delta}
          </span>
        )}
      </div>
    </div>
  );
};
