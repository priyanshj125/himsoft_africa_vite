import React from 'react';
import { SIZE_OPTIONS } from '../utils/processData';
import { getCountriesByRegion, REGION_OPTIONS } from '../constants/africaRegions';

const SIZE_LABELS = {
  all: 'All sizes',
  '1–10': '1–10 employees',
  '11–100': '11–100 employees',
  '101–500': '101–500 employees',
  '501–1000': '501–1000 employees',
  '1000+': '1000+ employees',
};

// SVG icons — no emojis
const FilterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
  </svg>
);

const DownloadIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

export default function FilterPanel({
  rows, countries, country, onCountry,
  region, onRegion,
  size, onSize,
  sector, onSector,
  sectorOptions = [],
  search, onSearch,
  onReset,
  resultCount,
  onExport,
}) {
  const grouped = getCountriesByRegion(rows || countries.map(c => ({ country: c })));
  const visibleGrouped = region === 'all'
    ? grouped
    : grouped[region] ? { [region]: grouped[region] } : {};

  const sectors = [
    { key: 'all', label: 'All sectors' },
    ...sectorOptions,
  ];

  return (
    <section className="filter-panel" aria-label="Africa data filters">
      <div className="filter-panel-header">
        <h2 className="filter-panel-title">
          <FilterIcon />
          Africa filters
        </h2>
        <span className="filter-result-count">{resultCount.toLocaleString()} companies</span>
        {onExport && (
          <button className="btn-sm export-btn" onClick={onExport} disabled={!resultCount}>
            <DownloadIcon />
            Export CSV
          </button>
        )}
      </div>

      <div className="filter-grid">
        <label className="filter-field">
          <span className="filter-field-label">Region</span>
          <select value={region} onChange={e => onRegion(e.target.value)} className="filter-select">
            <option value="all">All Africa</option>
            {REGION_OPTIONS.filter(r => r !== 'all').map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span className="filter-field-label">Country</span>
          <select value={country} onChange={e => onCountry(e.target.value)} className="filter-select">
            <option value="all">All countries</option>
            {Object.entries(visibleGrouped).map(([reg, list]) => (
              <optgroup key={reg} label={reg}>
                {list.map(c => <option key={c} value={c}>{c}</option>)}
              </optgroup>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span className="filter-field-label">Company size</span>
          <select value={size} onChange={e => onSize(e.target.value)} className="filter-select">
            {SIZE_OPTIONS.map(s => (
              <option key={s} value={s}>{SIZE_LABELS[s] || s}</option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span className="filter-field-label">Search</span>
          <input
            type="search"
            className="filter-input"
            placeholder="Company, email, sector…"
            value={search}
            onChange={e => onSearch(e.target.value)}
          />
        </label>
      </div>

      <div className="filter-row">
        <span className="filter-label">Sector:</span>
        {sectors.map(({ key, label }) => (
          <button
            key={key}
            className={`fb${sector === key ? ' on' : ''}`}
            onClick={() => onSector(key)}
            aria-pressed={sector === key}
          >{key === 'all' ? 'All sectors' : key}</button>
        ))}
        <button className="fb reset-btn" onClick={onReset}>Reset all</button>
      </div>
    </section>
  );
}
