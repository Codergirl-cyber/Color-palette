import { useState } from 'react'

const CASE_STUDIES = [
  {
    index: '01',
    discipline: 'Design System',
    title: 'Civic Almanac',
    summary: 'Editorial web typography and multi-surface token architecture for municipal archives.',
    deliverables: 'Tokens · Component Library',
    year: '2025',
  },
  {
    index: '02',
    discipline: 'Product UI',
    title: 'Ledger Studio',
    summary: 'High-contrast bookkeeping workspace designed for keyboard-first monthly reconciliation.',
    deliverables: 'Product Design · IA',
    year: '2024',
  },
  {
    index: '03',
    discipline: 'Brand & Web',
    title: 'Solstice Botanicals',
    summary: 'Packaging hierarchy and storefront direction for small-batch apothecary formulations.',
    deliverables: 'Art Direction · Storefront',
    year: '2024',
  },
]

const SKILLS = [
  'Design Systems & Tokens',
  'Editorial Typography',
  'Web Product Interfaces',
  'Accessibility & WCAG Audits',
]

export function PortfolioPreview() {
  const [selectedCase, setSelectedCase] = useState(0)

  return (
    <div className="pv-shell pv-portfolio">
      <header className="pv-topbar">
        <span className="pv-wordmark">mira okafor<span className="pv-dot">.</span></span>
        <nav className="pv-nav" aria-label="Portfolio navigation">
          {['Work', 'Capabilities', 'Contact'].map((label, index) => (
            <button
              key={label}
              type="button"
              className={`pv-nav-btn${selectedCase === index ? ' is-active' : ''}`}
              onClick={() => setSelectedCase(index)}
            >
              {label}
            </button>
          ))}
        </nav>
        <span className="pv-availability">
          <i aria-hidden="true" /> Available Q2
        </span>
      </header>

      <section className="pv-portfolio-intro">
        <div className="pv-portfolio-intro-main">
          <span className="pv-kicker">Independent Product &amp; Editorial Designer</span>
          <h3>Interfaces shaped with clarity, rhythm, and restraint.</h3>
          <p className="pv-lead">
            Partnering with climate, publishing, and developer tool teams to turn complex workflows into calm software.
          </p>
          <div className="pv-btn-row">
            <button type="button" className="pv-btn pv-btn-primary">
              Start a project <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="pv-btn pv-btn-secondary">
              Read case notes
            </button>
          </div>
        </div>

        <aside className="pv-card pv-portfolio-bio">
          <span className="pv-card-eyebrow">PRACTICE</span>
          <dl className="pv-dl">
            <div>
              <dt>Based in</dt>
              <dd>Toronto · Remote</dd>
            </div>
            <div>
              <dt>Experience</dt>
              <dd>7 years</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>Systems &amp; Editorial UI</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className="pv-portfolio-work" aria-label="Selected projects">
        <div className="pv-section-head">
          <h4>Selected work</h4>
          <span>2024 — 2025</span>
        </div>
        <div className="pv-project-list">
          {CASE_STUDIES.map((project, index) => (
            <article
              key={project.index}
              className={`pv-project-row${selectedCase === index ? ' is-selected' : ''}`}
            >
              <span className="pv-project-index">{project.index}</span>
              <div className="pv-project-info">
                <span className="pv-card-eyebrow">{project.discipline}</span>
                <h5>{project.title}</h5>
                <p>{project.summary}</p>
              </div>
              <div className="pv-project-meta">
                <span>{project.deliverables}</span>
                <strong>{project.year}</strong>
              </div>
              <button
                type="button"
                className="pv-btn pv-btn-ghost pv-btn-sm"
                onClick={() => setSelectedCase(index)}
              >
                Inspect
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="pv-portfolio-footer-grid">
        <div className="pv-card">
          <span className="pv-card-eyebrow">CAPABILITIES</span>
          <ul className="pv-skill-list">
            {SKILLS.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>
        <div className="pv-card pv-contact-card">
          <span className="pv-card-eyebrow">CONTACT</span>
          <h5>Planning a new product or design system?</h5>
          <p>Share scope and timeline at hello@mira-okafor.design.</p>
          <button type="button" className="pv-btn pv-btn-secondary pv-btn-sm">
            Copy email
          </button>
        </div>
      </section>
    </div>
  )
}
