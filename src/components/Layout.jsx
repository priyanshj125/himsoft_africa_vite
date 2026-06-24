import React, { useEffect, useState } from 'react';

export default function Layout({ page, onNavigate, pages, meta, children }) {
  const [scrapeOnline, setScrapeOnline] = useState(null);

  useEffect(() => {
    fetch('/api/health')
      .then(r => r.ok ? setScrapeOnline(true) : setScrapeOnline(false))
      .catch(() => setScrapeOnline(false));
  }, []);

  return (
    <div className="dash">
      <header className="topbar">
        <div className="brand">
          <div className="logo-wrap">
            <img className="logo-img" src="/logo.png" alt="Himsoft Solution" />
          </div>
          <div className="brand-text">
            <span className="brand-name">Himsoft Solution</span>
            <span className="brand-sub">Africa Business Intelligence · Companies &amp; EDA</span>
          </div>
        </div>
        <div className="topbar-meta">
          {scrapeOnline !== null && (
            <span className={`pill scrape-pill${scrapeOnline ? ' online' : ' offline'}`}>
              {scrapeOnline ? '● Scrape API live' : '○ Scrape offline'}
            </span>
          )}
          {meta && <span className="pill">{meta}</span>}
        </div>
      </header>

      <nav className="main-nav" aria-label="Main navigation">
        {Object.entries(pages).map(([key, { label }]) => (
          <button
            key={key}
            className={`nav-link${page === key ? ' active' : ''}`}
            onClick={() => onNavigate(key)}
            aria-current={page === key ? 'page' : undefined}
          >
            {label}
          </button>
        ))}
      </nav>

      {children}

      <footer className="footer">
        Built by Himsoft Solution &nbsp;·&nbsp; Africa Business Intelligence Platform
      </footer>
    </div>
  );
}
