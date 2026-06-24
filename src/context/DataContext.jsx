import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { loadRawData, filterRows, computeStats, getUniqueCountries } from '../utils/processData';
import { AFRICA_REGIONS } from '../constants/africaRegions';
import { loadEnriched, saveEnriched, applyEnriched } from '../utils/storage';

const DataContext = createContext(null);

const DEFAULT_FILTERS = { country: 'all', region: 'all', size: 'all', sector: 'all', search: '' };

export function DataProvider({ children }) {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [enriched, setEnriched] = useState(() => loadEnriched());

  useEffect(() => {
    loadRawData('/african_companyswithemal (2).csv')
      .then(raw => setRows(applyEnriched(raw, loadEnriched())))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const countries = useMemo(() => getUniqueCountries(rows), [rows]);

  const sectorOptions = useMemo(() => {
    const counts = {};
    rows.forEach(r => { if (r.sector) counts[r.sector] = (counts[r.sector] || 0) + 1; });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([key, count]) => ({ key, label: `${key} (${count})` }));
  }, [rows]);

  const filteredRows = useMemo(
    () => filterRows(rows, filters),
    [rows, filters],
  );

  const stats = useMemo(() => computeStats(filteredRows), [filteredRows]);

  const setFilter = useCallback((key, value) => {
    setFilters(prev => {
      const next = { ...prev, [key]: value };

      if (key === 'region' && value !== 'all') {
        const inRegion = AFRICA_REGIONS[value] || [];
        if (prev.country !== 'all' && !inRegion.includes(prev.country)) {
          next.country = 'all';
        }
      }

      if (key === 'country' && value !== 'all') {
        for (const [region, list] of Object.entries(AFRICA_REGIONS)) {
          if (list.includes(value)) {
            next.region = region;
            break;
          }
        }
      }

      return next;
    });
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const mergeScraped = useCallback((url, data) => {
    setEnriched(prev => {
      const next = { ...prev, [url]: data };
      saveEnriched(next);
      return next;
    });
    setRows(prev => prev.map(r => {
      if (r.profileUrl !== url) return r;
      const email = data.email || r.email;
      return {
        ...r,
        email,
        phone: data.phone || r.phone,
        hasEmail: email.includes('@'),
        scrapedDescription: data.description,
        scrapedAt: data.scrapedAt,
      };
    }));
  }, []);

  return (
    <DataContext.Provider value={{
      rows, loading, error, filters, setFilter, resetFilters,
      countries, sectorOptions, filteredRows, stats, enriched, mergeScraped,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
