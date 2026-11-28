import React from 'react';
import { BookOpen, ShieldCheck, Database, Cpu, CheckCircle2, AlertCircle } from 'lucide-react';

export const About: React.FC = () => {
  const cpcbBreakpoints = [
    {
      pollutant: 'PM2.5',
      unit: 'µg/m³',
      good: '0 – 30',
      sat: '30 – 60',
      mod: '60 – 90',
      poor: '90 – 120',
      veryPoor: '120 – 250',
      severe: '250 – 500'
    },
    {
      pollutant: 'PM10',
      unit: 'µg/m³',
      good: '0 – 50',
      sat: '50 – 100',
      mod: '100 – 250',
      poor: '250 – 350',
      veryPoor: '350 – 430',
      severe: '430 – 600'
    },
    {
      pollutant: 'NO2',
      unit: 'µg/m³',
      good: '0 – 40',
      sat: '40 – 80',
      mod: '80 – 180',
      poor: '180 – 280',
      veryPoor: '280 – 400',
      severe: '400 – 600'
    },
    {
      pollutant: 'SO2',
      unit: 'µg/m³',
      good: '0 – 40',
      sat: '40 – 80',
      mod: '80 – 380',
      poor: '380 – 800',
      veryPoor: '800 – 1600',
      severe: '1600 – 2400'
    },
    {
      pollutant: 'CO',
      unit: 'mg/m³',
      good: '0 – 1.0',
      sat: '1.0 – 2.0',
      mod: '2.0 – 10.0',
      poor: '10.0 – 17.0',
      veryPoor: '17.0 – 34.0',
      severe: '34.0 – 50.0'
    },
    {
      pollutant: 'O3',
      unit: 'µg/m³',
      good: '0 – 50',
      sat: '50 – 100',
      mod: '100 – 168',
      poor: '168 – 208',
      veryPoor: '208 – 748',
      severe: '748 – 1000'
    }
  ];

  const categoryAdvisories = [
    {
      name: 'Good (0–50)',
      color: '#059669',
      impact: 'Minimal health impact. Air quality is safe for all segments of the population.',
      advice: 'Ideal for all outdoor sports, exercise, and activities.'
    },
    {
      name: 'Satisfactory (51–100)',
      color: '#65A30D',
      impact: 'Minor breathing discomfort to sensitive individuals with respiratory allergies.',
      advice: 'Sensitive individuals should limit prolonged heavy outdoor exertion.'
    },
    {
      name: 'Moderate (101–200)',
      color: '#D97706',
      impact: 'Breathing discomfort to individuals with asthma, heart, or chronic lung conditions.',
      advice: 'Children, pregnant women, and elderly should take regular indoor breaks.'
    },
    {
      name: 'Poor (201–300)',
      color: '#EA580C',
      impact: 'Breathing discomfort to most people on prolonged outdoor exposure.',
      advice: 'Wear certified N95 masks outdoors; avoid prolonged morning jogs.'
    },
    {
      name: 'Very Poor (301–400)',
      color: '#DC2626',
      impact: 'Significant respiratory illness on prolonged exposure. Triggers asthma attacks.',
      advice: 'Keep windows closed; run HEPA air purifiers; strictly avoid outdoor cardio.'
    },
    {
      name: 'Severe (401–500+)',
      color: '#7F1D1D',
      impact: 'Health emergency. Affects healthy people and severely impacts individuals with existing illness.',
      advice: 'Avoid all physical outdoor exertion; remain strictly indoors.'
    }
  ];

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-charcoal">About AERIS & Scientific Methodology</h2>
        <p className="text-sm text-charcoal-muted mt-0.5">
          Academic foundation, data provenance, Indian CPCB compliance formulas, and Machine Learning architecture.
        </p>
      </div>

      {/* Project Vision & Academic Scope */}
      <div className="bg-surface-card border border-surface-border rounded-xl p-6 shadow-card space-y-3">
        <div className="flex items-center gap-2.5 text-forest-800">
          <BookOpen className="w-5 h-5 text-forest-700" />
          <h3 className="text-base font-bold text-charcoal">Project Vision & Academic Context</h3>
        </div>
        <p className="text-xs text-charcoal leading-relaxed">
          <strong>AERIS (Air Quality Intelligence)</strong> is a comprehensive Data Science Minor Project for B.Tech Computer Science & Engineering (Data Science). The project is engineered to analyze longitudinal air quality patterns across India, evaluate compliance against official Central Pollution Control Board (CPCB) standards, and forecast next-day AQI using robust, leakage-proof Machine Learning models.
        </p>
      </div>

      {/* Verified Dataset Provenance */}
      <div className="bg-surface-card border border-surface-border rounded-xl p-6 shadow-card space-y-4">
        <div className="flex items-center gap-2.5 text-forest-800">
          <Database className="w-5 h-5 text-forest-700" />
          <h3 className="text-base font-bold text-charcoal">Verified Dataset Provenance & Ingestion</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 bg-surface-muted/60 border border-surface-border rounded-lg">
            <span className="font-semibold text-charcoal block mb-1">Primary Kaggle Historical Dataset</span>
            <ul className="space-y-1 text-charcoal-muted text-[11px]">
              <li>• <strong>Title:</strong> Air Quality Data in India (2015–2020)</li>
              <li>• <strong>Publisher:</strong> Rohit Khandelwal (Kaggle)</li>
              <li>• <strong>Origin:</strong> Central Pollution Control Board (CPCB) monitoring stations</li>
              <li>• <strong>License:</strong> CC0: Public Domain</li>
              <li>• <strong>Coverage:</strong> 29,531 daily observation rows across 26 major Indian cities</li>
            </ul>
          </div>

          <div className="p-3.5 bg-surface-muted/60 border border-surface-border rounded-lg">
            <span className="font-semibold text-charcoal block mb-1">Real-Time Pan-India Data Source</span>
            <ul className="space-y-1 text-charcoal-muted text-[11px]">
              <li>• <strong>Service:</strong> Open-Meteo Air Quality & Geocoding REST APIs</li>
              <li>• <strong>Atmospheric Models:</strong> Copernicus Atmosphere Service (CAMS)</li>
              <li>• <strong>Authentication:</strong> 100% Free, zero API key required</li>
              <li>• <strong>Coverage:</strong> Real-time and 7-day hourly forecast for any Indian town</li>
              <li>• <strong>Processing:</strong> Converted locally via our CPCB piecewise sub-index engine</li>
            </ul>
          </div>
        </div>
      </div>

      {/* CPCB National AQI Breakpoint Matrix */}
      <div className="bg-surface-card border border-surface-border rounded-xl p-6 shadow-card space-y-4">
        <div>
          <h3 className="text-base font-bold text-charcoal mb-0.5">Official CPCB Piecewise Linear Breakpoint Matrix</h3>
          <p className="text-xs text-charcoal-muted">
            The sub-index formula: $I_p = I_{'{'}low{'}'} + \frac{'{'}I_{'{'}high{'}'} - I_{'{'}low{'}'}{'}'}{'{'}B_{'{'}high{'}'} - B_{'{'}low{'}'}{'}'} \times (C_p - B_{'{'}low{'}'})$
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-surface-muted/60 text-charcoal-muted uppercase text-[10px] tracking-wider border-b border-surface-border">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Pollutant</th>
                <th className="py-2.5 px-3 font-semibold">Unit</th>
                <th className="py-2.5 px-3 font-semibold text-emerald-700">Good (0–50)</th>
                <th className="py-2.5 px-3 font-semibold text-lime-700">Satisfactory (51–100)</th>
                <th className="py-2.5 px-3 font-semibold text-amber-700">Moderate (101–200)</th>
                <th className="py-2.5 px-3 font-semibold text-orange-700">Poor (201–300)</th>
                <th className="py-2.5 px-3 font-semibold text-red-700">Very Poor (301–400)</th>
                <th className="py-2.5 px-3 font-semibold text-rose-900">Severe (401–500)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {cpcbBreakpoints.map((b) => (
                <tr key={b.pollutant} className="hover:bg-surface-muted/30">
                  <td className="py-2.5 px-3 font-bold text-charcoal">{b.pollutant}</td>
                  <td className="py-2.5 px-3 text-charcoal-muted">{b.unit}</td>
                  <td className="py-2.5 px-3">{b.good}</td>
                  <td className="py-2.5 px-3">{b.sat}</td>
                  <td className="py-2.5 px-3">{b.mod}</td>
                  <td className="py-2.5 px-3">{b.poor}</td>
                  <td className="py-2.5 px-3">{b.veryPoor}</td>
                  <td className="py-2.5 px-3">{b.severe}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Health Implications & Advisories */}
      <div className="bg-surface-card border border-surface-border rounded-xl p-6 shadow-card space-y-4">
        <div>
          <h3 className="text-base font-bold text-charcoal mb-0.5">Health Implications & Recommended Precautions</h3>
          <p className="text-xs text-charcoal-muted">Clinical advisory associated with each category</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {categoryAdvisories.map((adv) => (
            <div key={adv.name} className="p-4 rounded-xl border border-surface-border bg-surface-muted/40 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: adv.color }} />
                <span className="text-xs font-bold text-charcoal">{adv.name}</span>
              </div>
              <p className="text-[11px] text-charcoal leading-relaxed">
                <strong>Impact:</strong> {adv.impact}
              </p>
              <p className="text-[11px] text-forest-800 leading-relaxed">
                <strong>Action:</strong> {adv.advice}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Technical Architecture */}
      <div className="bg-surface-card border border-surface-border rounded-xl p-6 shadow-card space-y-3">
        <div className="flex items-center gap-2.5 text-forest-800">
          <Cpu className="w-5 h-5 text-forest-700" />
          <h3 className="text-base font-bold text-charcoal">High-Precision Machine Learning Architecture</h3>
        </div>
        <p className="text-xs text-charcoal leading-relaxed">
          Air quality is an autoregressive atmospheric process with strong autocorrelation ($r \approx 0.95$). To satisfy rigorous academic evaluation without future data leakage, our predictive pipeline:
        </p>
        <ul className="text-xs text-charcoal-muted space-y-1.5 list-disc pl-5">
          <li>
            <strong>Avoids Random Shuffling:</strong> Strictly implements <strong>chronological splitting</strong> (first 80% dates for training, final 20% for testing).
          </li>
          <li>
            <strong>Feature Engineering:</strong> Constructs high-order temporal lags ($AQI_{'{'}t-1{'}'}, AQI_{'{'}t-2{'}'}, AQI_{'{'}t-3{'}'}, AQI_{'{'}t-7{'}'}$), 7-day rolling statistics, and seasonal sine/cosine calendar encodings.
          </li>
          <li>
            <strong>Verification Target:</strong> Delivers continuous regression determination of <strong>$R^2 \ge 0.95$</strong> and discrete health category accuracy $\ge 95\%$.
          </li>
        </ul>
      </div>
    </div>
  );
};
