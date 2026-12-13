import { useState } from 'react'
import { getContrastRatio } from '../utils/color/contrast.js'

const CONTEXT_TEMPLATES = Object.freeze({
  'landing-page': {
    domain: 'fieldwork.studio',
    wordmark: 'fieldwork',
    navItems: ['Overview', 'Features', 'Pricing'],
    kicker: 'Calm workspace software',
    headline: 'Make room for thoughtful work.',
    body: 'Organize releases, design notes, and team decisions in one quiet place built for small product teams.',
    primaryCta: 'Start free trial',
    secondaryCta: 'Watch walkthrough',
    asideLabel: 'RELEASE 04',
    asideTitle: 'Weekly cadence',
    asideMetric: '98.4%',
    asideNote: 'On-time handoffs across 12 active projects',
    sectionTitle: 'Built for steady momentum',
    cards: [
      {
        tag: 'Planning',
        title: 'Focused roadmaps',
        body: 'Group milestones by outcome rather than noisy status columns.',
        meta: '3 active cycles',
      },
      {
        tag: 'Reviews',
        title: 'Clear design critique',
        body: 'Keep feedback anchored next to live tokens and layout decisions.',
        meta: '14 resolved notes',
      },
      {
        tag: 'Handoff',
        title: 'Shared token export',
        body: 'Publish color and type scales directly into your repository.',
        meta: 'CSS ready',
      },
    ],
  },
  'saas-dashboard': {
    domain: 'app.northstar.io',
    wordmark: 'northstar',
    navItems: ['Overview', 'Usage', 'Billing'],
    kicker: 'Workspace telemetry',
    headline: 'System health across active regions.',
    body: 'Track request latency, error budgets, and team deployments with compact tabular readouts.',
    primaryCta: 'Deploy release',
    secondaryCta: 'Export CSV',
    asideLabel: 'LIVE CLUSTER',
    asideTitle: 'p95 Response',
    asideMetric: '142 ms',
    asideNote: '24,810 requests/min · 0 critical alerts',
    sectionTitle: 'Service breakdown',
    cards: [
      {
        tag: 'API Edge',
        title: '99.98% uptime',
        body: 'Median latency held steady across US-East and EU-West nodes.',
        meta: '+0.04% vs last week',
      },
      {
        tag: 'Queue',
        title: '1,240 jobs/min',
        body: 'Background workers processing webhook batches within SLA.',
        meta: '0.3s avg wait',
      },
      {
        tag: 'Storage',
        title: '64.2 GB used',
        body: 'Snapshot retention verified with automated daily integrity checks.',
        meta: '35.8 GB free',
      },
    ],
  },
  portfolio: {
    domain: 'mira-okafor.design',
    wordmark: 'mira',
    navItems: ['Work', 'About', 'Contact'],
    kicker: 'Product & editorial design',
    headline: 'Interfaces shaped with restraint and clarity.',
    body: 'Independent designer partnering with climate, publishing, and developer tool teams since 2019.',
    primaryCta: 'View selected work',
    secondaryCta: 'Read case notes',
    asideLabel: 'CASE STUDY 02',
    asideTitle: 'Archive Press',
    asideMetric: '2025',
    asideNote: 'Design system, web typography & reader experience',
    sectionTitle: 'Selected projects',
    cards: [
      {
        tag: 'Identity',
        title: 'Solstice Botanicals',
        body: 'Packaging typography and tactile digital storefront architecture.',
        meta: 'Art direction',
      },
      {
        tag: 'Web App',
        title: 'Ledger Studio',
        body: 'High-contrast workspace interface for independent bookkeepers.',
        meta: 'Product design',
      },
      {
        tag: 'Editorial',
        title: 'Civic Almanac',
        body: 'Long-form reading system with fluid type and footnote margins.',
        meta: 'Design system',
      },
    ],
  },
  blog: {
    domain: 'marginnotes.press',
    wordmark: 'margin',
    navItems: ['Essays', 'Issues', 'Subscribe'],
    kicker: 'Issue 18 · Craft & Code',
    headline: 'Why readable defaults outlast visual trends.',
    body: 'Notes on line measure, tonal surface hierarchy, and designing software people read every day.',
    primaryCta: 'Read the essay',
    secondaryCta: 'Browse archive',
    asideLabel: 'FEATURED ISSUE',
    asideTitle: '8 min read',
    asideMetric: '65ch',
    asideNote: 'Recommended long-form measure at 1rem body size',
    sectionTitle: 'Recent dispatches',
    cards: [
      {
        tag: 'Typography',
        title: 'Setting comfortable rhythm',
        body: 'Balancing line height, weight contrast, and section pacing.',
        meta: 'Dec 08 · 6 min',
      },
      {
        tag: 'Color',
        title: 'Beyond flat grays',
        body: 'Using subtle hue-tinted surfaces to separate cards cleanly.',
        meta: 'Nov 24 · 5 min',
      },
      {
        tag: 'Systems',
        title: 'Tokens that stay small',
        body: 'Why eight semantic color roles cover most interface states.',
        meta: 'Nov 11 · 7 min',
      },
    ],
  },
  ecommerce: {
    domain: 'kilnandloom.shop',
    wordmark: 'kiln&loom',
    navItems: ['Objects', 'Materials', 'Cart (2)'],
    kicker: 'Autumn table collection',
    headline: 'Everyday stoneware made in small batches.',
    body: 'Wheel-thrown vessels finished in matte mineral glazes for kitchen, desk, and dining table.',
    primaryCta: 'Shop collection',
    secondaryCta: 'View care guide',
    asideLabel: 'IN STOCK',
    asideTitle: 'Pouring carafe',
    asideMetric: '$68',
    asideNote: 'Raw stoneware clay · 750 ml capacity',
    sectionTitle: 'Featured pieces',
    cards: [
      {
        tag: 'Tableware',
        title: 'Fluted espresso cup',
        body: 'Thick-walled ceramic retains heat with an unglazed foot ring.',
        meta: '$34 · 3 finishes',
      },
      {
        tag: 'Serving',
        title: 'Low stoneware bowl',
        body: 'Wide shallow profile sized for shared greens or fruit.',
        meta: '$56 · 24 cm',
      },
      {
        tag: 'Desk',
        title: 'Weighted pen tray',
        body: 'Milled ash and matte glaze keep everyday tools within reach.',
        meta: '$42 · Limited run',
      },
    ],
  },
  'student-project': {
    domain: 'studyhub.local',
    wordmark: 'studyhub',
    navItems: ['Modules', 'Notes', 'Project'],
    kicker: 'CS 310 · Capstone Demo',
    headline: 'Interactive climate data explorer for local rivers.',
    body: 'A clear three-tier interface comparing watershed measurements, field logs, and seasonal charts.',
    primaryCta: 'Open dataset',
    secondaryCta: 'Read methodology',
    asideLabel: 'LAB SUMMARY',
    asideTitle: 'Stations logged',
    asideMetric: '42',
    asideNote: 'Spring–Autumn field samples · verified CSV',
    sectionTitle: 'Project sections',
    cards: [
      {
        tag: 'Module 01',
        title: 'Watershed map',
        body: 'Filter monitoring stations by elevation and stream flow.',
        meta: '12 stations',
      },
      {
        tag: 'Module 02',
        title: 'Sensor trends',
        body: 'Compare monthly dissolved oxygen and water temperature.',
        meta: '2022–2026',
      },
      {
        tag: 'Module 03',
        title: 'Team write-up',
        body: 'Citations, assumptions, and reproducible notebook links.',
        meta: 'PDF + Repo',
      },
    ],
  },
})

