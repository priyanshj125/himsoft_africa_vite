import React, { useState, useMemo } from 'react';
import Chart from '../components/Chart';
import KpiCard from '../components/KpiCard';
import FilterPanel from '../components/FilterPanel';
import CompanyTable, { sortRows } from '../components/CompanyTable';
import CompanyDetail from '../components/CompanyDetail';
import { useData } from '../context/DataContext';
import { BLUE, GREEN, ORANGE, PAL } from '../constants/charts';
import { exportRowsToCsv, buildExportFilename } from '../utils/exportUtils';

// SVG icons — no emojis
const TableIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="1"/>
    <path d="M3 9h18M3 15h18M9 3v18"/>
  </svg>
);

const ChevronDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const ChevronUp = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15"/>
  </svg>
);

const XIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

export default function Dashboard() {
  const {
    loading, error, filters, setFilter, resetFilters,
    rows, countries, sectorOptions, filteredRows, stats, mergeScraped,
  } = useData();

  const [showTable, setShowTable] = useState(false);
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const PAGE_SIZE = 25;

  // Determine if any filter is actually active
  const hasFilter = (
    filters.region !== 'all' ||
    filters.country !== 'all' ||
    filters.size !== 'all' ||
    filters.sector !== 'all' ||
    (filters.search && filters.search.trim() !== '')
  );

  const sortedRows = useMemo(
    () => sortRows(filteredRows, sortKey, sortDir),
    [filteredRows, sortKey, sortDir],
  );
  const pageRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedRows.slice(start, start + PAGE_SIZE);
  }, [sortedRows, page]);
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));

  function handleSort(key) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  }

  if (loading) return (
    <div className="loading-overlay">
      <div className="spinner" />
      <span>Loading African companies data…</span>
    </div>
  );

  if (error) return (
    <div className="loading-overlay">
      <span style={{ color: '#E24B4A' }}>⚠ {error}</span>
    </div>
  );

  const { total, withEmail, emailPct, countryCount, topCountry, topDecade, charts } = stats;
  const { regions, countries: cData, sectors, decades, sizes, email, map } = charts;

  const topCountryPct = total ? `${Math.round((topCountry.count / total) * 100)}%` : '0%';
  const topDecadePct  = total ? `${Math.round((topDecade.count / total) * 100)}%` : '0%';
  const filterPct     = rows.length ? `${Math.round((total / rows.length) * 100)}%` : '100%';

  const regionColors = [BLUE, GREEN, ORANGE, '#534AB7', '#D4537E'];
  const t0 = [{
    type: 'bar',
    x: regions.labels, y: regions.data,
    marker: { color: regionColors.slice(0, regions.labels.length), opacity: 0.9 },
    hovertemplate: '<b>%{x}</b><br>%{y} companies<extra></extra>',
  }];
  const l0 = { height: 220, margin: { t: 6, r: 12, b: 44, l: 46 }, bargap: 0.35 };

  const mapTrace = map.locations.length ? [{
    type: 'choropleth',
    locationmode: 'ISO-3',
    locations: map.locations,
    z: map.z,
    text: map.labels,
    colorscale: [
      [0, 'rgba(50,102,173,0.15)'],
      [0.25, 'rgba(50,102,173,0.45)'],
      [0.5, 'rgba(29,158,117,0.55)'],
      [0.75, 'rgba(216,90,48,0.7)'],
      [1, 'rgba(216,90,48,0.95)'],
    ],
    colorbar: { title: 'Companies', thickness: 12, len: 0.6 },
    hovertemplate: '<b>%{text}</b><br>%{z} companies<extra></extra>',
  }] : [];
  const mapLayout = {
    height: 340,
    margin: { t: 0, r: 0, b: 0, l: 0 },
    geo: {
      scope: 'africa',
      bgcolor: 'transparent',
      showland: true,
      landcolor: 'rgba(255,255,255,0.04)',
      showcountries: true,
      countrycolor: 'rgba(255,255,255,0.12)',
      coastlinecolor: 'rgba(255,255,255,0.08)',
      lakecolor: 'transparent',
    },
  };

  const t1 = [{
    type: 'bar', orientation: 'h',
    x: cData.data, y: cData.labels,
    marker: { color: BLUE, opacity: 0.88 },
    hovertemplate: '<b>%{y}</b><br>%{x} companies<extra></extra>',
  }];
  const l1 = { height: 300, margin: { t: 6, r: 16, b: 32, l: 100 }, yaxis: { automargin: true } };

  const t2 = [{
    type: 'pie', hole: 0.55,
    labels: sectors.labels.slice(0, 12), values: sectors.data.slice(0, 12),
    marker: { colors: PAL, line: { color: 'rgba(255,255,255,0.08)', width: 1.5 } },
    hovertemplate: '<b>%{label}</b>: %{value} companies<extra></extra>',
    textinfo: 'none',
  }];
  const l2 = { height: 265, margin: { t: 6, r: 8, b: 8, l: 8 }, showlegend: false };

  const t3 = [{
    type: 'bar',
    x: decades.labels,
    y: decades.data,
    marker: {
      color: decades.data.map((v, i) => `rgba(50,102,173,${0.45 + (i / decades.data.length) * 0.5})`),
      line: { color: BLUE, width: 1 },
    },
    hovertemplate: '<b>%{x}</b><br>%{y} companies founded<extra></extra>',
  }, {
    type: 'scatter',
    mode: 'lines+markers',
    x: decades.labels,
    y: decades.data,
    line: { color: GREEN, width: 2, shape: 'linear' },
    marker: { color: GREEN, size: 8, line: { color: '#1a1f29', width: 1.5 } },
    hovertemplate: '<b>%{x}</b><br>%{y} companies founded<extra></extra>',
  }];
  const l3 = {
    height: 220,
    margin: { t: 6, r: 16, b: 44, l: 46 },
    bargap: 0.25,
    xaxis: { type: 'category' },
    showlegend: false,
  };

  const sizeColors = [GREEN, BLUE, ORANGE, '#888780', '#534AB7'];
  const t4 = [{
    type: 'bar',
    x: sizes.labels, y: sizes.data,
    marker: { color: sizeColors, opacity: 0.9 },
    hovertemplate: '<b>%{x}</b><br>%{y} companies<extra></extra>',
  }];
  const l4 = { height: 205, margin: { t: 6, r: 12, b: 44, l: 46 }, bargap: 0.3 };

  const emailColors = email.data.map(v => v >= 45 ? GREEN : v >= 40 ? BLUE : ORANGE);
  const t5 = [{
    type: 'bar',
    x: email.labels, y: email.data,
    marker: { color: emailColors, opacity: 0.9 },
    hovertemplate: '<b>%{x}</b><br>%{y}% have email<extra></extra>',
  }];
  const l5 = {
    height: 205, margin: { t: 6, r: 12, b: 65, l: 46 }, bargap: 0.3,
    xaxis: { tickangle: -35, tickfont: { size: 9, color: '#8b949e' } },
    yaxis: { ticksuffix: '%', range: [0, Math.max(...email.data, 0) + 12] },
  };

  const filterLabel = [
    filters.region !== 'all' && filters.region,
    filters.country !== 'all' && filters.country,
    filters.size !== 'all' && filters.size,
    filters.sector !== 'all' && filters.sector,
    filters.search && filters.search.trim(),
  ].filter(Boolean).join(' · ');

  return (
    <>
      <FilterPanel
        rows={rows}
        countries={countries}
        sectorOptions={sectorOptions}
        region={filters.region}
        onRegion={v => setFilter('region', v)}
        country={filters.country}
        onCountry={v => setFilter('country', v)}
        size={filters.size}
        onSize={v => setFilter('size', v)}
        sector={filters.sector}
        onSector={v => setFilter('sector', v)}
        search={filters.search}
        onSearch={v => setFilter('search', v)}
        onReset={resetFilters}
        resultCount={filteredRows.length}
        onExport={() => exportRowsToCsv(filteredRows, buildExportFilename(filters))}
      />

      {filterLabel && (
        <div className="active-filters">
          Showing filtered data: <strong>{filterLabel}</strong>
        </div>
      )}

      <section className="kpis" aria-label="Key metrics">
        <KpiCard icon="🏢" label="Total Companies"
          value={total.toLocaleString()} sub={`Across ${countryCount} countries`}
          pct={filterPct} color={BLUE} />
        <KpiCard icon="📧" label="With Email"
          value={withEmail.toLocaleString()} sub={`${emailPct}% contact rate`}
          pct={`${emailPct}%`} color={GREEN} />
        <KpiCard icon="🌍" label="Top Country"
          value={topCountry.name} sub={`${topCountry.count} companies`}
          pct={topCountryPct} color={ORANGE} />
        <KpiCard icon="📈" label="Peak Founding Era"
          value={topDecade.name} sub={`${topDecade.count} companies founded`}
          pct={topDecadePct} color="#534AB7" />
      </section>

      {/* Table toggle — only show button when a filter is active */}
      {hasFilter && (
        <div className="table-toggle-bar">
          <div className="table-toggle-info">
            <span className="table-toggle-count">
              <strong>{filteredRows.length.toLocaleString()}</strong> companies match your filters
            </span>
          </div>
          <button
            className={`btn-table-toggle${showTable ? ' open' : ''}`}
            onClick={() => setShowTable(v => !v)}
            aria-expanded={showTable}
          >
            <TableIcon />
            {showTable ? 'Hide table' : 'Show table'}
            {showTable ? <ChevronUp /> : <ChevronDown />}
          </button>
        </div>
      )}

      {/* Filtered table — only visible when showTable && hasFilter */}
      {showTable && hasFilter && (
        <div className="dashboard-table-section">
          <div className="dashboard-table-header">
            <div>
              <span className="dashboard-table-title">Filtered companies</span>
              <span className="dashboard-table-sub">
                Showing {pageRows.length} of {sortedRows.length} · sorted by {sortKey}
              </span>
            </div>
            <button
              className="btn-table-close"
              onClick={() => setShowTable(false)}
              title="Close table"
            >
              <XIcon />
            </button>
          </div>

          <div className="card full table-card" style={{ margin: '0 24px', borderRadius: '0 0 var(--radius-lg) var(--radius-lg)' }}>
            <CompanyTable
              rows={pageRows}
              onSelect={setSelected}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
            />
            {sortedRows.length > PAGE_SIZE && (
              <div className="pagination">
                <button className="btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                <span>Page {page} of {totalPages} · {sortedRows.length} total</span>
                <button className="btn-sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            )}
          </div>
        </div>
      )}

      <main className="grid2" aria-label="Dashboard charts">
        {/* <div className="card full">
          <div className="card-title">
            <span className="card-title-dot" style={{ background: ORANGE }} />
            Africa company density map
          </div>
          {mapTrace.length ? (
            <Chart traces={mapTrace} layout={mapLayout} />
          ) : (
            <p className="empty-chart-msg">No country data for the current filters.</p>
          )}
        </div> */}

        <div className="card full">
          <div className="card-title">
            <span className="card-title-dot" style={{ background: BLUE }} />
            Companies by African region
          </div>
          <Chart traces={t0} layout={l0} />
        </div>

        <div className="card">
          <div className="card-title">
            <span className="card-title-dot" style={{ background: BLUE }} />
            Companies by country
          </div>
          <Chart traces={t1} layout={l1} />
        </div>

        <div className="card">
          <div className="card-title">
            <span className="card-title-dot" style={{ background: '#534AB7' }} />
            Sector distribution
          </div>
          <div className="sector-legend">
            {sectors.labels.slice(0, 8).map((l, i) => (
              <span className="legend-item" key={l}>
                <span className="legend-dot" style={{ background: PAL[i % PAL.length] }} />
                {l}
              </span>
            ))}
          </div>
          <Chart traces={t2} layout={l2} />
        </div>

        <div className="card full">
          <div className="card-title">
            <span className="card-title-dot" style={{ background: GREEN }} />
            Founding trend by decade
          </div>
          <Chart traces={t3} layout={l3} />
        </div>

        <div className="card">
          <div className="card-title">
            <span className="card-title-dot" style={{ background: ORANGE }} />
            Employee size distribution
          </div>
          <Chart traces={t4} layout={l4} />
        </div>

        <div className="card">
          <div className="card-title">
            <span className="card-title-dot" style={{ background: GREEN }} />
            Email contact rate by country (%)
          </div>
          <Chart traces={t5} layout={l5} />
        </div>
      </main>

      {selected && (
        <CompanyDetail
          company={sortedRows.find(r => r.profileUrl === selected.profileUrl && r.name === selected.name) || selected}
          onClose={() => setSelected(null)}
          onScrape={() => {}}
          scraping={false}
        />
      )}
    </>
  );
}
