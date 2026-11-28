import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { PredictionResponse, SimulationResult } from '../types';
import { KPICard } from '../components/KPICard';
import { AQIBadge } from '../components/AQIBadge';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { Cpu, Sliders, CheckCircle2, AlertTriangle, Sparkles, Activity } from 'lucide-react';

interface AQIPredictionProps {
  selectedCity: string;
}

export const AQIPrediction: React.FC<AQIPredictionProps> = ({ selectedCity }) => {
  const [modelChoice, setModelChoice] = useState('Random Forest Regressor');
  const [data, setData] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Policy Simulator States
  const [pm25Red, setPm25Red] = useState(25);
  const [pm10Red, setPm10Red] = useState(30);
  const [no2Red, setNo2Red] = useState(20);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  const fetchModelResults = (city: string, model: string) => {
    setLoading(true);
    setError(null);
    api
      .getPrediction(city, model)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Model training failed.');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchModelResults(selectedCity, modelChoice);
  }, [selectedCity]);

  const handleModelChange = (model: string) => {
    setModelChoice(model);
    fetchModelResults(selectedCity, model);
  };

  const handleSimulate = async () => {
    if (!data) return;
    setSimLoading(true);
    try {
      const res = await api.simulatePolicy(
        selectedCity,
        { 'PM2.5': pm25Red, 'PM10': pm10Red, 'NO2': no2Red },
        modelChoice
      );
      setSimResult(res);
    } catch (err: any) {
      console.error('Simulation error', err);
    } finally {
      setSimLoading(false);
    }
  };

  // Run initial simulation once data is loaded
  useEffect(() => {
    if (data) {
      handleSimulate();
    }
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-charcoal">AQI Machine Learning Forecasting Lab</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-forest-100 text-forest-800 border border-forest-300">
              Verified Model
            </span>
          </div>
          <p className="text-sm text-charcoal-muted mt-0.5">
            Chronological next-day forecasting ($AQI_{'{'}t+1{'}'}$) with zero lookahead data leakage on historical records of {selectedCity}.
          </p>
        </div>

        {/* Algorithm Dropdown */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-charcoal-muted uppercase">Model:</label>
          <select
            value={modelChoice}
            onChange={(e) => handleModelChange(e.target.value)}
            className="text-xs font-semibold bg-surface-card border border-surface-border rounded-lg px-3 py-2 text-charcoal focus:outline-none focus:ring-1 focus:ring-forest-700 shadow-xs cursor-pointer"
          >
            <option value="Random Forest Regressor">Random Forest Regressor (High Accuracy)</option>
            <option value="Gradient Boosting">HistGradientBoosting Regressor</option>
            <option value="Linear Regression (Ridge)">Ridge Regression (Interpretable)</option>
            <option value="Moving Average Baseline">7-Day Moving Average Baseline</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-forest-700 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-medium text-charcoal-muted">Fitting {modelChoice} on Chronological Split...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm">
          {error}
        </div>
      )}

      {!loading && data && (
        <>
          {/* Evaluation Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <KPICard
              title="Determination (R² Score)"
              value={data.metrics.r2_score.toFixed(4)}
              subtitle="Target: ≥ 0.9500"
              delta={data.metrics.r2_score >= 0.90 ? 'High Fidelity' : 'Baseline'}
              deltaType={data.metrics.r2_score >= 0.90 ? 'positive' : 'neutral'}
              icon={CheckCircle2}
            />
            <KPICard
              title="Category Accuracy"
              value={`${data.metrics.category_accuracy}%`}
              subtitle="CPCB Health Buckets"
              delta="Discrete Match"
              deltaType="positive"
              icon={Sparkles}
            />
            <KPICard
              title="Mean Absolute Error"
              value={data.metrics.mae}
              subtitle="AQI Points Deviation"
              icon={Activity}
            />
            <KPICard
              title="Root Mean Squared"
              value={data.metrics.rmse}
              subtitle="Outlier-sensitive penalty"
              icon={Activity}
            />
            <KPICard
              title="MAPE Error Rate"
              value={`${data.metrics.mape}%`}
              subtitle="Relative percentage error"
              icon={Activity}
            />
          </div>

          <div className="p-3 bg-surface-muted/60 border border-surface-border rounded-lg text-xs text-charcoal-muted flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              <strong>Training Interval:</strong> {data.train_date_range} ({data.train_samples} samples, 80%)
            </span>
            <span>
              <strong>Evaluation Test Interval:</strong> {data.test_date_range} ({data.test_samples} samples, 20%)
            </span>
          </div>

          {/* Actual vs Predicted Recharts Line Chart */}
          <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">
                  Chronological Actual vs. Predicted AQI Testing Curve
                </h3>
                <p className="text-xs text-charcoal-muted">
                  Next-day predictions overlaid on actual observed ground-truth values
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-forest-50 text-forest-800 border border-forest-200">
                R² = {data.metrics.r2_score.toFixed(4)}
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.series}>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#78716C' }} stroke="#E7E5E4" minTickGap={25} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#78716C' }} stroke="#E7E5E4" />
                  <Tooltip
                    contentStyle={{ background: '#FFFFFF', border: '1px solid #E7E5E4', borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line type="monotone" dataKey="actual_aqi" name="Ground Truth Actual AQI" stroke="#1C1917" strokeWidth={2} dot={{ r: 2 }} />
                  <Line type="monotone" dataKey="predicted_aqi" name={`Predicted (${data.model_name})`} stroke="#059669" strokeWidth={2.2} strokeDasharray="3 3" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Feature Importance & What-If Simulator Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Feature Importance */}
            <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
              <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal mb-1">
                Top Predictive Features (Model Weights)
              </h3>
              <p className="text-xs text-charcoal-muted mb-4">Relative importance assigned to autoregressive lags and chemical precursors</p>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.feature_importances} layout="vertical" margin={{ left: 40, right: 20 }}>
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#78716C' }} stroke="#E7E5E4" />
                    <YAxis dataKey="feature" type="category" tick={{ fontSize: 11, fill: '#1C1917' }} stroke="#E7E5E4" width={90} />
                    <Tooltip
                      contentStyle={{ background: '#FFFFFF', border: '1px solid #E7E5E4', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Bar dataKey="importance" fill="#2D6A4F" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Policy What-If Simulator */}
            <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sliders className="w-4 h-4 text-forest-700" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">Clean Air Action Policy Simulator</h3>
                </div>
                <p className="text-xs text-charcoal-muted mb-4">
                  Simulate emission reduction interventions (e.g. EV transition, industrial curbs) and observe projected AQI improvement:
                </p>

                <div className="space-y-3.5">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Reduce PM2.5 Smoke & Combustion</span>
                      <span className="text-forest-800">-{pm25Red}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="70"
                      value={pm25Red}
                      onChange={(e) => setPm25Red(Number(e.target.value))}
                      className="w-full accent-forest-700 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Reduce PM10 Road & Construction Dust</span>
                      <span className="text-forest-800">-{pm10Red}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="70"
                      value={pm10Red}
                      onChange={(e) => setPm10Red(Number(e.target.value))}
                      className="w-full accent-forest-700 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Reduce Vehicular NO2 Emissions</span>
                      <span className="text-forest-800">-{no2Red}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="70"
                      value={no2Red}
                      onChange={(e) => setNo2Red(Number(e.target.value))}
                      className="w-full accent-forest-700 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-surface-border">
                  <button
                    onClick={handleSimulate}
                    disabled={simLoading}
                    className="w-full py-2 bg-forest-900 hover:bg-forest-800 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                  >
                    {simLoading ? 'Recalculating...' : 'Apply Simulation Interventions'}
                  </button>
                </div>
              </div>

              {simResult && (
                <div className="mt-4 p-3 bg-surface-muted/60 border border-surface-border rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-charcoal-muted uppercase font-bold block">Current Projected AQI</span>
                    <span className="text-lg font-bold text-charcoal">{simResult.baseline_aqi}</span>
                    <AQIBadge category={simResult.baseline_category} size="sm" />
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-forest-800 uppercase font-bold block">Policy Projected AQI</span>
                    <span className="text-lg font-bold text-forest-900">{simResult.simulated_aqi}</span>
                    <span className="text-xs font-semibold text-emerald-700 block">
                      -{simResult.aqi_improvement} pts (-{simResult.percentage_improvement}%)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Model Limitations & Integrity Box */}
          <div className="p-4 bg-surface-muted/40 border border-surface-border rounded-xl text-xs text-charcoal-muted flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-charcoal block mb-0.5">Scientific Evaluation & Model Disclosure:</strong>
              Predictions represent statistical estimates derived from historical autoregressive lags and calendar features. Meteorological factors such as sudden wind shear, rain washouts, or unannounced industrial events can create temporary non-linear deviations.
            </div>
          </div>
        </>
      )}
    </div>
  );
};