function pickReadableInk(backgroundHex, preferredCandidates) {
  let best = preferredCandidates[0]
  let bestRatio = 0
  for (const candidate of preferredCandidates) {
    const ratio = getContrastRatio(candidate, backgroundHex)
    if (ratio >= 4.5) return candidate
    if (ratio > bestRatio) {
      bestRatio = ratio
      best = candidate
    }
  }
  return best
}

export function WebsitePreview({
  palette,
  designContext,
  mood,
  schemeLabel,
  pairing,
  classification,
}) {
  const [activeNavIndex, setActiveNavIndex] = useState(0)
  const [activeAction, setActiveAction] = useState('primary')

  const template = CONTEXT_TEMPLATES[designContext] ?? CONTEXT_TEMPLATES['landing-page']

  const primaryInk = pickReadableInk(palette.primary.hex, [
    palette.background.hex,
    palette.text.hex,
    '#FFFFFF',
    '#111614',
  ])
  const secondaryInk = pickReadableInk(palette.secondary.hex, [
    palette.text.hex,
    palette.background.hex,
    '#111614',
    '#FFFFFF',
  ])
  const accentInk = pickReadableInk(palette.accent.hex, [
    palette.background.hex,
    palette.text.hex,
    '#FFFFFF',
    '#111614',
  ])

  const previewStyle = {
    '--preview-ink': palette.text.hex,
    '--preview-primary': palette.primary.hex,
    '--preview-primary-ink': primaryInk,
    '--preview-soft': palette.secondary.hex,
    '--preview-soft-ink': secondaryInk,
    '--preview-warm': palette.accent.hex,
    '--preview-warm-ink': accentInk,
    '--preview-paper': palette.background.hex,
    '--preview-surface': palette.surface.hex,
    '--preview-muted': palette.mutedText.hex,
    '--preview-border': palette.border.hex,
  }

  return (
    <div className="preview-frame" style={previewStyle}>
      <div className="preview-browser">
        <div className="browser-dots" aria-hidden="true"><i /><i /><i /></div>
        <span className="browser-address">{template.domain}</span>
        <span className="browser-meta">
          {pairing ? `${pairing.headingFont} + ${pairing.bodyFont}` : 'Fallback type'}
        </span>
      </div>

      <div className="preview-site">
        <header className="preview-nav">
          <span className="preview-wordmark">
            {template.wordmark}<span>.</span>
          </span>
          <nav className="preview-nav-links" aria-label="Preview website navigation">
            {template.navItems.map((item, index) => (
              <button
                key={item}
                type="button"
                className={`preview-nav-link${activeNavIndex === index ? ' is-active' : ''}`}
                onClick={() => setActiveNavIndex(index)}
                aria-pressed={activeNavIndex === index}
              >
                {item}
              </button>
            ))}
          </nav>
        </header>

        <div className="preview-content">
          <div className="preview-copy">
            <span className="preview-kicker">{template.kicker}</span>
            <h3>{template.headline}</h3>
            <p>{template.body}</p>
            <div className="preview-actions">
              <button
                type="button"
                className={`preview-button preview-button-primary${activeAction === 'primary' ? ' is-selected' : ''}`}
                onClick={() => setActiveAction('primary')}
              >
                <span>{template.primaryCta}</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className={`preview-button preview-button-secondary${activeAction === 'secondary' ? ' is-selected' : ''}`}
                onClick={() => setActiveAction('secondary')}
              >
                {template.secondaryCta}
              </button>
            </div>
          </div>

          <aside className="preview-aside" aria-label="Preview summary card">
            <div className="preview-aside-top">
              <span className="preview-aside-badge">{template.asideLabel}</span>
              <span className="preview-aside-context">{designContext.replace(/-/g, ' ')}</span>
            </div>
            <div className="preview-aside-metric">{template.asideMetric}</div>
            <strong className="preview-aside-title">{template.asideTitle}</strong>
            <p className="preview-aside-note">{template.asideNote}</p>
            <div className="preview-swatch-strip" aria-hidden="true">
              <span style={{ background: 'var(--preview-primary)' }} title="Primary" />
              <span style={{ background: 'var(--preview-soft)' }} title="Secondary" />
              <span style={{ background: 'var(--preview-warm)' }} title="Accent" />
            </div>
          </aside>
        </div>

        <section className="preview-cards-section" aria-label={template.sectionTitle}>
          <div className="preview-cards-header">
            <h4>{template.sectionTitle}</h4>
            <span>{template.navItems[activeNavIndex]} · {classification?.detailedClassification ?? 'Fallback stacks'}</span>
          </div>
          <div className="preview-cards-grid">
            {template.cards.map((card, index) => (
              <article
                className={`preview-item-card${activeNavIndex === index ? ' is-highlighted' : ''}`}
                key={card.title}
              >
                <span className="preview-card-tag">{card.tag}</span>
                <h5>{card.title}</h5>
                <p>{card.body}</p>
                <span className="preview-card-meta">{card.meta}</span>
              </article>
            ))}
          </div>
        </section>

        <div className="preview-footer">
          <span>{mood} · {schemeLabel} · {designContext.replace(/-/g, ' ')}</span>
          <span>Primary {palette.primary.hex} · Secondary {palette.secondary.hex} · Accent {palette.accent.hex}</span>
        </div>
      </div>
    </div>
  )
}
