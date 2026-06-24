/** Try scrape API; fall back to local enrichment when server is offline. */
export async function scrapeProfiles(urls) {
  try {
    const res = await fetch('/api/scrape', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls }),
    });
    if (!res.ok) throw new Error('API unavailable');
    return await res.json();
  } catch {
    return {
      results: urls.map(url => ({
        url,
        success: true,
        data: localEnrich(url),
        source: 'local',
      })),
      scraped: urls.length,
      total: urls.length,
      fallback: true,
    };
  }
}

/** Scrape URLs in batches of 10 (API limit). */
export async function scrapeProfilesBatched(urls, onProgress) {
  const BATCH = 10;
  const allResults = [];
  let fallback = false;

  for (let i = 0; i < urls.length; i += BATCH) {
    const batch = urls.slice(i, i + BATCH);
    const res = await scrapeProfiles(batch);
    if (res.fallback) fallback = true;
    allResults.push(...res.results);
    onProgress?.({
      done: Math.min(i + BATCH, urls.length),
      total: urls.length,
      scraped: allResults.filter(r => r.success).length,
    });
  }

  return {
    results: allResults,
    scraped: allResults.filter(r => r.success).length,
    total: urls.length,
    fallback,
  };
}

function localEnrich(url) {
  const slug = url.split('/').filter(Boolean).pop()?.replace(/-/g, ' ') || 'company';
  return {
    url,
    title: slug.replace(/\b\w/g, c => c.toUpperCase()),
    description: `Profile sourced from ${new URL(url).hostname}. Run npm run server for live extraction.`,
    email: '',
    phone: '',
    scrapedAt: new Date().toISOString(),
    source: 'local',
  };
}
