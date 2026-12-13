import { useEffect, useMemo, useState } from 'react'
import fontPairings from './data/fontPairings.json'
import presets from './data/presets.json'
import {
  generatePalette,
  getDefaultSeedColor,
  getPaletteAccessibilityReport,
  isValidHex,
  normalizeHex,
} from './utils/color/index.js'
import {
  createTypographyTokens,
  getPairingsForContext,
} from './utils/typography/typography.js'
import { loadPairingFonts } from './utils/typography/fontLoader.js'
import { getDesignGuidance } from './utils/design/designGuidance.js'
import { createDesignTokenCss } from './utils/design/exportTokens.js'
import { WebsitePreview } from './components/WebsitePreview.jsx'
import './App.css'

const fallbackTypographyPairing = {
  headingFont: 'Georgia',
  bodyFont: 'system-ui',
  recommendedHeadingWeights: [600, 700],
  recommendedBodyWeights: [400],
  fontMetadataVerified: false,
}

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

const typographyRoleSamples = [
  { role: 'display', label: 'Display', text: 'Good choices' },
  { role: 'h1', label: 'H1', text: 'Page heading' },
  { role: 'h2', label: 'H2', text: 'Section heading' },
  { role: 'h3', label: 'H3', text: 'Subsection' },
  { role: 'h4', label: 'H4', text: 'Small heading' },
  { role: 'bodyLead', label: 'Body lead', text: 'An introductory sentence for your project.' },
  { role: 'body', label: 'Body', text: 'Comfortable text for longer reading.' },
  { role: 'uiLabel', label: 'UI label / button', text: 'SAVE CHANGES' },
  { role: 'caption', label: 'Caption / metadata', text: 'Supporting detail · 12:45 PM' },
  { role: 'code', label: 'Code', text: 'const color = "#52645A"' },
]

function ArrowIcon({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow-icon">{diagonal ? '↗' : '→'}</span>
}

function navigateToSection(event, sectionId) {
  const target = document.getElementById(sectionId)
  if (!target) return
  event.preventDefault()
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start',
  })
  window.history.replaceState(null, '', `#${sectionId}`)
}

