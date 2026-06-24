import { createServer } from 'http';

const PORT = process.env.PORT || 3001;

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; HimsoftBot/1.0)',
  Accept: 'text/html,application/xhtml+xml',
};

function extractMeta(html, property) {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
    'i',
  );
  return html.match(re)?.[1]?.trim() || '';
}

function extractTag(html, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  return html.match(re)?.[1]?.replace(/<[^>]+>/g, '').trim() || '';
}

async function scrapeProfile(url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();

  const title = extractTag(html, 'h1')
    || extractMeta(html, 'og:title')
    || extractTag(html, 'title');

  const description = extractMeta(html, 'description')
    || extractMeta(html, 'og:description');

  const email = html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] || '';
  const phone = html.match(/\+?\d[\d\s\-()]{7,}\d/)?.[0]?.trim() || '';

  return {
    url,
    title: title.slice(0, 200),
    description: description.slice(0, 500),
    email,
    phone,
    scrapedAt: new Date().toISOString(),
  };
}

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  if (req.url === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, { status: 'ok' });
    return;
  }

  if (req.url === '/api/scrape' && req.method === 'POST') {
    try {
      const { urls } = await readBody(req);
      if (!Array.isArray(urls) || !urls.length) {
        sendJson(res, 400, { error: 'urls array required' });
        return;
      }

      const limited = urls.slice(0, 10);
      const results = [];

      for (const url of limited) {
        try {
          if (!url.startsWith('http')) throw new Error('Invalid URL');
          const data = await scrapeProfile(url);
          results.push({ url, success: true, data });
        } catch (e) {
          results.push({ url, success: false, error: e.message });
        }
      }

      sendJson(res, 200, {
        results,
        scraped: results.filter(r => r.success).length,
        total: limited.length,
      });
    } catch (e) {
      sendJson(res, 500, { error: e.message });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
}).listen(PORT, () => {
  console.log(`Scrape API running on http://localhost:${PORT}`);
});
