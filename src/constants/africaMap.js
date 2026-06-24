/** ISO-3166 alpha-3 codes for African countries in the dataset. */
export const COUNTRY_ISO = {
  Algeria: 'DZA', Angola: 'AGO', Benin: 'BEN', Botswana: 'BWA',
  'Burkina Faso': 'BFA', Burundi: 'BDI', Cameroon: 'CMR', Chad: 'TCD',
  DRC: 'COD', Egypt: 'EGY', Ethiopia: 'ETH', Gabon: 'GAB',
  Gambia: 'GMB', Ghana: 'GHA', Guinea: 'GIN', 'Ivory Coast': 'CIV',
  Kenya: 'KEN', Lesotho: 'LSO', Liberia: 'LBR', Madagascar: 'MDG',
  Malawi: 'MWI', Mali: 'MLI', Mauritius: 'MUS', Morocco: 'MAR',
  Mozambique: 'MOZ', Namibia: 'NAM', Nigeria: 'NGA', Rwanda: 'RWA',
  Senegal: 'SEN', Seychelles: 'SYC', 'Sierra Leone': 'SLE',
  'South Africa': 'ZAF', Sudan: 'SDN', Tanzania: 'TZA', Togo: 'TGO',
  Tunisia: 'TUN', Uganda: 'UGA', Zambia: 'ZMB', Zimbabwe: 'ZWE',
};

export function countryCountsToMap(countryCounts) {
  const locations = [];
  const z = [];
  const labels = [];

  for (const [country, count] of Object.entries(countryCounts)) {
    const iso = COUNTRY_ISO[country];
    if (!iso) continue;
    locations.push(iso);
    z.push(count);
    labels.push(country);
  }

  return { locations, z, labels };
}