function Brand() {
  return (
    <a
      className="brand"
      href="#top"
      aria-label="Palette home"
      onClick={(event) => navigateToSection(event, 'top')}
    >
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
          type="button"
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

function DesignGuidancePanel({ guidance }) {
  return (
    <details className="design-guidance">
      <summary>
        <span>Design-system guidance</span>
        <span>{guidance.length} topics · recommendations, not grades</span>
      </summary>
      <p className="design-guidance-note">
        Use these prompts with your brand, audience, and product requirements; automated guidance cannot replace design judgment.
      </p>
      <div className="design-guidance-grid">
        {guidance.map(({ id, title, kind, recommendation }) => (
          <article className="design-guidance-item" key={id}>
            <span className={kind === 'review' ? 'guidance-kind guidance-review' : 'guidance-kind'}>
              {kind === 'review' ? 'Review suggestion' : 'Guidance'}
            </span>
            <h3>{title}</h3>
            <p>{recommendation}</p>
          </article>
        ))}
      </div>
    </details>
  )
}

function AccessibilityReport({ report }) {
  const { summary, checks } = report

  return (
    <details className="accessibility-report">
      <summary>
        <span>Contrast checks</span>
        <span className="accessibility-report-counts">
          AA pass {summary.aaPassed}/{summary.total} · AAA pass {summary.aaaPassed}/{summary.aaaTotal}
        </span>
      </summary>
      <div className="accessibility-report-content">
        <p className="accessibility-report-note">
          Results cover the listed preview color pairs only; they do not establish full WCAG compliance.
        </p>
        <ul className="contrast-check-list">
          {checks.map((check) => (
            <li className="contrast-check" key={check.id}>
              <div className="contrast-check-heading">
                <strong>{check.label}</strong>
                <span>{check.foregroundLabel} {check.foregroundHex} on {check.backgroundLabel} {check.backgroundHex}</span>
              </div>
              <div className="contrast-check-results">
                <span className={check.result.passesAA ? 'contrast-pass' : 'contrast-fail'}>
                  AA {check.result.passesAA ? 'Pass' : 'Fail'} · {check.result.ratio.toFixed(2)}:1
                  {' '}(needs {check.result.threshold}:1)
                </span>
                {check.elementType === 'text' && (
                  <span className={check.result.passesAAA ? 'contrast-pass' : 'contrast-fail'}>
                    AAA {check.result.passesAAA ? 'Pass' : 'Fail'} · {check.result.ratio.toFixed(2)}:1
                    {' '}(needs {check.result.aaaThreshold}:1)
                  </span>
                )}
              </div>
              {Object.entries(check.suggestions).map(([level, suggestion]) => (
                <p className="contrast-suggestion" key={level}>
                  {suggestion
                    ? `Suggested ${level.toUpperCase()} foreground: ${suggestion.hex} (${suggestion.ratio.toFixed(2)}:1). This is only a suggestion; the active palette is unchanged.`
                    : `No single foreground candidate meets ${level.toUpperCase()} with this background fixed.`}
                </p>
              ))}
            </li>
          ))}
        </ul>
        <p className="accessibility-report-warning">
          Color must not be the only status cue; pair status with text, icons, or patterns. This preview has no status indicator to assess.
        </p>
        <p className="accessibility-report-note">
          The preview models static context examples; verify hover, focus, active, and selected states in your application.
        </p>
      </div>
    </details>
  )
}

function formatRuntimeFontStatus(status, fontName) {
  if (status === 'loaded') return `${fontName}: loaded in browser`
  if (status === 'system') return `${fontName}: system font`
  if (status === 'loading') return `${fontName}: loading…`
  return `${fontName}: using fallback stack`
}

function App() {
  const initialScheme = 'analogous'
  const initialContext = 'landing-page'
  const initialMood = 'calm'
  const initialSeed = getDefaultSeedColor({
    mood: initialMood,
    designContext: initialContext,
    scheme: initialScheme,
    variationIndex: 0,
  })

  const [scheme, setScheme] = useState(initialScheme)
  const [designContext, setDesignContext] = useState(initialContext)
  const [mood, setMood] = useState(initialMood)
  const [variationIndex, setVariationIndex] = useState(0)
  const [isSeedOverridden, setIsSeedOverridden] = useState(false)
  const [seedInput, setSeedInput] = useState(initialSeed)
  const [theme, setTheme] = useState('light')
  const [selectedPairingId, setSelectedPairingId] = useState('FP-05')
  const [palette, setPalette] = useState(() => generatePalette({
    seed: initialSeed,
    scheme: initialScheme,
    designContext: initialContext,
    mood: initialMood,
    variationIndex: 0,
  }))
  const [paletteError, setPaletteError] = useState('')
  const [notice, setNotice] = useState('')
  const [fontLoadState, setFontLoadState] = useState({
    pairingId: null,
    heading: 'loading',
    body: 'loading',
  })

  const autoSeed = useMemo(
    () => getDefaultSeedColor({ mood, designContext, scheme, variationIndex }),
    [mood, designContext, scheme, variationIndex]
  )

  const recommendedPairings = useMemo(
    () => getPairingsForContext(fontPairings, designContext),
    [designContext]
  )
  const otherPairings = useMemo(() => {
    const recommendedIds = new Set(recommendedPairings.map(({ id }) => id))
    return fontPairings.items.filter(({ id }) => !recommendedIds.has(id))
  }, [recommendedPairings])
  const pairing = fontPairings.items.find(({ id }) => id === selectedPairingId)
    ?? recommendedPairings[0]
    ?? null
  const recommendedIndex = pairing
    ? recommendedPairings.findIndex(({ id }) => id === pairing.id)
    : -1
  const allPairingIndex = pairing
    ? fontPairings.items.findIndex(({ id }) => id === pairing.id)
    : -1

  const typographyTokens = useMemo(
    () => createTypographyTokens(
      pairing ?? fallbackTypographyPairing,
      presets.fallbackStacks
    ),
    [pairing]
  )
  const classification = typographyTokens.classification

  useEffect(() => {
    if (!pairing) return undefined
    return loadPairingFonts(pairing, setFontLoadState)
  }, [pairing])

  const activeFontStatus = pairing && fontLoadState.pairingId === pairing.id
    ? fontLoadState
    : { heading: 'loading', body: 'loading' }

  const fontMetadataVerified = typographyTokens.fontMetadataVerified &&
    Object.values(fontPairings.fontMetadata).every((status) => status === 'verified')

  const activePalette = palette.variants[theme]
  const accessibilityReport = useMemo(
    () => getPaletteAccessibilityReport(activePalette),
    [activePalette]
  )
  const designGuidance = useMemo(
    () => getDesignGuidance({
      palette: activePalette,
      projectContext: designContext,
      mood,
      pairing,
      typographyTokens,
      contextNotes: presets.contextNotes,
    }),
    [activePalette, designContext, mood, pairing, typographyTokens]
  )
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
    return createDesignTokenCss({
      variants: palette.variants,
      typographyVariables: typographyTokens.cssVariables,
    })
  }, [palette, typographyTokens])

  function regeneratePalette({
    nextSeed,
    nextScheme = scheme,
    nextContext = designContext,
    nextMood = mood,
    nextVariation = variationIndex,
  }) {
    try {
      const generated = generatePalette({
        seed: nextSeed,
        scheme: nextScheme,
        designContext: nextContext,
        mood: nextMood,
        variationIndex: nextVariation,
      })
      setPalette(generated)
      setPaletteError('')
    } catch (error) {
      setPaletteError(error instanceof Error ? error.message : 'Unable to generate a palette.')
    }
  }

  function handleSeedInputChange(rawValue) {
    setSeedInput(rawValue)
    const trimmed = rawValue.trim()

    if (trimmed === '') {
      setIsSeedOverridden(false)
      setPaletteError('')
      regeneratePalette({ nextSeed: autoSeed })
      return
    }

    setIsSeedOverridden(true)
    if (!isValidHex(trimmed)) {
      setPaletteError('Enter a valid 3- or 6-digit HEX color, such as #2A6F68 or #ABC.')
      return
    }

    regeneratePalette({ nextSeed: normalizeHex(trimmed) })
  }

  function handleUseAutoSeed() {
    setIsSeedOverridden(false)
    setSeedInput(autoSeed)
    setPaletteError('')
    regeneratePalette({ nextSeed: autoSeed })
  }

  function handleSchemeChange(nextScheme) {
    setScheme(nextScheme)
    const nextAutoSeed = getDefaultSeedColor({
      mood,
      designContext,
      scheme: nextScheme,
      variationIndex,
    })
    if (!isSeedOverridden) {
      setSeedInput(nextAutoSeed)
      setPaletteError('')
      regeneratePalette({ nextSeed: nextAutoSeed, nextScheme })
      return
    }
    const validManualSeed = isValidHex(seedInput.trim())
      ? normalizeHex(seedInput.trim())
      : palette.seed
    regeneratePalette({ nextSeed: validManualSeed, nextScheme })
  }

  function handleContextChange(nextContext) {
    setDesignContext(nextContext)
    const nextAutoSeed = getDefaultSeedColor({
      mood,
      designContext: nextContext,
      scheme,
      variationIndex,
    })
    if (!isSeedOverridden) {
      setSeedInput(nextAutoSeed)
      setPaletteError('')
      regeneratePalette({ nextSeed: nextAutoSeed, nextContext })
      return
    }

    const validManualSeed = isValidHex(seedInput.trim())
      ? normalizeHex(seedInput.trim())
      : palette.seed
    regeneratePalette({ nextSeed: validManualSeed, nextContext })
  }

  function handleMoodChange(nextMood) {
    setMood(nextMood)
    const nextAutoSeed = getDefaultSeedColor({
      mood: nextMood,
      designContext,
      scheme,
      variationIndex,
    })
    if (!isSeedOverridden) {
      setSeedInput(nextAutoSeed)
      setPaletteError('')
      regeneratePalette({ nextSeed: nextAutoSeed, nextMood })
      return
    }
    const validManualSeed = isValidHex(seedInput.trim())
      ? normalizeHex(seedInput.trim())
      : palette.seed
    regeneratePalette({ nextSeed: validManualSeed, nextMood })
  }

  function handleGenerateClick() {
    const nextVariation = variationIndex + 1
    setVariationIndex(nextVariation)

    if (!isSeedOverridden || seedInput.trim() === '') {
      const nextSeed = getDefaultSeedColor({
        mood,
        designContext,
        scheme,
        variationIndex: nextVariation,
      })
      setIsSeedOverridden(false)
      setSeedInput(nextSeed)
      setPaletteError('')
      regeneratePalette({ nextSeed, nextVariation })
      return
    }

    if (!isValidHex(seedInput.trim())) {
      setPaletteError('Fix the HEX value or clear the field to use the mood-based seed.')
      return
    }

    regeneratePalette({
      nextSeed: normalizeHex(seedInput.trim()),
      nextVariation,
    })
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
    if (recommendedPairings.length === 0) return
    if (recommendedIndex === -1) {
      setSelectedPairingId(recommendedPairings[0].id)
      return
    }
    if (recommendedPairings.length < 2) return
    const nextIndex = (recommendedIndex + 1) % recommendedPairings.length
    setSelectedPairingId(recommendedPairings[nextIndex].id)
  }

  return (
    <main id="top" style={typographyTokens.cssVariables}>
      <nav className="site-nav" aria-label="Main navigation">
        <div className="nav-inner">
          <Brand />
          <div className="nav-links">
            <a href="#colors" onClick={(event) => navigateToSection(event, 'colors')}>Colors</a>
            <a href="#typography" onClick={(event) => navigateToSection(event, 'typography')}>Typography</a>
            <a href="#preview" onClick={(event) => navigateToSection(event, 'preview')}>Preview</a>
          </div>
          <a className="nav-cta" href="#colors" onClick={(event) => navigateToSection(event, 'colors')}>
            Find your palette <ArrowIcon diagonal />
          </a>
        </div>
      </nav>

      <section className="hero page-wrap" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> A little clarity for your next project</span>
          <h1 id="hero-title">Good design starts with <em>the right choices.</em></h1>
          <p className="hero-description">A thoughtful starting point for your next big idea. Find colors that belong together and type that feels just right.</p>
          <div className="hero-actions">
            <a
              className="button button-dark"
              href="#colors"
              onClick={(event) => navigateToSection(event, 'colors')}
            >
              Explore palettes <ArrowIcon />
            </a>
            <a
              className="text-link"
              href="#typography"
              onClick={(event) => navigateToSection(event, 'typography')}
            >
              Explore typography <ArrowIcon />
            </a>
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
          <a
            className="hero-art-note"
            href="#colors"
            onClick={(event) => navigateToSection(event, 'colors')}
          >
            <span className="hero-note-index">01</span>
            <span><strong>{displayPalette.name}</strong><small>Edit seed, mood, and harmony below.</small></span>
            <span className="hero-art-arrow"><ArrowIcon diagonal /></span>
          </a>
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
              <button type="button" className="button button-outline" onClick={handleGenerateClick}>
                <span className="refresh-icon" aria-hidden="true">↻</span> Generate palette
              </button>
            </div>
            <div className="palette-controls">
              <label>
                <span className="seed-label-row">
                  <span>Seed color {isSeedOverridden ? '(manual)' : '(auto)'}</span>
                  {isSeedOverridden && (
                    <button
                      type="button"
                      className="seed-reset-link"
                      onClick={handleUseAutoSeed}
                    >
                      Use auto
                    </button>
                  )}
                </span>
                <div className="seed-input-wrap">
                  <span
                    className="seed-chip"
                    style={{ background: palette.seed }}
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={seedInput}
                    placeholder={autoSeed}
                    onChange={(event) => handleSeedInputChange(event.target.value)}
                    aria-invalid={Boolean(paletteError)}
                    aria-describedby={paletteError ? 'palette-error' : undefined}
                    spellCheck="false"
                    autoComplete="off"
                  />
                </div>
              </label>
              <label>
                <span>Color scheme</span>
                <select
                  value={scheme}
                  onChange={(event) => handleSchemeChange(event.target.value)}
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
                  onChange={(event) => handleContextChange(event.target.value)}
                >
                  {presets.projectContexts.map((context) => (
                    <option key={context} value={context}>{context.replace(/-/g, ' ')}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Mood</span>
                <select
                  value={mood}
                  onChange={(event) => handleMoodChange(event.target.value)}
                >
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
            <div className="palette-explanation" aria-label="Palette recommendation explanation">
              <p><strong>Why these colors work:</strong> {palette.explanation.harmony}</p>
              <p><strong>{mood} mood:</strong> {palette.explanation.mood}</p>
              <p><strong>{designContext.replace(/-/g, ' ')} context:</strong> {palette.explanation.context}</p>
              <p>
                <strong>Roles:</strong> Primary - {palette.explanation.roles.primary}
                {' '}Secondary - {palette.explanation.roles.secondary}
                {' '}Accent - {palette.explanation.roles.accent}
              </p>
            </div>
            <AccessibilityReport report={accessibilityReport} />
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
          {pairing ? (
            <div className="type-card">
              <div className="type-sample">
                <span className="type-category">
                  {classification.detailedClassification.toUpperCase()} · {pairing.headingFont.toUpperCase()} + {pairing.bodyFont.toUpperCase()}
                </span>
                <h3 className="type-sample-heading">
                  {pairing.headingFont} sets the tone for {designContext.replace(/-/g, ' ')}.
                </h3>
                <p className="type-sample-lead">
                  Paired with {pairing.bodyFont} for readable interface copy and long-form clarity.
                </p>
                <p className="type-sample-body">
                  {pairing.whyItWorks}
                </p>
                <div className="type-weight-specimens" role="group" aria-label="Recommended weight specimens">
                  {classification.headingWeights.map((weight) => (
                    <div className="type-weight-chip" key={`h-${weight}`}>
                      <span>Heading {weight}</span>
                      <strong
                        style={{
                          fontFamily: typographyTokens.headingFamily,
                          fontWeight: weight,
                        }}
                      >
                        Aa Bb Cc — {pairing.headingFont}
                      </strong>
                    </div>
                  ))}
                  {classification.bodyWeights.map((weight) => (
                    <div className="type-weight-chip" key={`b-${weight}`}>
                      <span>Body {weight}</span>
                      <p
                        style={{
                          fontFamily: typographyTokens.bodyFamily,
                          fontWeight: weight,
                        }}
                      >
                        The quick fox reads clean copy at {weight}.
                      </p>
                    </div>
                  ))}
                </div>
                <span className="type-sample-meta">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz 0123456789</span>
                <div className="type-role-samples" role="group" aria-label="Typography role samples">
                  {typographyRoleSamples.map(({ role, label, text }) => {
                    const roleTokens = typographyTokens.roles[role]
                    const roleName = role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
                    return (
                      <div className="type-role-sample" key={role}>
                        <span>{label} · {roleTokens.fontWeight}</span>
                        <p style={{
                          fontFamily: `var(--type-${roleName}-family)`,
                          fontSize: `var(--type-${roleName}-size)`,
                          fontWeight: roleTokens.fontWeight,
                          lineHeight: roleTokens.lineHeight,
                          letterSpacing: roleTokens.letterSpacing,
                        }}>
                          {text}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
              <div className="type-details">
                <span className="type-pairing-count">
                  {recommendedIndex >= 0
                    ? `PAIRING ${String(recommendedIndex + 1).padStart(2, '0')} / ${String(recommendedPairings.length).padStart(2, '0')} · RECOMMENDED`
                    : `PAIRING ${String(allPairingIndex + 1).padStart(2, '0')} / ${String(fontPairings.items.length).padStart(2, '0')} · PRESERVED`}
                </span>
                <label className="font-pairing-picker">
                  <span>Choose a pairing</span>
                  <select
                    value={pairing.id}
                    onChange={(event) => setSelectedPairingId(event.target.value)}
                  >
                    <optgroup label={`Recommended for ${designContext.replace(/-/g, ' ')}`}>
                      {recommendedPairings.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.headingFont} + {item.bodyFont}
                        </option>
                      ))}
                    </optgroup>
                    {otherPairings.length > 0 && (
                      <optgroup label="Other curated pairings">
                        {otherPairings.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.headingFont} + {item.bodyFont}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </label>
                <div className="font-detail">
                  <span>HEADING · {classification.headingCategory.toUpperCase()}</span>
                  <strong>{pairing.headingFont}</strong>
                  <small>
                    {classification.headingStyle} · Suggested weights: {classification.headingWeights.join(' / ')} · {fontMetadataVerified ? 'verified' : 'unverified'}
                  </small>
                </div>
                <div className="font-detail">
                  <span>BODY · {classification.bodyCategory.toUpperCase()}</span>
                  <strong>{pairing.bodyFont}</strong>
                  <small>
                    {classification.bodyStyle} · Suggested weights: {classification.bodyWeights.join(' / ')} · {fontMetadataVerified ? 'verified' : 'unverified'}
                  </small>
                </div>
                <div className="pairing-guidance">
                  <span>CLASSIFICATION & CONTRAST</span>
                  <p>{classification.contrastMechanism}</p>
                  <span>WHY IT WORKS</span>
                  <p>{pairing.whyItWorks}</p>
                  <span>RECOMMENDED CATEGORIES</span>
                  <p>{pairing.recommendedCategories.join(' · ')}</p>
                  {Array.isArray(pairing.warnings) && pairing.warnings.length > 0 && (
                    <>
                      <span>WEIGHT & USAGE NOTES</span>
                      <p>{pairing.warnings.join(' ')}</p>
                    </>
                  )}
                </div>
                <p className="font-verification-note">
                  {fontMetadataVerified
                    ? 'Dataset font metadata is verified.'
                    : 'Dataset weights, availability, and licenses are unverified; verify before production use.'}
                  {' '}
                  Browser render: {formatRuntimeFontStatus(activeFontStatus.heading, pairing.headingFont)} · {formatRuntimeFontStatus(activeFontStatus.body, pairing.bodyFont)}.
                </p>
                <div className="type-details-bottom">
                  <span>{classification.detailedClassification}</span>
                  <button
                    type="button"
                    className="text-link"
                    onClick={explorePairing}
                    disabled={recommendedPairings.length === 0 || (recommendedIndex >= 0 && recommendedPairings.length < 2)}
                  >
                    Explore another <ArrowIcon />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="type-empty-state" role="status">
              No curated font pairing matches this context. The preview is using the configured serif, sans-serif, and monospace fallback stacks.
            </p>
          )}
        </div>
      </section>

      <section className="content-section preview-section" id="preview">
        <div className="page-wrap">
          <SectionHeading number="03" eyebrow="IN CONTEXT" title="See the whole picture.">
            <p>A palette and type pairing, together in their natural habitat.</p>
          </SectionHeading>
          <WebsitePreview
            palette={activePalette}
            designContext={designContext}
            mood={mood}
            schemeLabel={schemeLabels[scheme]}
            pairing={pairing}
            classification={classification}
          />
          <DesignGuidancePanel guidance={designGuidance} />
        </div>
      </section>

      <section className="export-section">
        <div className="page-wrap export-layout">
          <div className="export-copy">
            <span className="section-number">04 / TAKE IT WITH YOU</span>
            <h2>Yours to make<br /><em>something with.</em></h2>
            <p>Copy light and dark color tokens with your selected type scale and fallback stacks. Light is the default; set data-theme="dark" to use dark colors.</p>
            <button type="button" className="button button-light" onClick={() => copyToClipboard(exportCss, 'Design tokens copied to clipboard')}>
              Copy CSS variables <span className="copy-icon" aria-hidden="true">⧉</span>
            </button>
          </div>
          <div className="code-card" aria-label="CSS variables preview">
            <div className="code-card-bar"><span><i /> YOUR DESIGN TOKENS</span><span>CSS</span></div>
            <pre><code>{exportCss}</code></pre>
            <div className="code-card-footer"><span>Light + dark colors · active type pairing</span><span>READY TO USE</span></div>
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
