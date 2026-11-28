/**
 * AERIS Data Contracts & TypeScript Interfaces
 */

export interface MetadataResponse {
  status: string;
  cities: string[];
  min_date: string | null;
  max_date: string | null;
  total_records: number;
  source: string;
  is_demo: boolean;
  available_pollutants: string[];
  message: string;
}

export interface OverviewKPIs {
  total_cities: number;
  total_records: number;
  national_avg_aqi: number;
  national_category: string;
  national_color: string;
  cleanest_city: string;
  cleanest_aqi: number;
  most_polluted_city: string;
  most_polluted_aqi: number;
}

export interface CityRanking {
  City: string;
  'Average AQI': number;
  'Peak AQI': number;
  Status: string;
  'Good Days (%)': number;
  'Severe Days (%)': number;
  'Monitored Days': number;
}

export interface CategoryDistributionItem {
  category: string;
  count: number;
  percentage: number;
  color: string;
}

export interface OverviewResponse {
  kpis: OverviewKPIs;
  rankings: CityRanking[];
  category_distribution: CategoryDistributionItem[];
  trend_summary: { period: string; aqi: number }[];
}

export interface CityKPIS {
  city: string;
  total_days: number;
  latest_date: string;
  latest_aqi: number;
  latest_category: string;
  latest_color: string;
  avg_aqi: number;
  max_aqi: number;
  max_date: string;
  min_aqi: number;
  min_date: string;
  ma_7: number;
  ma_30: number;
  good_days_pct: number;
  severe_days_pct: number;
  dominant_pollutant: string;
  pm_ratio: number | string;
}

export interface CityTimelinePoint {
  date: string;
  aqi: number;
  ma7: number;
  ma30: number;
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
  category: string;
}

export interface CityDetailResponse {
  kpis: CityKPIS;
  timeline: CityTimelinePoint[];
  pollutants: { pollutant: string; average: number; max: number; unit: string }[];
  category_distribution: CategoryDistributionItem[];
}

export interface ComparisonSummaryItem {
  City: string;
  'Average AQI': number;
  'Max AQI': number;
  'Min AQI': number;
  'Current AQI': number;
  Category: string;
  'Good Days (%)': number;
  'Severe Days (%)': number;
  'Dominant Pollutant': string;
  'PM2.5/PM10 Ratio': number | string;
  'Days Analyzed': number;
}

export interface ComparisonResponse {
  summary: ComparisonSummaryItem[];
  timeline: Record<string, any>[];
  radar: Record<string, any>[];
}

export interface TrendsResponse {
  monthly: { month: string; avg_aqi: number; max_aqi: number; min_aqi: number }[];
  seasonal: { season: string; avg_aqi: number; max_aqi: number; avg_pm25: number; avg_pm10: number }[];
  correlation: Record<string, any>[];
}

export interface PredictionMetric {
  r2_score: number;
  mae: number;
  rmse: number;
  mape: number;
  category_accuracy: number;
}

export interface PredictionSeriesPoint {
  date: string;
  actual_aqi: number;
  predicted_aqi: number;
  actual_bucket: string;
  predicted_bucket: string;
  error: number;
}

export interface WeatherInfo {
  temperature: number;
  humidity: number;
  wind_speed: number;
  uv_index: number;
  condition: string;
  icon: string;
}

export interface RankInfo {
  position: number;
  badge: string;
  description: string;
}

export interface PredictionResponse {
  city: string;
  model_name: string;
  metrics: PredictionMetric;
  train_date_range: string;
  test_date_range: string;
  train_samples: number;
  test_samples: number;
  series: PredictionSeriesPoint[];
  feature_importances: { feature: string; importance: number }[];
  latest_features: Record<string, number>;
  feature_cols: string[];
  today_forecast?: {
    date: string;
    predicted_aqi: number;
    us_aqi: number;
    predicted_category: string;
    primary_pollutant: string;
    real_time_calibrated: boolean;
    weather?: WeatherInfo;
    rank?: RankInfo;
    pollutants?: Record<string, number>;
    pollutants_ppb?: Record<string, number>;
  };
}

export interface SimulationResult {
  baseline_aqi: number;
  baseline_category: string;
  baseline_color: string;
  simulated_aqi: number;
  simulated_category: string;
  simulated_color: string;
  aqi_improvement: number;
  percentage_improvement: number;
}

export interface LiveCityResponse {
  city: string;
  state: string;
  country: string;
  coordinates: string;
  observation_time: string;
  cpcb_aqi: number;
  cpcb_bucket: string;
  category_color: string;
  us_aqi?: number;
  weather?: WeatherInfo;
  rank?: RankInfo;
  pollutants: Record<string, number>;
  pollutants_ppb?: Record<string, number>;
  forecast: { timestamp: string; estimated_aqi: number; us_aqi?: number; pm25: number; pm10: number; no2: number }[];
}

export interface DataExplorerResponse {
  total_records: number;
  page: number;
  page_size: number;
  records: Record<string, any>[];
  audit: {
    raw_rows: number;
    cleaned_rows: number;
    duplicate_rows_removed: number;
    negative_values_corrected: number;
    missing_before_pct: Record<string, number>;
    missing_after_pct: Record<string, number>;
    aqi_recalculated_count: number;
  };
}
