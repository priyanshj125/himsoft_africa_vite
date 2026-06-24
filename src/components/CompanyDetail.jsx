import React from 'react';

export default function CompanyDetail({ company, onClose, onScrape, scraping }) {
  if (!company) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">{company.name}</h3>
            <p className="modal-sub">
              {company.country} · <span className="tag region">{company.region}</span>
            </p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="modal-body">
          <div className="detail-grid">
            <Detail label="Sector" value={company.sector} />
            <Detail label="Size" value={company.sizeBucket || company.employees} />
            <Detail label="Founded" value={company.founded} />
            <Detail label="Email" value={company.email} highlight={company.hasEmail} />
            <Detail label="Phone" value={company.phone} />
            <Detail label="Website" value={company.website} link />
            <Detail label="Hours" value={company.hours} />
            <Detail label="Working days" value={company.workingDays} />
          </div>

          {company.expertise && (
            <div className="detail-block">
              <span className="detail-label">Expertise</span>
              <p>{company.expertise}</p>
            </div>
          )}

          {company.address && (
            <div className="detail-block">
              <span className="detail-label">Address</span>
              <p>{company.address}</p>
            </div>
          )}

          {company.scrapedDescription && (
            <div className="detail-block scraped">
              <span className="detail-label">Scraped profile</span>
              <p>{company.scrapedDescription}</p>
              {company.scrapedAt && (
                <span className="detail-meta">Updated {new Date(company.scrapedAt).toLocaleString()}</span>
              )}
            </div>
          )}

          {company.profileUrl && (
            <a href={company.profileUrl} target="_blank" rel="noreferrer" className="profile-link">
              View Afrikta profile →
            </a>
          )}
        </div>

        <div className="modal-footer">
          {company.profileUrl && (
            <button className="btn-primary" disabled={scraping} onClick={() => onScrape?.(company)}>
              {scraping ? 'Scraping…' : 'Scrape & enrich'}
            </button>
          )}
          <button className="btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value, link, highlight }) {
  if (!value) return (
    <div className="detail-item">
      <span className="detail-label">{label}</span>
      <span className="detail-value muted">—</span>
    </div>
  );

  const href = link && (value.startsWith('http') ? value : `https://${value}`);

  return (
    <div className="detail-item">
      <span className="detail-label">{label}</span>
      {link ? (
        <a href={href} target="_blank" rel="noreferrer" className="detail-value link">{value}</a>
      ) : (
        <span className={`detail-value${highlight ? ' highlight' : ''}`}>{value}</span>
      )}
    </div>
  );
}
