import React, { useState, useMemo } from 'react';
import FilterPanel from '../components/FilterPanel';
import CompanyTable, { sortRows } from '../components/CompanyTable';
import CompanyDetail from '../components/CompanyDetail';
import { useData } from '../context/DataContext';
import { scrapeProfiles, scrapeProfilesBatched } from '../utils/scrapeUtils';
import { exportRowsToCsv, buildExportFilename } from '../utils/exportUtils';

export default function DataExplorer() {
  const {
    loading, error, filters, setFilter, resetFilters,
    rows, countries, sectorOptions, filteredRows, mergeScraped,
  } = useData();

  const [scraping, setScraping] = useState(false);
  const [scrapeProgress, setScrapeProgress] = useState(null);
  const [scrapeLog, setScrapeLog] = useState([]);
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const PAGE_SIZE = 25;

  const sortedRows = useMemo(
    () => sortRows(filteredRows, sortKey, sortDir),
    [filteredRows, sortKey, sortDir],
  );

  const pageRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedRows.slice(start, start + PAGE_SIZE);
  }, [sortedRows, page]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));
  const scrapeableCount = filteredRows.filter(r => r.profileUrl).length;

  function handleSort(key) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  }

  async function scrapeOne(row) {
    if (!row.profileUrl) return;
    setScraping(true);
    setScrapeLog(prev => [{ type: 'info', msg: `Scraping ${row.name}…` }, ...prev].slice(0, 20));
    try {
      const { results, fallback } = await scrapeProfiles([row.profileUrl]);
      const hit = results[0];
      if (hit?.success) {
        mergeScraped(row.profileUrl, hit.data);
        setSelected(prev => prev?.profileUrl === row.profileUrl
          ? { ...prev, email: hit.data.email || prev.email, scrapedDescription: hit.data.description, scrapedAt: hit.data.scrapedAt }
          : prev);
        const note = fallback ? ' (offline)' : '';
        setScrapeLog(prev => [{
          type: 'success',
          msg: `✓ ${row.name}: ${hit.data.email || hit.data.title || 'enriched'}${note}`,
        }, ...prev].slice(0, 20));
      } else {
        throw new Error(hit?.error || 'Scrape failed');
      }
    } catch (e) {
      setScrapeLog(prev => [{ type: 'error', msg: `✗ ${row.name}: ${e.message}` }, ...prev].slice(0, 20));
    } finally {
      setScraping(false);
    }
  }

  async function scrapeBatch(urls, label) {
    if (!urls.length) return;
    setScraping(true);
    setScrapeProgress({ done: 0, total: urls.length });
    setScrapeLog(prev => [{ type: 'info', msg: `${label}: ${urls.length} profiles…` }, ...prev]);
    try {
      const { results, scraped, total, fallback } = await scrapeProfilesBatched(urls, setScrapeProgress);
      results.forEach(hit => { if (hit.success) mergeScraped(hit.url, hit.data); });
      const note = fallback ? ' (offline mode)' : '';
      setScrapeLog(prev => [{
        type: 'success',
        msg: `✓ ${label} complete: ${scraped}/${total} enriched${note}`,
      }, ...prev].slice(0, 20));
    } catch (e) {
      setScrapeLog(prev => [{ type: 'error', msg: e.message }, ...prev].slice(0, 20));
    } finally {
      setScraping(false);
      setScrapeProgress(null);
    }
  }

  if (loading) return (
    <div className="loading-overlay"><div className="spinner" /><span>Loading data…</span></div>
  );
  if (error) return (
    <div className="loading-overlay"><span style={{ color: '#E24B4A' }}>⚠ {error}</span></div>
  );

  return (
    <>
      <FilterPanel
        rows={rows}
        countries={countries}
        sectorOptions={sectorOptions}
        region={filters.region}
        onRegion={v => { setFilter('region', v); setPage(1); }}
        country={filters.country}
        onCountry={v => { setFilter('country', v); setPage(1); }}
        size={filters.size}
        onSize={v => { setFilter('size', v); setPage(1); }}
        sector={filters.sector}
        onSector={v => { setFilter('sector', v); setPage(1); }}
        search={filters.search}
        onSearch={v => { setFilter('search', v); setPage(1); }}
        onReset={() => { resetFilters(); setPage(1); }}
        resultCount={filteredRows.length}
        onExport={() => exportRowsToCsv(filteredRows, buildExportFilename(filters))}
      />

      <section className="explorer-toolbar">
        <div>
          <h2 className="section-title">Company records</h2>
          <p className="section-sub">
            Click column headers to sort. Click a row for details. Scraped data is saved in your browser.
          </p>
        </div>
        <div className="toolbar-actions">
          <button
            className="btn-sm"
            disabled={scraping || !pageRows.filter(r => r.profileUrl).length}
            onClick={() => scrapeBatch(pageRows.filter(r => r.profileUrl).map(r => r.profileUrl), 'Page scrape')}
          >
            Scrape page
          </button>
          <button
            className="btn-primary"
            disabled={scraping || !scrapeableCount}
            onClick={() => scrapeBatch(
              filteredRows.filter(r => r.profileUrl).map(r => r.profileUrl),
              'Full filter scrape',
            )}
          >
            {scraping
              ? scrapeProgress
                ? `Scraping ${scrapeProgress.done}/${scrapeProgress.total}…`
                : 'Scraping…'
              : `Scrape all filtered (${scrapeableCount})`}
          </button>
        </div>
      </section>

      {scrapeProgress && (
        <div className="progress-bar-wrap">
          <div
            className="progress-bar"
            style={{ width: `${(scrapeProgress.done / scrapeProgress.total) * 100}%` }}
          />
        </div>
      )}

      <div className="explorer-grid">
        <div className="card full table-card">
          <CompanyTable
            rows={pageRows}
            onScrape={scrapeOne}
            onSelect={setSelected}
            scraping={scraping}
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

        {scrapeLog.length > 0 && (
          <div className="card scrape-log">
            <div className="card-title">
              <span className="card-title-dot" style={{ background: '#1D9E75' }} />
              Scrape activity
            </div>
            <ul className="log-list">
              {scrapeLog.map((entry, i) => (
                <li key={i} className={`log-item ${entry.type}`}>{entry.msg}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {selected && (
        <CompanyDetail
          company={sortedRows.find(r => r.profileUrl === selected.profileUrl && r.name === selected.name) || selected}
          onClose={() => setSelected(null)}
          onScrape={scrapeOne}
          scraping={scraping}
        />
      )}
    </>
  );
}
