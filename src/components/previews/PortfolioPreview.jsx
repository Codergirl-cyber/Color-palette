import { useState } from 'react'

const CASE_STUDIES = [
  {
    index: '01',
    discipline: 'Design System',
    title: 'Civic Almanac',
    summary: 'Typography and design tokens for a city archive website.',
    deliverables: 'Design tokens · Component library',
    year: '2026',
  },
  {
    index: '02',
    discipline: 'Product UI',
    title: 'Ledger Studio',
    summary: 'A keyboard-friendly bookkeeping app for monthly reconciliation.',
    deliverables: 'Product design · Information architecture',
    year: '2025',
  },
  {
    index: '03',
    discipline: 'Brand & Web',
    title: 'Solstice Botanicals',
    summary: 'Packaging and online store design for a small skincare brand.',
    deliverables: 'Art direction · Online store',
    year: '2025',
  },
]

const SKILLS = [
  'Design systems',
  'Typography',
  'Web app interfaces',
  'Accessibility audits',
]

export function PortfolioPreview() {
  const [selectedCase, setSelectedCase] = useState(0)

  return (
    <div className="pv-shell pv-portfolio">
      <header className="pv-topbar">
        <span className="pv-wordmark">mira okafor<span className="pv-dot">.</span></span>
        <nav className="pv-nav" aria-label="Portfolio navigation">
          {['Work', 'Skills', 'Contact'].map((label, index) => (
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
          <i aria-hidden="true" /> Available from Q2 2027
        </span>
      </header>

      <section className="pv-portfolio-intro">
        <div className="pv-portfolio-intro-main">
          <span className="pv-kicker">Freelance product designer</span>
          <h3>I design clear, calm software.</h3>
          <p className="pv-lead">
            I work with climate, publishing and developer-tool teams to simplify complex workflows.
          </p>
          <div className="pv-btn-row">
            <button type="button" className="pv-btn pv-btn-primary">
              Start a project <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="pv-btn pv-btn-secondary">
              See case studies
            </button>
          </div>
        </div>

        <aside className="pv-card pv-portfolio-bio">
          <span className="pv-card-eyebrow">About</span>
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
              <dd>Design systems, editorial UI</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className="pv-portfolio-work" aria-label="Selected projects">
        <div className="pv-section-head">
          <h4>Selected work</h4>
          <span>2025 – 2026</span>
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
                View
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="pv-portfolio-footer-grid">
        <div className="pv-card">
          <span className="pv-card-eyebrow">Skills</span>
          <ul className="pv-skill-list">
            {SKILLS.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>
        <div className="pv-card pv-contact-card">
          <span className="pv-card-eyebrow">Contact</span>
          <h5>Have a project in mind?</h5>
          <p>Email hello@mira-okafor.design with your scope and timeline.</p>
          <button type="button" className="pv-btn pv-btn-secondary pv-btn-sm">
            Copy email
          </button>
        </div>
      </section>
    </div>
  )
}

export default PortfolioPreview