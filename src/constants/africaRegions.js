/** Valid African countries in the dataset + regional grouping. */
export const AFRICA_REGIONS = {
  'North Africa':   ['Algeria', 'Egypt', 'Libya', 'Morocco', 'Sudan', 'Tunisia'],
  'West Africa':    ['Benin', 'Burkina Faso', 'Cape Verde', 'Gambia', 'Ghana', 'Guinea', 'Ivory Coast', 'Liberia', 'Mali', 'Mauritania', 'Niger', 'Nigeria', 'Senegal', 'Sierra Leone', 'Togo'],
  'East Africa':    ['Burundi', 'Comoros', 'Djibouti', 'Eritrea', 'Ethiopia', 'Kenya', 'Madagascar', 'Malawi', 'Mauritius', 'Mozambique', 'Rwanda', 'Seychelles', 'Somalia', 'Tanzania', 'Uganda', 'Zambia', 'Zimbabwe'],
  'Central Africa': ['Angola', 'Cameroon', 'Chad', 'DRC', 'Gabon', 'Central African Republic', 'Congo', 'Equatorial Guinea'],
  'Southern Africa':['Botswana', 'Eswatini', 'Lesotho', 'Namibia', 'South Africa'],
};

export const ALL_AFRICAN_COUNTRIES = Object.values(AFRICA_REGIONS).flat();

const ALIASES = {
  'Côte d\'Ivoire': 'Ivory Coast',
  'Cote d\'Ivoire': 'Ivory Coast',
  'Democratic Republic of Congo': 'DRC',
  'Democratic Republic of the Congo': 'DRC',
  'Congo (DRC)': 'DRC',
  'Congo-Kinshasa': 'DRC',
};

export function normalizeCountry(raw) {
  const c = (raw || '').trim();
  if (!c || c.length > 40) return null;
  if (/[<>{}\/\\]|script|document\.|var |addy|mailto|@|<!--/.test(c)) return null;
  if (ALIASES[c]) return ALIASES[c];
  if (ALL_AFRICAN_COUNTRIES.includes(c)) return c;
  return null;
}

export function getRegion(country) {
  for (const [region, list] of Object.entries(AFRICA_REGIONS)) {
    if (list.includes(country)) return region;
  }
  return 'Other';
}

export function getCountriesByRegion(rows) {
  const present = new Set(rows.map(r => r.country));
  const grouped = {};
  for (const [region, list] of Object.entries(AFRICA_REGIONS)) {
    const countries = list.filter(c => present.has(c)).sort();
    if (countries.length) grouped[region] = countries;
  }
  return grouped;
}

export const REGION_OPTIONS = ['all', ...Object.keys(AFRICA_REGIONS)];
