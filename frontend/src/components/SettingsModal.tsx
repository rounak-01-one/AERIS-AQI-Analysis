import React, { useState } from 'react';
import { X, Settings as SettingsIcon, Sliders, ShieldCheck, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  aqiStandard: string;
  setAqiStandard: (std: string) => void;
  refreshInterval: number;
  setRefreshInterval: (interval: number) => void;
  sensitiveMode: boolean;
  setSensitiveMode: (val: boolean) => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  aqiStandard,
  setAqiStandard,
  refreshInterval,
  setRefreshInterval,
  sensitiveMode,
  setSensitiveMode
}: SettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-forest-50 dark:bg-forest-950/50 text-forest-700 dark:text-forest-400">
              <SettingsIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-charcoal dark:text-stone-100">
                Application Settings
              </h3>
              <p className="text-xs text-charcoal-muted dark:text-stone-400">
                Configure environmental standards & refresh behavior
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-charcoal-muted hover:text-charcoal dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options */}
        <div className="space-y-4 text-xs">
          {/* AQI Standard Selection */}
          <div>
            <label className="block font-bold uppercase tracking-wider text-charcoal-muted dark:text-stone-400 mb-1.5">
              AQI Standard Calculation Engine
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAqiStandard('CPCB')}
                className={`p-3 rounded-xl border text-left font-semibold transition-all ${
                  aqiStandard === 'CPCB'
                    ? 'border-forest-600 bg-forest-50/70 text-forest-900 dark:bg-forest-950/60 dark:border-forest-700 dark:text-forest-200 shadow-xs'
                    : 'border-stone-200 dark:border-stone-700 text-charcoal dark:text-stone-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm">CPCB India</span>
                  {aqiStandard === 'CPCB' && <Check className="w-4 h-4 text-forest-700 dark:text-forest-400" />}
                </div>
                <p className="text-[10px] text-charcoal-muted dark:text-stone-400 mt-1">
                  Official 6-tier NAAQS standard
                </p>
              </button>

              <button
                type="button"
                onClick={() => setAqiStandard('US-EPA')}
                className={`p-3 rounded-xl border text-left font-semibold transition-all ${
                  aqiStandard === 'US-EPA'
                    ? 'border-forest-600 bg-forest-50/70 text-forest-900 dark:bg-forest-950/60 dark:border-forest-700 dark:text-forest-200 shadow-xs'
                    : 'border-stone-200 dark:border-stone-700 text-charcoal dark:text-stone-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm">US-EPA</span>
                  {aqiStandard === 'US-EPA' && <Check className="w-4 h-4 text-forest-700 dark:text-forest-400" />}
                </div>
                <p className="text-[10px] text-charcoal-muted dark:text-stone-400 mt-1">
                  US Environmental Protection standard
                </p>
              </button>
            </div>
          </div>

          {/* Auto Refresh Interval */}
          <div>
            <label className="block font-bold uppercase tracking-wider text-charcoal-muted dark:text-stone-400 mb-1.5">
              Live API Auto-Refresh
            </label>
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold py-2 px-3 rounded-xl text-charcoal dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-forest-500"
            >
              <option value={0}>Disabled (Manual Refresh Only)</option>
              <option value={60}>Every 1 Minute</option>
              <option value={300}>Every 5 Minutes</option>
              <option value={900}>Every 15 Minutes</option>
            </select>
          </div>

          {/* Health Sensitivity Switch */}
          <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 flex items-center justify-between">
            <div className="pr-3">
              <span className="font-extrabold text-charcoal dark:text-stone-100 block">
                Sensitive Groups Mode
              </span>
              <p className="text-[11px] text-charcoal-muted dark:text-stone-400 mt-0.5">
                Stricter mask & exercise alerts for asthma, elderly & children
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSensitiveMode(!sensitiveMode)}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${
                sensitiveMode ? 'bg-forest-600' : 'bg-stone-300 dark:bg-stone-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                  sensitiveMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-bold text-xs shadow-xs transition-colors"
          >
            Apply & Save
          </button>
        </div>
      </div>
    </div>
  );
}
