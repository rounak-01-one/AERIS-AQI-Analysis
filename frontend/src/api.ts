/**
 * AERIS API Client
 */

import {
  MetadataResponse,
  OverviewResponse,
  CityDetailResponse,
  ComparisonResponse,
  TrendsResponse,
  PredictionResponse,
  SimulationResult,
  LiveCityResponse,
  DataExplorerResponse
} from './types';

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.port === '5175'
    ? 'http://localhost:8088/api'
    : '/api');

async function fetchJSON<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, options);
  if (!response.ok) {
    let errorMsg = `API request failed with status ${response.status}`;
    try {
      const errData = await response.json();
      if (errData && errData.detail) errorMsg = errData.detail;
    } catch {}
    throw new Error(errorMsg);
  }
  return response.json();
}

export const api = {
  getMetadata: () => fetchJSON<MetadataResponse>('/metadata'),
  
  getOverview: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    return fetchJSON<OverviewResponse>(`/overview?${params.toString()}`);
  },

  getCityDetail: (cityName: string, startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    return fetchJSON<CityDetailResponse>(`/city/${encodeURIComponent(cityName)}?${params.toString()}`);
  },

  getComparison: (cities: string[], startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    params.append('cities', cities.join(','));
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    return fetchJSON<ComparisonResponse>(`/compare?${params.toString()}`);
  },

  getTrends: (city: string, startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    params.append('city', city);
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    return fetchJSON<TrendsResponse>(`/trends?${params.toString()}`);
  },

  getPrediction: (city: string, modelChoice: string = 'Random Forest Regressor') => {
    const params = new URLSearchParams({ city, model_choice: modelChoice });
    return fetchJSON<PredictionResponse>(`/predict?${params.toString()}`);
  },

  simulatePolicy: (city: string, reductions: Record<string, number>, modelChoice: string = 'Random Forest Regressor') => {
    return fetchJSON<SimulationResult>('/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city, model_choice: modelChoice, reductions })
    });
  },

  getLiveCity: (cityName: string, stateName: string = '') => {
    const params = new URLSearchParams();
    if (stateName) params.append('state', stateName);
    return fetchJSON<LiveCityResponse>(`/live/${encodeURIComponent(cityName)}?${params.toString()}`);
  },

  suggestLiveCities: (query: string) => {
    return fetchJSON<Array<{ city: string; state: string; country: string }>>(`/live/suggest?q=${encodeURIComponent(query)}`);
  },

  getDataRecords: (page: number = 1, pageSize: number = 25, city?: string, startDate?: string, endDate?: string) => {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
    if (city && city !== 'All Cities') params.append('city', city);
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    return fetchJSON<DataExplorerResponse>(`/data?${params.toString()}`);
  },

  uploadDataset: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.detail || 'Upload failed');
    }
    return response.json();
  },

  getExperiments: () => fetchJSON<{ model_experiments: any[]; live_queries: any[] }>('/experiments')
};
