const NUMERIC_THRESHOLD = 0.7;

export function parseCsvFile(file) {
  return new Promise((resolve, reject) => {
    window.Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: ({ data, meta }) => resolve({ rows: data, columns: meta.fields || [] }),
      error: reject,
    });
  });
}

function isNumericColumn(rows, col) {
  let numeric = 0, total = 0;
  for (const row of rows) {
    const v = (row[col] ?? '').toString().trim();
    if (!v) continue;
    total++;
    if (!isNaN(parseFloat(v.replace(/,/g, '')))) numeric++;
  }
  return total > 0 && numeric / total >= NUMERIC_THRESHOLD;
}

function toNum(v) {
  const n = parseFloat(String(v).replace(/,/g, ''));
  return isNaN(n) ? null : n;
}

function summarizeNumeric(values) {
  const nums = values.map(toNum).filter(v => v != null);
  if (!nums.length) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / nums.length;
  const variance = nums.reduce((a, b) => a + (b - mean) ** 2, 0) / nums.length;
  return {
    count: nums.length,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    mean: +mean.toFixed(2),
    median: sorted[Math.floor(sorted.length / 2)],
    std: +Math.sqrt(variance).toFixed(2),
    histogram: buildHistogram(nums),
  };
}

function buildHistogram(nums, bins = 12) {
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  if (min === max) return { labels: [String(min)], data: [nums.length] };
  const step = (max - min) / bins;
  const counts = Array(bins).fill(0);
  const labels = [];
  for (let i = 0; i < bins; i++) {
    const lo = min + i * step;
    const hi = lo + step;
    labels.push(`${lo.toFixed(1)}–${hi.toFixed(1)}`);
    nums.forEach(n => {
      if (i === bins - 1 ? n >= lo && n <= hi : n >= lo && n < hi) counts[i]++;
    });
  }
  return { labels, data: counts };
}

function summarizeCategorical(rows, col, topN = 15) {
  const counts = {};
  let missing = 0;
  rows.forEach(row => {
    const v = (row[col] ?? '').toString().trim();
    if (!v) { missing++; return; }
    counts[v] = (counts[v] || 0) + 1;
  });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, topN);
  return {
    unique: Object.keys(counts).length,
    missing,
    top: { labels: sorted.map(d => d[0]), data: sorted.map(d => d[1]) },
  };
}

function correlationMatrix(rows, numericCols) {
  if (numericCols.length < 2) return null;
  const cols = numericCols.slice(0, 8);
  const matrix = cols.map(() => cols.map(() => 0));

  for (let i = 0; i < cols.length; i++) {
    for (let j = 0; j < cols.length; j++) {
      const pairs = rows
        .map(r => [toNum(r[cols[i]]), toNum(r[cols[j]])])
        .filter(([a, b]) => a != null && b != null);
      if (pairs.length < 3) { matrix[i][j] = 0; continue; }
      const xs = pairs.map(p => p[0]);
      const ys = pairs.map(p => p[1]);
      const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
      const my = ys.reduce((a, b) => a + b, 0) / ys.length;
      let num = 0, dx = 0, dy = 0;
      for (let k = 0; k < pairs.length; k++) {
        num += (xs[k] - mx) * (ys[k] - my);
        dx += (xs[k] - mx) ** 2;
        dy += (ys[k] - my) ** 2;
      }
      matrix[i][j] = dx && dy ? +(num / Math.sqrt(dx * dy)).toFixed(2) : 0;
    }
  }
  return { labels: cols, matrix };
}

export function analyzeDataset(rows, columns) {
  const colTypes = {};
  const summaries = {};
  const numericCols = [];

  columns.forEach(col => {
    const numeric = isNumericColumn(rows, col);
    colTypes[col] = numeric ? 'numeric' : 'categorical';
    if (numeric) {
      numericCols.push(col);
      summaries[col] = { type: 'numeric', ...summarizeNumeric(rows.map(r => r[col])) };
    } else {
      summaries[col] = { type: 'categorical', ...summarizeCategorical(rows, col) };
    }
  });

  const missingByCol = columns.map(col => {
    const missing = rows.filter(r => !(r[col] ?? '').toString().trim()).length;
    return { col, missing, pct: Math.round((missing / rows.length) * 100) };
  }).sort((a, b) => b.missing - a.missing);

  const correlation = correlationMatrix(rows, numericCols);

  const numericCharts = numericCols.slice(0, 4).map(col => ({
    col,
    ...summaries[col].histogram,
  }));

  const categoricalCharts = columns
    .filter(c => colTypes[c] === 'categorical')
    .slice(0, 4)
    .map(col => ({ col, ...summaries[col].top }));

  return {
    rowCount: rows.length,
    colCount: columns.length,
    colTypes,
    summaries,
    missingByCol,
    correlation,
    numericCharts,
    categoricalCharts,
    numericCols,
    categoricalCols: columns.filter(c => colTypes[c] === 'categorical'),
  };
}
