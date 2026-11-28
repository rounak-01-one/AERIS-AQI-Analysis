import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { DataExplorerResponse } from '../types';
import { AQIBadge } from '../components/AQIBadge';
import {
  Download,
  Upload,
  Search,
  Database,
  CheckCircle,
  FileCheck,
  Filter,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface DataExplorerProps {
  availableCities: string[];
  selectedCity: string;
  onCityChange: (city: string) => void;
  onDatasetReloaded: () => void;
}

export const DataExplorer: React.FC<DataExplorerProps> = ({
  availableCities,
  selectedCity,
  onCityChange,
  onDatasetReloaded
}) => {
  const [data, setData] = useState<DataExplorerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const fetchData = (pageNum: number, cityFilter?: string) => {
    setLoading(true);
    api
      .getDataRecords(pageNum, pageSize, cityFilter)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch data records.');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData(page, selectedCity);
  }, [page, selectedCity]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadSuccess(null);
    setError(null);
    try {
      const res = await api.uploadDataset(file);
      setUploadSuccess(res.message);
      onDatasetReloaded();
      fetchData(1, selectedCity);
    } catch (err: any) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadCSV = () => {
    if (!data || !data.records.length) return;
    const headers = Object.keys(data.records[0]);
    const rows = data.records.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(','));
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `aeris_data_export_page_${page}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRecords = data?.records.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      String(r.City).toLowerCase().includes(q) ||
      String(r.Date).toLowerCase().includes(q) ||
      String(r.AQI_Bucket).toLowerCase().includes(q)
    );
  }) || [];

  const totalPages = data ? Math.ceil(data.total_records / pageSize) : 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-charcoal">Dataset Audit & Record Explorer</h2>
          <p className="text-sm text-charcoal-muted mt-0.5">
            Inspect raw and preprocessed historical observation records, verify data hygiene, and upload custom datasets.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Upload Button */}
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-surface-card border border-surface-border hover:bg-surface-muted text-charcoal shadow-card cursor-pointer transition-all">
            <Upload className="w-4 h-4 text-forest-700" />
            <span>{uploading ? 'Processing...' : 'Upload Custom CSV'}</span>
            <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" disabled={uploading} />
          </label>

          {/* Export Button */}
          <button
            onClick={handleDownloadCSV}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-forest-900 hover:bg-forest-800 text-white shadow-card transition-all"
          >
            <Download className="w-4 h-4 text-forest-300" />
            <span>Export Table CSV</span>
          </button>
        </div>
      </div>

      {uploadSuccess && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
          {error}
        </div>
      )}

      {/* Data Hygiene Audit Summary Cards */}
      {data?.audit && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 bg-surface-card border border-surface-border rounded-xl">
            <span className="text-[11px] font-bold text-charcoal-muted uppercase">Cleaned Records</span>
            <div className="text-xl font-bold text-charcoal mt-1">
              {data.audit.cleaned_rows.toLocaleString()}{' '}
              <span className="text-xs font-normal text-charcoal-muted">/ {data.audit.raw_rows.toLocaleString()}</span>
            </div>
          </div>
          <div className="p-4 bg-surface-card border border-surface-border rounded-xl">
            <span className="text-[11px] font-bold text-charcoal-muted uppercase">Duplicates Pruned</span>
            <div className="text-xl font-bold text-emerald-700 mt-1">{data.audit.duplicate_rows_removed} rows</div>
          </div>
          <div className="p-4 bg-surface-card border border-surface-border rounded-xl">
            <span className="text-[11px] font-bold text-charcoal-muted uppercase">Sensor Anomalies</span>
            <div className="text-xl font-bold text-amber-700 mt-1">{data.audit.negative_values_corrected} fixed</div>
          </div>
          <div className="p-4 bg-surface-card border border-surface-border rounded-xl">
            <span className="text-[11px] font-bold text-charcoal-muted uppercase">CPCB Sub-indices Computed</span>
            <div className="text-xl font-bold text-forest-900 mt-1">{data.audit.aqi_recalculated_count} records</div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 bg-surface-card border border-surface-border rounded-xl shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-charcoal-muted" />
          <span className="text-xs font-bold text-charcoal uppercase">Filter City:</span>
          <select
            value={selectedCity}
            onChange={(e) => {
              onCityChange(e.target.value);
              setPage(1);
            }}
            className="text-xs font-semibold bg-surface-muted border border-surface-border rounded-lg px-2.5 py-1.5 text-charcoal focus:outline-none"
          >
            <option value="All Cities">All Cities</option>
            {availableCities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="relative sm:w-64">
          <Search className="w-3.5 h-3.5 text-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search dates, cities, status..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-1.5 bg-surface-muted border border-surface-border rounded-lg text-charcoal focus:outline-none focus:ring-1 focus:ring-forest-700"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-surface-card border border-surface-border rounded-xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-surface-muted/60 text-charcoal-muted uppercase text-[10px] tracking-wider border-b border-surface-border">
              <tr>
                <th className="py-2.5 px-3 font-semibold">City</th>
                <th className="py-2.5 px-3 font-semibold">Date</th>
                <th className="py-2.5 px-3 font-semibold">AQI</th>
                <th className="py-2.5 px-3 font-semibold">Bucket</th>
                <th className="py-2.5 px-3 font-semibold">PM2.5</th>
                <th className="py-2.5 px-3 font-semibold">PM10</th>
                <th className="py-2.5 px-3 font-semibold">NO2</th>
                <th className="py-2.5 px-3 font-semibold">SO2</th>
                <th className="py-2.5 px-3 font-semibold">CO</th>
                <th className="py-2.5 px-3 font-semibold">O3</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-charcoal-muted">
                    Loading records...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-charcoal-muted">
                    No observation records found matching filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r, i) => (
                  <tr key={i} className="hover:bg-surface-muted/30 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-charcoal">{r.City}</td>
                    <td className="py-2.5 px-3 text-charcoal-muted">{r.Date}</td>
                    <td className="py-2.5 px-3 font-bold text-charcoal">{r.AQI}</td>
                    <td className="py-2.5 px-3">
                      <AQIBadge category={r.AQI_Bucket || 'Unknown'} size="sm" />
                    </td>
                    <td className="py-2.5 px-3">{r['PM2.5'] ?? '-'}</td>
                    <td className="py-2.5 px-3">{r['PM10'] ?? '-'}</td>
                    <td className="py-2.5 px-3">{r['NO2'] ?? '-'}</td>
                    <td className="py-2.5 px-3">{r['SO2'] ?? '-'}</td>
                    <td className="py-2.5 px-3">{r['CO'] ?? '-'}</td>
                    <td className="py-2.5 px-3">{r['O3'] ?? '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-3.5 border-t border-surface-border bg-surface-muted/30 flex items-center justify-between text-xs text-charcoal-muted">
          <span>
            Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({data?.total_records.toLocaleString()} total records)
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1 rounded border border-surface-border hover:bg-surface-muted disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1 rounded border border-surface-border hover:bg-surface-muted disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
