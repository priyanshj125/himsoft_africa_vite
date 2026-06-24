import React, { useState, useCallback } from 'react';
import Chart from '../components/Chart';
import { parseCsvFile, analyzeDataset } from '../utils/edaAnalysis';
import { BLUE, GREEN, ORANGE, PAL } from '../constants/charts';

export default function EDAPage() {
  const [fileName, setFileName]   = useState(null);
  const [analysis, setAnalysis]   = useState(null);
  const [rows, setRows]           = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [dragOver, setDragOver]   = useState(false);

  const handleFile = useCallback(async (file) => {
    if (!file || !file.name.endsWith('.csv')) {
      setError('Please upload a CSV file.');
      return;
    }
    setLoading(true);
    setError(null);
    setFileName(file.name);
    try {
      const { rows: data, columns } = await parseCsvFile(file);
      if (!data.length) throw new Error('CSV file is empty.');
      setRows(data);
      setAnalysis(analyzeDataset(data, columns));
    } catch (e) {
      setError(e.message);
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAfricaDataset = useCallback(async () => {
    setLoading(true);
    setError(null);
    setFileName('african_companies.csv');
    try {
      const res = await fetch('/african_companyswithemal (2).csv');
      if (!res.ok) throw new Error('Could not load Africa dataset.');
      const text = await res.text();
      const blob = new Blob([text], { type: 'text/csv' });
      const file = new File([blob], 'african_companies.csv', { type: 'text/csv' });
      const { rows: data, columns } = await parseCsvFile(file);
      setRows(data);
      setAnalysis(analyzeDataset(data, columns));
    } catch (e) {
      setError(e.message);
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="eda-page">
      <section className="eda-hero">
        <h1 className="eda-title">Upload CSV</h1>
        <p className="eda-sub">
          Upload any CSV for automatic EDA — or load the built-in Africa companies dataset instantly.
        </p>
        <button className="btn-primary eda-quick-load" onClick={loadAfricaDataset} disabled={loading}>
          Load Africa companies dataset
        </button>
      </section>

      <div
        className={`upload-zone${dragOver ? ' over' : ''}${fileName ? ' has-file' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <input
          type="file"
          accept=".csv"
          id="csv-upload"
          className="upload-input"
          onChange={e => handleFile(e.target.files[0])}
        />
        <label htmlFor="csv-upload" className="upload-label">
          <span className="upload-icon">📊</span>
          {fileName ? (
            <>
              <strong>{fileName}</strong>
              <span className="upload-hint">Click or drop to replace</span>
            </>
          ) : (
            <>
              <strong>Drop your CSV here</strong>
              <span className="upload-hint">or click to browse</span>
            </>
          )}
        </label>
      </div>

      {loading && (
        <div className="loading-inline"><div className="spinner" /><span>Analyzing dataset…</span></div>
      )}
      {error && <div className="error-banner">⚠ {error}</div>}

      {analysis && (
        <>
          <section className="kpis eda-kpis">
            <div className="kpi">
              <div className="kpi-icon">📋</div>
              <div className="kpi-label">Rows</div>
              <div className="kpi-value">{analysis.rowCount.toLocaleString()}</div>
            </div>
            <div className="kpi">
              <div className="kpi-icon">📑</div>
              <div className="kpi-label">Columns</div>
              <div className="kpi-value">{analysis.colCount}</div>
            </div>
            <div className="kpi">
              <div className="kpi-icon">🔢</div>
              <div className="kpi-label">Numeric</div>
              <div className="kpi-value">{analysis.numericCols.length}</div>
            </div>
            <div className="kpi">
              <div className="kpi-icon">🏷️</div>
              <div className="kpi-label">Categorical</div>
              <div className="kpi-value">{analysis.categoricalCols.length}</div>
            </div>
          </section>

          {/* Missing values */}
          <div className="card full">
            <div className="card-title">
              <span className="card-title-dot" style={{ background: ORANGE }} />
              Missing values by column
            </div>
            <Chart
              traces={[{
                type: 'bar',
                x: analysis.missingByCol.slice(0, 15).map(d => d.col),
                y: analysis.missingByCol.slice(0, 15).map(d => d.pct),
                marker: { color: ORANGE, opacity: 0.85 },
                hovertemplate: '<b>%{x}</b><br>%{y}% missing<extra></extra>',
              }]}
              layout={{ height: 240, margin: { t: 6, r: 12, b: 80, l: 46 }, yaxis: { ticksuffix: '%' }, bargap: 0.3 }}
            />
          </div>

          {/* Numeric histograms */}
          {analysis.numericCharts.length > 0 && (
            <main className="grid2">
              {analysis.numericCharts.map(({ col, labels, data }) => (
                <div className="card" key={col}>
                  <div className="card-title">
                    <span className="card-title-dot" style={{ background: BLUE }} />
                    Distribution: {col}
                  </div>
                  <Chart
                    traces={[{
                      type: 'bar', x: labels, y: data,
                      marker: { color: BLUE, opacity: 0.85 },
                      hovertemplate: '%{x}<br>%{y} rows<extra></extra>',
                    }]}
                    layout={{ height: 220, margin: { t: 6, r: 12, b: 60, l: 46 }, bargap: 0.15 }}
                  />
                  {analysis.summaries[col] && (
                    <div className="stats-grid">
                      {['mean','median','std','min','max'].map(k => (
                        <span key={k} className="stat-chip">
                          <em>{k}</em> {analysis.summaries[col][k]}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </main>
          )}

          {/* Categorical bar charts */}
          {analysis.categoricalCharts.length > 0 && (
            <main className="grid2">
              {analysis.categoricalCharts.map(({ col, labels, data }) => (
                <div className="card" key={col}>
                  <div className="card-title">
                    <span className="card-title-dot" style={{ background: GREEN }} />
                    Top values: {col}
                  </div>
                  <Chart
                    traces={[{
                      type: 'bar', orientation: 'h',
                      x: data, y: labels,
                      marker: { color: GREEN, opacity: 0.85 },
                      hovertemplate: '<b>%{y}</b><br>%{x} rows<extra></extra>',
                    }]}
                    layout={{ height: Math.max(200, labels.length * 22), margin: { t: 6, r: 16, b: 32, l: 120 }, yaxis: { automargin: true } }}
                  />
                </div>
              ))}
            </main>
          )}

          {/* Correlation heatmap */}
          {analysis.correlation && (
            <div className="card full">
              <div className="card-title">
                <span className="card-title-dot" style={{ background: '#534AB7' }} />
                Correlation matrix (numeric columns)
              </div>
              <Chart
                traces={[{
                  type: 'heatmap',
                  z: analysis.correlation.matrix,
                  x: analysis.correlation.labels,
                  y: analysis.correlation.labels,
                  colorscale: [
                    [0, '#E24B4A'], [0.5, '#1a1f29'], [1, '#1D9E75'],
                  ],
                  zmin: -1, zmax: 1,
                  hovertemplate: '%{y} vs %{x}<br>r = %{z}<extra></extra>',
                }]}
                layout={{ height: 360, margin: { t: 6, r: 12, b: 80, l: 100 } }}
              />
            </div>
          )}

          {/* Column summary table */}
          <div className="card full">
            <div className="card-title">
              <span className="card-title-dot" style={{ background: PAL[5] }} />
              Column summary
            </div>
            <div className="table-wrap">
              <table className="data-table compact">
                <thead>
                  <tr>
                    <th>Column</th>
                    <th>Type</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(analysis.summaries).map(([col, s]) => (
                    <tr key={col}>
                      <td><strong>{col}</strong></td>
                      <td><span className={`tag type-${s.type}`}>{s.type}</span></td>
                      <td className="td-details">
                        {s.type === 'numeric'
                          ? `n=${s.count} · mean=${s.mean} · std=${s.std}`
                          : `${s.unique} unique · ${s.missing} missing`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data preview */}
          <div className="card full">
            <div className="card-title">
              <span className="card-title-dot" style={{ background: BLUE }} />
              Data preview (first 10 rows)
            </div>
            <div className="table-wrap">
              <table className="data-table compact">
                <thead>
                  <tr>
                    {Object.keys(rows[0] || {}).slice(0, 8).map(c => <th key={c}>{c}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 10).map((row, i) => (
                    <tr key={i}>
                      {Object.keys(rows[0] || {}).slice(0, 8).map(c => (
                        <td key={c}>{String(row[c] ?? '').slice(0, 60)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
