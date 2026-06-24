import { normalizeCountry, getRegion } from '../constants/africaRegions';
import { countryCountsToMap } from '../constants/africaMap';

const DECADE_KEYS = ['1950s','1960s','1970s','1980s','1990s','2000s','2010s','2020s'];

const SIZE_BUCKETS = [
  { key: '1–10',       match: (emp) => emp.startsWith('1-10') },
  { key: '11–100',     match: (emp) => emp.startsWith('11-100') },
  { key: '101–500',    match: (emp) => emp.startsWith('101-500') },
  { key: '501–1000',   match: (emp) => emp.startsWith('501-1000') },
  { key: '1000+',      match: (emp) => emp.startsWith('more than 1000') || emp.startsWith('1000+') },
];

export const SIZE_OPTIONS = ['all', ...SIZE_BUCKETS.map(b => b.key)];

export function normalizeEmployeeSize(empRaw) {
  const emp = (empRaw || '').toLowerCase().trim();
  for (const b of SIZE_BUCKETS) {
    if (b.match(emp)) return b.key;
  }
  return null;
}

export function parseRow(row) {
  const country = normalizeCountry(row['Country']);
  if (!country) return null;
  const sector  = (row['Category'] || '').trim();
  const founded = parseFloat(row['Founded']);
  const email   = (row['Email'] || '').trim();
  const hasEmail = email.length > 0 && email.includes('@');

  return {
    name:       (row['Company Name'] || '').trim(),
    country,
    region:     getRegion(country),
    sector,
    address:    (row['Address'] || '').trim(),
    phone:      (row['Phone'] || '').trim(),
    website:    (row['Website'] || '').trim(),
    employees:  (row['Employees'] || '').trim(),
    sizeBucket: normalizeEmployeeSize(row['Employees']),
    founded:    isNaN(founded) ? null : founded,
    expertise:  (row['Area(s) of Expertise'] || '').trim(),
    profileUrl: (row['Profile URL'] || '').trim(),
    email,
    hasEmail,
    hours:      (row['Business Hours'] || '').trim(),
    workingDays:(row['Working Days'] || '').trim(),
  };
}

export function loadRawData(csvUrl) {
  return new Promise((resolve, reject) => {
    window.Papa.parse(csvUrl, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: ({ data }) => {
        try {
          const rows = data
            .map(parseRow)
            .filter(r => r && r.name && r.country);
          resolve(rows);
        } catch (e) { reject(e); }
      },
      error: reject,
    });
  });
}

export function filterRows(rows, { country = 'all', region = 'all', size = 'all', sector = 'all', search = '' } = {}) {
  const q = search.toLowerCase().trim();
  return rows.filter(r => {
    if (region !== 'all' && r.region !== region) return false;
    if (country !== 'all' && r.country !== country) return false;
    if (size !== 'all' && r.sizeBucket !== size) return false;
    if (sector !== 'all' && !r.sector.toLowerCase().includes(sector.toLowerCase())) return false;
    if (q && ![
      r.name, r.country, r.sector, r.email, r.address, r.expertise,
    ].some(f => f.toLowerCase().includes(q))) return false;
    return true;
  });
}

export function computeStats(rows) {
  if (!rows.length) {
    return {
      total: 0, withEmail: 0, emailPct: 0, countryCount: 0,
      topCountry: { name: '—', count: 0 },
      topDecade:  { name: '—', count: 0 },
      charts: {
        regions:   { labels: [], data: [] },
        countries: { labels: [], data: [] },
        sectors:   { labels: [], data: [] },
        decades:   { labels: DECADE_KEYS, data: DECADE_KEYS.map(() => 0) },
        sizes:     { labels: SIZE_BUCKETS.map(b => b.key), data: SIZE_BUCKETS.map(() => 0) },
        email:     { labels: [], data: [] },
        map:       { locations: [], z: [], labels: [] },
      },
    };
  }

  const countryCounts  = {};
  const regionCounts   = {};
  const sectorCounts   = {};
  const decadeCounts   = Object.fromEntries(DECADE_KEYS.map(k => [k, 0]));
  const sizeCounts     = Object.fromEntries(SIZE_BUCKETS.map(b => [b.key, 0]));
  const emailByCountry = {};
  let totalWithEmail   = 0;

  rows.forEach(r => {
    if (r.country) countryCounts[r.country] = (countryCounts[r.country] || 0) + 1;
    if (r.region)  regionCounts[r.region]   = (regionCounts[r.region]   || 0) + 1;
    if (r.sector)  sectorCounts[r.sector]   = (sectorCounts[r.sector]   || 0) + 1;

    if (r.founded != null) {
      const key = (Math.floor(r.founded / 10) * 10) + 's';
      if (decadeCounts[key] !== undefined) decadeCounts[key]++;
    }

    if (r.sizeBucket) sizeCounts[r.sizeBucket]++;

    if (r.hasEmail) totalWithEmail++;
    if (r.country) {
      if (!emailByCountry[r.country]) emailByCountry[r.country] = { total: 0, withEmail: 0 };
      emailByCountry[r.country].total++;
      if (r.hasEmail) emailByCountry[r.country].withEmail++;
    }
  });

  const sortedRegions   = Object.entries(regionCounts).sort((a, b) => b[1] - a[1]);
  const sortedCountries = Object.entries(countryCounts).sort((a, b) => a[1] - b[1]).slice(-12);
  const sortedSectors   = Object.entries(sectorCounts).sort((a, b) => b[1] - a[1]);
  const emailRateEntries = Object.entries(emailByCountry)
    .filter(([, v]) => v.total >= 3)
    .map(([k, v]) => [k, Math.round((v.withEmail / v.total) * 100)])
    .sort((a, b) => b[1] - a[1]).slice(0, 10);

  const topCountry = Object.entries(countryCounts).sort((a, b) => b[1] - a[1])[0] || ['—', 0];
  const topDecade  = Object.entries(decadeCounts).sort((a, b) => b[1] - a[1])[0] || ['—', 0];

  return {
    total: rows.length,
    withEmail: totalWithEmail,
    emailPct: Math.round((totalWithEmail / rows.length) * 100),
    countryCount: Object.keys(countryCounts).length,
    topCountry: { name: topCountry[0], count: topCountry[1] },
    topDecade:  { name: topDecade[0],  count: topDecade[1]  },
    charts: {
      regions:   { labels: sortedRegions.map(d => d[0]),   data: sortedRegions.map(d => d[1])   },
      countries: { labels: sortedCountries.map(d => d[0]), data: sortedCountries.map(d => d[1]) },
      sectors:   { labels: sortedSectors.map(d => d[0]),   data: sortedSectors.map(d => d[1])   },
      decades:   { labels: DECADE_KEYS, data: DECADE_KEYS.map(k => decadeCounts[k]) },
      sizes:     { labels: Object.keys(sizeCounts), data: Object.values(sizeCounts) },
      email:     { labels: emailRateEntries.map(d => d[0]), data: emailRateEntries.map(d => d[1]) },
      map:       countryCountsToMap(countryCounts),
    },
  };
}

export function getUniqueCountries(rows) {
  return [...new Set(rows.map(r => r.country).filter(Boolean))].sort();
}

export function getUniqueRegions(rows) {
  return [...new Set(rows.map(r => r.region).filter(Boolean))].sort();
}

export function getUniqueSectors(rows) {
  return [...new Set(rows.map(r => r.sector).filter(Boolean))].sort();
}

/** @deprecated use loadRawData + computeStats */
export function loadAndProcess(csvUrl) {
  return loadRawData(csvUrl).then(rows => ({
    ...computeStats(rows),
    rows,
  }));
}
