import { useMemo, useState } from 'react'
import presets from './data/presets.json'
import { generatePalette } from './utils/color/index.js'
import './App.css'

const schemeLabels = {
  analogous: 'Analogous',
  complementary: 'Complementary',
  triadic: 'Triadic',
  'split-complementary': 'Split-complementary',
  'tetradic-square': 'Tetradic square',
  'tetradic-rectangle': 'Tetradic rectangle',
}

const roleLabels = {
  background: 'Background',
  surface: 'Surface',
  primary: 'Primary',
  secondary: 'Secondary',
  accent: 'Accent',
  text: 'Text',
  mutedText: 'Muted text',
  border: 'Border',
}

const pairings = [
  { heading: 'Playfair Display', body: 'DM Sans', style: 'Expressive & balanced' },
  { heading: 'Space Grotesk', body: 'Source Sans 3', style: 'Sharp & considered' },
  { heading: 'Lora', body: 'Manrope', style: 'Warm & editorial' },
  { heading: 'DM Sans', body: 'Lora', style: 'Clean & contemporary' },
]

function ArrowIcon({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow-icon">{diagonal ? '↗' : '→'}</span>
}

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="Palette home">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>palette<span className="brand-period">.</span></span>
    </a>
  )
}

function SectionHeading({ number, eyebrow, title, children }) {
  return (
    <div className="section-heading">
      <div className="section-heading-main">
        <span className="section-number">{number} / {eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {children && <div className="section-heading-aside">{children}</div>}
    </div>
  )
}

function PaletteSwatches({ palette, onCopy, compact = false }) {
  return (
    <div className={`swatches${compact ? ' swatches-compact' : ''}`}>
      {palette.colors.map((color, index) => (
        <button
          className="swatch"
          key={color.name}
          style={{ '--swatch-color': color.hex }}
          onClick={() => onCopy(color.hex)}
          aria-label={`Copy ${color.name}, ${color.hex}`}
          title={`Copy ${color.hex}`}
        >
          <span className="swatch-color" />
          {!compact && (
            <span className="swatch-meta">
              <span className="swatch-name">{color.name}</span>
              <span className="swatch-hex">{color.hex}</span>
            </span>
          )}
          {compact && <span className="hero-swatch-index">0{index + 1}</span>}
        </button>
      ))}
    </div>
  )
}

function WebsitePreview({ palette, pairing }) {
  const previewStyle = {
    '--preview-ink': palette.text.hex,
    '--preview-primary': palette.primary.hex,
    '--preview-soft': palette.secondary.hex,
    '--preview-warm': palette.accent.hex,
    '--preview-paper': palette.background.hex,
    '--preview-surface': palette.surface.hex,
    '--preview-muted': palette.mutedText.hex,
    '--preview-border': palette.border.hex,
    '--preview-heading-font': `"${pairing.heading}", Georgia, serif`,
    '--preview-body-font': `"${pairing.body}", Arial, sans-serif`,
  }

  return (
    <div className="preview-frame" style={previewStyle}>
      <div className="preview-browser">
        <div className="browser-dots" aria-hidden="true"><i /><i /><i /></div>
        <span className="browser-address">goodthings.studio</span>
        <span className="browser-menu" aria-hidden="true">···</span>
      </div>
      <div className="preview-site">
        <header className="preview-nav">
          <span className="preview-wordmark">goodthings<span>.</span></span>
          <div className="preview-nav-links"><span>Our story</span><span>Journal</span><span>Say hello</span></div>
        </header>
        <div className="preview-content">
          <div className="preview-copy">
            <span className="preview-kicker">A slower kind of living</span>
            <h3>Make room<br />for the good.</h3>
            <p>Thoughtful things for everyday rituals. Made to be used, loved, and kept.</p>
            <span className="preview-button">Explore the collection <ArrowIcon /></span>
          </div>
          <div className="preview-art" aria-label="Abstract color-block illustration">
            <span className="art-shape art-shape-one" />
            <span className="art-shape art-shape-two" />
            <span className="art-shape art-shape-three" />
            <span className="art-label">OBJECTS FOR<br />SLOW DAYS — 01</span>
          </div>
        </div>
        <div className="preview-footer"><span>Made with intention</span><span>01 — 04</span></div>
      </div>
    </div>
  )
}

function App() {
  const [seedColor, setSeedColor] = useState('#527C78')
  const [scheme, setScheme] = useState('analogous')
  const [designContext, setDesignContext] = useState('landing-page')
  const [mood, setMood] = useState('calm')
  const [theme, setTheme] = useState('light')
  const [palette, setPalette] = useState(() => generatePalette({
    seed: '#527C78',
    scheme: 'analogous',
    designContext: 'landing-page',
  }))
  const [paletteError, setPaletteError] = useState('')
  const [pairingIndex, setPairingIndex] = useState(0)
  const [notice, setNotice] = useState('')
  const pairing = pairings[pairingIndex]
  const activePalette = palette.variants[theme]
  const paletteColors = Object.entries(activePalette).map(([role, color]) => ({
    name: roleLabels[role],
    hex: color.hex,
  }))
  const displayPalette = {
    name: `${mood[0].toUpperCase()}${mood.slice(1)} · ${schemeLabels[scheme]}`,
    mood: `${mood} · ${designContext}`,
    colors: paletteColors,
  }
  const heroPalette = { ...displayPalette, colors: paletteColors.slice(0, 5) }

  const exportCss = useMemo(() => {
    const variables = Object.entries(activePalette)
      .map(([role, color]) => `  --color-${role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}: ${color.hex};`)
      .join('\n')
    return `:root {\n${variables}\n  --font-heading: "${pairing.heading}", sans-serif;\n  --font-body: "${pairing.body}", sans-serif;\n}`
  }, [activePalette, pairing])

  function updatePalette(seed = seedColor, selectedScheme = scheme, context = designContext) {
    try {
      const generated = generatePalette({
        seed,
        scheme: selectedScheme,
        designContext: context,
      })
      setPalette(generated)
      setPaletteError('')
    } catch (error) {
      setPaletteError(error instanceof Error ? error.message : 'Unable to generate a palette.')
    }
  }

  async function copyToClipboard(text, message) {
    try {
      await navigator.clipboard.writeText(text)
      setNotice(message)
      window.setTimeout(() => setNotice(''), 2400)
    } catch {
      setNotice('Clipboard access unavailable. Please check your browser permissions.')
      window.setTimeout(() => setNotice(''), 4000)
    }
  }

  function explorePairing() {
    setPairingIndex((current) => (current + 1) % pairings.length)
  }

  return (
    <main id="top">
      <nav className="site-nav" aria-label="Main navigation">
        <div className="nav-inner">
          <Brand />
          <div className="nav-links">
            <a href="#colors">Colors</a>
            <a href="#typography">Typography</a>
            <a href="#preview">Preview</a>
          </div>
          <a className="nav-cta" href="#colors">Find your palette <ArrowIcon diagonal /></a>
        </div>
      </nav>

      <section className="hero page-wrap" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> A little clarity for your next project</span>
          <h1 id="hero-title">Good design starts with <em>the right choices.</em></h1>
          <p className="hero-description">A thoughtful starting point for your next big idea. Find colors that belong together and type that feels just right.</p>
          <div className="hero-actions">
            <a className="button button-dark" href="#colors">Explore palettes <ArrowIcon /></a>
            <a className="text-link" href="#typography">Explore typography <ArrowIcon /></a>
          </div>
          <div className="hero-caption"><span className="caption-line" /> A good place to begin, for makers of all kinds.</div>
        </div>
        <div className="hero-art">
          <div className="hero-art-top"><span>PALETTE STUDY</span><span>{schemeLabels[scheme].toUpperCase()}</span></div>
          <PaletteSwatches
            palette={heroPalette}
            compact
            onCopy={(hex) => copyToClipboard(hex, `${hex} copied to clipboard`)}
          />
          <div className="hero-art-note">
            <span className="hero-note-index">01</span>
            <span><strong>{displayPalette.name}</strong><small>Colors with a little breathing room.</small></span>
            <span className="hero-art-arrow"><ArrowIcon diagonal /></span>
          </div>
          <div className="hero-art-stamp" aria-hidden="true">P.</div>
        </div>
      </section>

      <section className="content-section colors-section" id="colors">
        <div className="page-wrap">
          <SectionHeading number="01" eyebrow="COLOR PALETTES" title="Start with a feeling.">
            <p>Good color isn’t complicated. Start with a mood, then make it yours.</p>
          </SectionHeading>
          <div className="palette-card">
            <div className="palette-card-top">
              <div><span className="palette-label">YOUR PALETTE</span><h3>{displayPalette.name}</h3></div>
              <button className="button button-outline" onClick={() => updatePalette()}>
                <span className="refresh-icon" aria-hidden="true">↻</span> Generate palette
              </button>
            </div>
            <div className="palette-controls">
              <label>
                <span>Seed color</span>
                <input
                  type="text"
                  value={seedColor}
                  onChange={(event) => {
                    const value = event.target.value
                    setSeedColor(value)
                    updatePalette(value, scheme, designContext)
                  }}
                  aria-invalid={Boolean(paletteError)}
                  aria-describedby={paletteError ? 'palette-error' : undefined}
                  spellCheck="false"
                  autoComplete="off"
                />
              </label>
              <label>
                <span>Color scheme</span>
                <select
                  value={scheme}
                  onChange={(event) => {
                    const value = event.target.value
                    setScheme(value)
                    updatePalette(seedColor, value, designContext)
                  }}
                >
                  {Object.entries(schemeLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Project context</span>
                <select
                  value={designContext}
                  onChange={(event) => {
                    const value = event.target.value
                    setDesignContext(value)
                    updatePalette(seedColor, scheme, value)
                  }}
                >
                  {presets.projectContexts.map((context) => (
                    <option key={context} value={context}>{context.replace(/-/g, ' ')}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Mood</span>
                <select value={mood} onChange={(event) => setMood(event.target.value)}>
                  {presets.moods.map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
            </div>
            {paletteError && <p className="palette-error" id="palette-error" role="alert">{paletteError}</p>}
            <PaletteSwatches
              palette={displayPalette}
              onCopy={(hex) => copyToClipboard(hex, `${hex} copied to clipboard`)}
            />
            <div className="palette-card-bottom">
              <span>{displayPalette.mood.replace(/-/g, ' ')}</span>
              <div className="palette-theme-toggle" role="group" aria-label="Preview theme">
                {['light', 'dark'].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={theme === value}
                    onClick={() => setTheme(value)}
                  >
                    {value[0].toUpperCase()}{value.slice(1)}
                  </button>
                ))}
              </div>
              <span>Click any color to copy its HEX value</span>
            </div>
          </div>
        </div>
      </section>

      <section className="content-section type-section" id="typography">
        <div className="page-wrap">
          <SectionHeading number="02" eyebrow="TYPE PAIRINGS" title="Words have a voice.">
            <p>Pair a confident headline with a body that’s a pleasure to read.</p>
          </SectionHeading>
          <div className="type-card">
            <div className="type-sample">
              <span className="type-category">A GOOD PAIRING</span>
              <h3 style={{ fontFamily: `"${pairing.heading}", Georgia, serif` }}>Ideas worth<br />staying for.</h3>
              <p style={{ fontFamily: `"${pairing.body}", Arial, sans-serif` }}>The best things are made with intention. A little care goes a long way, and the details make all the difference.</p>
              <span className="type-sample-meta">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz 0123456789</span>
            </div>
            <div className="type-details">
              <span className="type-pairing-count">PAIRING 0{pairingIndex + 1} / 0{pairings.length}</span>
              <div className="font-detail"><span>HEADLINE</span><strong>{pairing.heading}</strong><small>Medium · 500</small></div>
              <div className="font-detail"><span>BODY</span><strong>{pairing.body}</strong><small>Regular · 400</small></div>
              <div className="type-details-bottom"><span>{pairing.style}</span><button className="text-link" onClick={explorePairing}>Explore another <ArrowIcon /></button></div>
            </div>
          </div>
        </div>
      </section>

      <section className="content-section preview-section" id="preview">
        <div className="page-wrap">
          <SectionHeading number="03" eyebrow="IN CONTEXT" title="See the whole picture.">
            <p>A palette and type pairing, together in their natural habitat.</p>
          </SectionHeading>
          <WebsitePreview palette={activePalette} pairing={pairing} />
        </div>
      </section>

      <section className="export-section">
        <div className="page-wrap export-layout">
          <div className="export-copy">
            <span className="section-number">04 / TAKE IT WITH YOU</span>
            <h2>Yours to make<br /><em>something with.</em></h2>
            <p>Copy a tidy set of CSS variables and font declarations, ready for your next project.</p>
            <button className="button button-light" onClick={() => copyToClipboard(exportCss, 'CSS variables copied to clipboard')}>
              Copy CSS variables <span className="copy-icon" aria-hidden="true">⧉</span>
            </button>
          </div>
          <div className="code-card" aria-label="CSS variables preview">
            <div className="code-card-bar"><span><i /> YOUR DESIGN TOKENS</span><span>CSS</span></div>
            <pre><code>{exportCss}</code></pre>
            <div className="code-card-footer"><span>Updates with your palette &amp; type</span><span>READY TO USE</span></div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="page-wrap footer-inner"><Brand /><span>Good choices, made a little easier.</span><span>Made for the next thing you make. © 2025</span></div>
      </footer>
      <div className={`toast${notice ? ' toast-visible' : ''}`} role="status" aria-live="polite">{notice}</div>
    </main>
  )
}

export default App
