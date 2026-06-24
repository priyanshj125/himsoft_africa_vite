const EXPORT_COLUMNS = [
  ['name', 'Company Name'],
  ['country', 'Country'],
  ['region', 'Region'],
  ['sector', 'Category'],
  ['sizeBucket', 'Employees'],
  ['founded', 'Founded'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['website', 'Website'],
  ['address', 'Address'],
  ['expertise', 'Area(s) of Expertise'],
  ['profileUrl', 'Profile URL'],
  ['hours', 'Business Hours'],
  ['workingDays', 'Working Days'],
];

function escapeCsv(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportRowsToCsv(rows, filename = 'africa-companies.csv') {
  if (!rows.length) return false;

  const header = EXPORT_COLUMNS.map(([, label]) => escapeCsv(label)).join(',');
  const body = rows.map(row =>
    EXPORT_COLUMNS.map(([key]) => escapeCsv(row[key])).join(','),
  ).join('\n');

  const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  return true;
}

export function buildExportFilename(filters) {
  const parts = ['africa-companies'];
  if (filters.region !== 'all') parts.push(filters.region.replace(/\s+/g, '-').toLowerCase());
  if (filters.country !== 'all') parts.push(filters.country.replace(/\s+/g, '-').toLowerCase());
  if (filters.size !== 'all') parts.push(filters.size.replace(/\+/g, 'plus'));
  return `${parts.join('-')}.csv`;
}
