const ENRICHED_KEY = 'himsoft-africa-enriched';

export function loadEnriched() {
  try {
    const raw = localStorage.getItem(ENRICHED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveEnriched(data) {
  try {
    localStorage.setItem(ENRICHED_KEY, JSON.stringify(data));
  } catch { /* quota exceeded */ }
}

export function applyEnriched(rows, enriched) {
  if (!Object.keys(enriched).length) return rows;
  return rows.map(r => {
    const data = enriched[r.profileUrl];
    if (!data) return r;
    const email = data.email || r.email;
    return {
      ...r,
      email,
      phone: data.phone || r.phone,
      hasEmail: email.includes('@'),
      scrapedDescription: data.description,
      scrapedAt: data.scrapedAt,
    };
  });
}
