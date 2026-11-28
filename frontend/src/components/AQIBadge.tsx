import React from 'react';

interface AQIBadgeProps {
  category: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AQIBadge: React.FC<AQIBadgeProps> = ({ category, size = 'md' }) => {
  const getBadgeStyle = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'good':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'satisfactory':
        return 'bg-lime-50 text-lime-700 border-lime-200';
      case 'moderate':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'poor':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'very poor':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'severe':
        return 'bg-rose-950 text-rose-100 border-rose-900';
      default:
        return 'bg-stone-50 text-stone-600 border-stone-200';
    }
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5 font-semibold'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${sizeClasses[size]} ${getBadgeStyle(
        category
      )}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {category}
    </span>
  );
};
