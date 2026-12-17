import { Fragment } from 'react';

const BASE = import.meta.env.BASE_URL;

function PhoneIcon() {
  return (
    <svg className="phone-icon" viewBox="0 0 96 96" aria-hidden="true">
      <path d="M 39.2 29.2 C 40 28.4 40.5 27.3 40.5 26.1 C 40.5 24.9 40 23.8 39.2 23 L 25.4 9.3 C 24.6 8.5 23.5 8 22.4 8 C 21.3 8 20.1 8.5 19.3 9.3 L 17.8 10.8 L 37.7 30.7 L 39.2 29.2 Z" />
      <path d="M 59.3 64.5 C 58.9 64.9 58.3 65.1 57.8 65.1 C 57.3 65.1 56.7 64.9 56.3 64.5 L 31.5 39.8 C 31.1 39.4 30.9 38.8 30.9 38.3 C 30.9 37.8 31.1 37.2 31.5 36.8 L 34.6 33.8 L 14.7 13.9 C 13.4 15.2 12.2 16.4 11.4 17.2 C 9.4 19.1 8.2 21.6 8.1 24.3 C 7.8 28.8 8.9 33.1 10.4 37.3 C 12 41 14.1 44.5 16.4 47.8 C 24.6 60.1 34.9 70.8 46.9 79.3 C 48.9 80.8 51 82.1 53.2 83.3 C 58.2 85.8 63.5 87.6 69.2 88 C 73 88.3 76.8 86.8 79.4 84 L 82.1 81.3 L 62.3 61.4 L 59.3 64.5 Z" />
      <path d="M 86.7 70.6 L 72.9 56.8 C 72.1 56 71 55.5 69.8 55.5 C 68.6 55.5 67.5 56 66.7 56.8 L 65.2 58.4 L 85.1 78.3 L 86.6 76.8 C 87.4 76 87.9 74.9 87.9 73.7 C 87.9 72.5 87.5 71.4 86.7 70.6 Z" />
    </svg>
  );
}

function naOr(text) {
  return text === 'NA' ? <span className="na-val">NA</span> : text;
}

function SocialRow({ label, url }) {
  const isHttp = url && /^https?:\/\//i.test(url);

  return (
    <div className="social-row">
      <strong>{label}:</strong>{' '}
      {url ? (
        isHttp ? (
          <a href={url} target="_blank" rel="noopener noreferrer">
            {url}
          </a>
        ) : (
          <span>{url}</span>
        )
      ) : (
        <span className="na-val">NA</span>
      )}
    </div>
  );
}

function websiteHref(website) {
  if (!website) return null;
  if (/^https?:\/\//i.test(website)) return website;
  // Skip emails / free text; only link domain-like values
  if (/\s/.test(website) || website.includes('@')) return null;
  if (/^www\./i.test(website) || /^[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(website)) {
    return `https://${website.replace(/^\/+/, '')}`;
  }
  return null;
}

export default function DirectoryPage({ delegate, pageNumber, dayLabel }) {
  const hasPhone = delegate.phone && delegate.phone !== 'NA';
  const hasEmail = delegate.email && delegate.email !== 'NA';
  const website = delegate.website || null;
  const websiteLink = websiteHref(website);

  return (
    <div className="page-group">
    <div className="page-label">{dayLabel} · Page {pageNumber}</div>
    <article className="page" id={delegate.id} aria-label={`${dayLabel} Page ${pageNumber}: ${delegate.name}`}>
      <img className="page-watermark" src={`${BASE}assets/image7.png`} alt="" />

      <section className="hero">
        <img className="banner-graphic" src={`${BASE}assets/image4.png`} alt="Navig8 Header Banner" />

        {delegate.photo && (
          <div className={`portrait-wrap${delegate.needsFrame ? ' portrait-wrap--framed' : ''}`}>
            {delegate.needsFrame ? (
              <>
                <img className="portrait-photo" src={delegate.photo} alt={delegate.name} />
                <img
                  className="portrait-frame"
                  src={`${BASE}assets/image-frame.png`}
                  alt=""
                  aria-hidden="true"
                />
              </>
            ) : (
              <img src={delegate.photo} alt={delegate.name} />
            )}
          </div>
        )}

        <div className="identity-ribbon">
          <div className="identity-role">{naOr(delegate.role)}</div>
          <div className="identity-name">{naOr(delegate.name)}</div>
        </div>

        <div className="identity-below">
          <div className="identity-company">{naOr(delegate.company)}</div>
          {hasPhone ? (
            <a className="identity-phone" href={`tel:${delegate.phone}`}>
              <PhoneIcon />
              <span>{delegate.phone}</span>
            </a>
          ) : (
            <div className="identity-phone">
              <PhoneIcon />
              <span className="na-val">NA</span>
            </div>
          )}
        </div>
      </section>

      <section className="content">
        <div className="contact-block">
          <div className="contact-primary">
            <div>
              {hasEmail ? (
                <a href={`mailto:${delegate.email}`}>{delegate.email}</a>
              ) : (
                <span className="na-val">NA</span>
              )}
            </div>
            {website && (
              <div className="website-row">
                {websiteLink ? (
                  <a href={websiteLink} target="_blank" rel="noopener noreferrer">
                    {website}
                  </a>
                ) : (
                  <span>{website}</span>
                )}
              </div>
            )}
          </div>

          <div className="social-list">
            <SocialRow label="Personal Instagram" url={delegate.socials.personalInstagram} />
            <SocialRow label="Company Instagram" url={delegate.socials.companyInstagram} />
            <SocialRow label="Personal LinkedIn" url={delegate.socials.personalLinkedIn} />
            <SocialRow label="Company LinkedIn" url={delegate.socials.companyLinkedIn} />
          </div>
        </div>

        <div className="section-group">
          <div className="cyan-bar bar-projects">2026 Projects</div>
          <div className="section-value">{delegate.projects2026}</div>
        </div>

        <div className="two-col-row">
          <div className="col-left">
            <div className="cyan-bar bar-type">Type of Projects</div>
            <div className="section-value">{delegate.typeOfProjects}</div>
          </div>

          <div className="col-right">
            <div className="cyan-bar bar-period">Procurement Period</div>
            <div className={`section-value${delegate.procurementPeriod === 'NA' ? '' : ' bold-val'}`}>
            {naOr(delegate.procurementPeriod)}
          </div>
          </div>
        </div>

        <div className="section-group">
          <div className="cyan-bar bar-products">Product Requirements</div>
          <div className={`products-text${delegate.denseProducts ? ' dense' : ''}`}>
            {delegate.productGroups.length > 0 ? (
              delegate.productGroups.map((group, idx) => (
                <Fragment key={idx}>
                  {idx > 0 && <span className="pipe"> | </span>}
                  {group}
                </Fragment>
              ))
            ) : (
              <span className="na-val">NA</span>
            )}
          </div>
        </div>
      </section>

      <footer className="page-footer">
        <img src={`${BASE}assets/image8.png`} alt="www.showgrrid.com — Showgrid Signature Connection" />
      </footer>
    </article>
    </div>
  );
}
