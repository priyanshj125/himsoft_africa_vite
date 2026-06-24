import React from 'react';

const COLUMNS = [
  { key: 'name',    label: 'Company' },
  { key: 'country', label: 'Country' },
  { key: 'region',  label: 'Region' },
  { key: 'sector',  label: 'Sector' },
  { key: 'sizeBucket', label: 'Size', alt: 'employees' },
  { key: 'founded', label: 'Founded', numeric: true },
  { key: 'email',   label: 'Email' },
];

function cellValue(row, col) {
  if (col.key === 'sizeBucket') return row.sizeBucket || row.employees || '';
  if (col.key === 'email') return row.hasEmail ? row.email : '';
  return row[col.key] ?? '';
}

export default function CompanyTable({ rows, onScrape, onSelect, scraping, sortKey, sortDir, onSort }) {
  if (!rows.length) {
    return (
      <div className="empty-state">
        <span className="empty-icon">🔍</span>
        <p>No companies match your filters. Try adjusting region, country, or company size.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {COLUMNS.map(col => (
              <th
                key={col.key}
                className="sortable-th"
                onClick={() => onSort?.(col.key)}
              >
                {col.label}
                {sortKey === col.key && (
                  <span className="sort-icon">{sortDir === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={`${r.name}-${r.country}-${i}`}
              className={`clickable-row${r.scrapedAt ? ' enriched' : ''}`}
              onClick={() => onSelect?.(r)}
            >
              <td className="td-name">
                <strong>{r.name}</strong>
                {r.scrapedAt && <span className="enriched-badge">enriched</span>}
                {r.website && (
                  <a
                    href={r.website.startsWith('http') ? r.website : `https://${r.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="td-link"
                    onClick={e => e.stopPropagation()}
                  >
                    website
                  </a>
                )}
              </td>
              <td>{r.country}</td>
              <td><span className="tag region">{r.region}</span></td>
              <td><span className="tag">{r.sector || '—'}</span></td>
              <td>{r.sizeBucket || r.employees || '—'}</td>
              <td>{r.founded ?? '—'}</td>
              <td className={r.hasEmail ? 'td-email yes' : 'td-email no'}>
                {r.hasEmail ? r.email : '—'}
              </td>
              <td onClick={e => e.stopPropagation()}>
                {r.profileUrl ? (
                  <button
                    className="btn-sm"
                    disabled={scraping}
                    onClick={() => onScrape?.(r)}
                  >Scrape</button>
                ) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function sortRows(rows, sortKey, sortDir) {
  if (!sortKey) return rows;
  const col = COLUMNS.find(c => c.key === sortKey);
  const dir = sortDir === 'asc' ? 1 : -1;

  return [...rows].sort((a, b) => {
    const av = cellValue(a, col);
    const bv = cellValue(b, col);
    if (col?.numeric) {
      const an = av === '' ? -Infinity : Number(av);
      const bn = bv === '' ? -Infinity : Number(bv);
      return (an - bn) * dir;
    }
    return String(av).localeCompare(String(bv)) * dir;
  });
}
