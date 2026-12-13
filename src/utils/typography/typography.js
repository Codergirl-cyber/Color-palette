const CONTEXT_CATEGORY_TERMS = Object.freeze({
  'landing-page': Object.freeze(['landing page']),
  'saas-dashboard': Object.freeze(['saas dashboard']),
  portfolio: Object.freeze(['portfolio']),
  blog: Object.freeze(['blog']),
  ecommerce: Object.freeze(['ecommerce', 'e-commerce']),
  'student-project': Object.freeze(['student project']),
})

const FONT_FAMILY_METADATA = Object.freeze({
  'Playfair Display': { category: 'Serif', label: 'Editorial Serif', style: 'High-contrast editorial serif' },
  Merriweather: { category: 'Serif', label: 'Sturdy Serif', style: 'Sturdy reading serif' },
  Lora: { category: 'Serif', label: 'Calligraphic Serif', style: 'Calligraphic contemporary serif' },
  'Libre Baskerville': { category: 'Serif', label: 'Transitional Serif', style: 'Traditional book serif' },
  Fraunces: { category: 'Serif', label: 'Soft Display Serif', style: 'Soft expressive display serif' },
  Bitter: { category: 'Serif', label: 'Slab Serif', style: 'Balanced slab serif' },
  'Cormorant Garamond': { category: 'Serif', label: 'Classical Serif', style: 'High-contrast classical serif' },
  Newsreader: { category: 'Serif', label: 'Editorial News Serif', style: 'Editorial news serif' },
  'Roboto Slab': { category: 'Serif', label: 'Geometric Slab Serif', style: 'Geometric slab serif' },
  'Crimson Pro': { category: 'Serif', label: 'Old-Style Serif', style: 'Book-style old-style serif' },
  Georgia: { category: 'Serif', label: 'System Serif', style: 'System transitional serif' },

  Cinzel: { category: 'Display', label: 'Inscriptional Display', style: 'Inscriptional all-caps display serif' },
  Pacifico: { category: 'Display', label: 'Script Display', style: 'Brush script display' },
  'Bebas Neue': { category: 'Display', label: 'Condensed Display', style: 'Tall condensed display sans' },
  'Abril Fatface': { category: 'Display', label: 'Fat-Face Display', style: 'High-contrast fat-face display' },
  Anton: { category: 'Display', label: 'Heavy Condensed Display', style: 'Heavy condensed headline display' },
  Fredoka: { category: 'Display', label: 'Rounded Display', style: 'Rounded playful display' },
  Righteous: { category: 'Display', label: 'Geometric Display', style: 'Geometric retro display' },

  'JetBrains Mono': { category: 'Monospace', label: 'Developer Monospace', style: 'Developer monospace' },
  'ui-monospace': { category: 'Monospace', label: 'System Monospace', style: 'System monospace' },

  Inter: { category: 'Sans-Serif', label: 'UI Sans', style: 'Neo-grotesque UI sans' },
  'Source Sans 3': { category: 'Sans-Serif', label: 'Humanist Sans', style: 'Humanist reading sans' },
  'Plus Jakarta Sans': { category: 'Sans-Serif', label: 'Geometric Humanist Sans', style: 'Geometric humanist sans' },
  'Work Sans': { category: 'Sans-Serif', label: 'Grotesque Sans', style: 'Grotesque web sans' },
  'DM Sans': { category: 'Sans-Serif', label: 'Geometric Sans', style: 'Low-contrast geometric sans' },
  Roboto: { category: 'Sans-Serif', label: 'Neo-Grotesque Sans', style: 'Neutral neo-grotesque sans' },
  'Open Sans': { category: 'Sans-Serif', label: 'Humanist Sans', style: 'Open humanist sans' },
  Lato: { category: 'Sans-Serif', label: 'Humanist Sans', style: 'Warm humanist sans' },
  'Space Grotesk': { category: 'Sans-Serif', label: 'Tech Grotesque', style: 'Proportional tech grotesque' },
  Poppins: { category: 'Sans-Serif', label: 'Geometric Sans', style: 'Pure geometric sans' },
  Montserrat: { category: 'Sans-Serif', label: 'Wide Geometric Sans', style: 'Wide geometric sans' },
  Outfit: { category: 'Sans-Serif', label: 'Geometric Sans', style: 'Clean geometric sans' },
  Manrope: { category: 'Sans-Serif', label: 'Semi-Condensed Sans', style: 'Modern semi-condensed sans' },
  Raleway: { category: 'Sans-Serif', label: 'Display Sans', style: 'Airy display-leaning sans' },
  Rubik: { category: 'Sans-Serif', label: 'Rounded Sans', style: 'Slightly rounded sans' },
  'Noto Sans': { category: 'Sans-Serif', label: 'Humanist Sans', style: 'Broad-script humanist sans' },
  Oswald: { category: 'Sans-Serif', label: 'Condensed Sans', style: 'Condensed grotesque sans' },
  Syne: { category: 'Sans-Serif', label: 'Art-Directed Sans', style: 'Wide art-directed sans' },
  Nunito: { category: 'Sans-Serif', label: 'Rounded Sans', style: 'Rounded friendly sans' },
  'system-ui': { category: 'Sans-Serif', label: 'System Sans', style: 'System UI sans' },
})

const TYPOGRAPHY_ROLE_DEFAULTS = Object.freeze({
  display: {
    family: 'heading',
    weightRole: 'headingPrimary',
    fontSize: 'clamp(2.75rem, 5vw, 4.5rem)',
    fontWeight: 700,
    lineHeight: 1.04,
    letterSpacing: '-0.045em',
  },
  h1: {
    family: 'heading',
    weightRole: 'headingPrimary',
    fontSize: 'clamp(2.5rem, 4.5vw, 3.75rem)',
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: '-0.04em',
  },
  h2: {
    family: 'heading',
    weightRole: 'headingSecondary',
    fontSize: 'clamp(1.875rem, 3.2vw, 2.5rem)',
    fontWeight: 600,
    lineHeight: 1.2,
    letterSpacing: '-0.03em',
  },
  h3: {
    family: 'heading',
    weightRole: 'headingSecondary',
    fontSize: 'clamp(1.375rem, 2.4vw, 1.75rem)',
    fontWeight: 600,
    lineHeight: 1.25,
    letterSpacing: '-0.02em',
  },
  h4: {
    family: 'heading',
    weightRole: 'headingSecondary',
    fontSize: '1.125rem',
    fontWeight: 600,
    lineHeight: 1.25,
    letterSpacing: '-0.01em',
  },
  bodyLead: {
    family: 'body',
    weightRole: 'bodyPrimary',
    fontSize: '1.125rem',
    fontWeight: 400,
    lineHeight: 1.55,
    letterSpacing: '0',
  },
  body: {
    family: 'body',
    weightRole: 'bodyPrimary',
    fontSize: '1rem',
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: '0',
  },
  uiLabel: {
    family: 'body',
    weightRole: 'bodyEmphasis',
    fontSize: '0.75rem',
    fontWeight: 600,
    lineHeight: 1.4,
    letterSpacing: '0.06em',
  },
  button: {
    family: 'body',
    weightRole: 'bodyEmphasis',
    fontSize: '0.875rem',
    fontWeight: 600,
    lineHeight: 1.3,
    letterSpacing: '0',
  },
  caption: {
    family: 'body',
    weightRole: 'bodyPrimary',
    fontSize: '0.75rem',
    fontWeight: 400,
    lineHeight: 1.4,
    letterSpacing: '0.02em',
  },
  metadata: {
    family: 'body',
    weightRole: 'bodyPrimary',
    fontSize: '0.75rem',
    fontWeight: 400,
    lineHeight: 1.4,
    letterSpacing: '0.02em',
  },
  code: {
    family: 'code',
    weightRole: 'code',
    fontSize: '0.875rem',
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: '0',
  },
})

function normalizeCategory(category) {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function parseCategoryFromPairingType(pairingType, slotIndex) {
  if (typeof pairingType !== 'string' || !pairingType.trim()) return null
  const part = pairingType.split('+')[slotIndex]?.trim()
  if (!part) return null
  const lower = part.toLowerCase()
  if (lower.includes('mono')) return 'Monospace'
  if (lower.includes('display')) return 'Display'
  if (lower.includes('sans')) return 'Sans-Serif'
  if (lower.includes('serif')) return 'Serif'
  return part
}

function resolveFontMetadata(fontName, fallbackCategory = 'Sans-Serif') {
  if (typeof fontName === 'string' && Object.hasOwn(FONT_FAMILY_METADATA, fontName)) {
    return FONT_FAMILY_METADATA[fontName]
  }
  const lower = typeof fontName === 'string' ? fontName.toLowerCase() : ''
  if (lower.includes('mono')) {
    return { category: 'Monospace', label: 'Monospace', style: 'Monospace family' }
  }
  if (lower.includes('serif') && !lower.includes('sans')) {
    return { category: 'Serif', label: 'Serif', style: 'Serif family' }
  }
  return { category: fallbackCategory, label: fallbackCategory, style: `${fallbackCategory} family` }
}

function normalizeWeights(weights, fallbackWeights) {
  if (!Array.isArray(weights)) return [...fallbackWeights]
  const valid = weights.filter((w) => Number.isFinite(w) && w >= 100 && w <= 900)
  return valid.length > 0 ? [...new Set(valid)].sort((a, b) => a - b) : [...fallbackWeights]
}

export function derivePairingClassification(pairing) {
  if (!pairing || typeof pairing !== 'object') {
    throw new TypeError('A font pairing is required')
  }

  const headingFallbackCategory = parseCategoryFromPairingType(pairing.pairingType, 0) ?? 'Serif'
  const bodyFallbackCategory = parseCategoryFromPairingType(pairing.pairingType, 1) ?? 'Sans-Serif'

  const headingMeta = resolveFontMetadata(pairing.headingFont, headingFallbackCategory)
  const bodyMeta = resolveFontMetadata(pairing.bodyFont, bodyFallbackCategory)
  const classification = `${headingMeta.category} + ${bodyMeta.category}`
  const detailedClassification = `${headingMeta.label ?? headingMeta.category} + ${bodyMeta.label ?? bodyMeta.category}`

  const headingWeights = normalizeWeights(pairing.recommendedHeadingWeights, [600, 700])
  const bodyWeights = normalizeWeights(pairing.recommendedBodyWeights, [400, 500])

  let contrastMechanism
  if (headingMeta.category === bodyMeta.category) {
    contrastMechanism = `Same-category hierarchy: ${headingMeta.style} headings contrasted by scale and weight (${headingWeights.join('/')}) over ${bodyMeta.style} copy (${bodyWeights.join('/')}).`
  } else if (headingMeta.category === 'Display') {
    contrastMechanism = `Display-accent pairing: ${headingMeta.style} reserved for headlines (${headingWeights.join('/')}), anchored by ${bodyMeta.style} for body and controls (${bodyWeights.join('/')}).`
  } else if (headingMeta.category === 'Monospace' || bodyMeta.category === 'Monospace') {
    contrastMechanism = `Technical contrast: ${headingMeta.style} (${headingWeights.join('/')}) paired with ${bodyMeta.style} (${bodyWeights.join('/')}) for structured clarity.`
  } else {
    contrastMechanism = `Cross-category contrast: ${headingMeta.style} headings (${headingWeights.join('/')}) paired with ${bodyMeta.style} body text (${bodyWeights.join('/')}).`
  }

  return {
    classification,
    detailedClassification,
    headingCategory: headingMeta.category,
    headingLabel: headingMeta.label ?? headingMeta.category,
    headingStyle: headingMeta.style,
    bodyCategory: bodyMeta.category,
    bodyLabel: bodyMeta.label ?? bodyMeta.category,
    bodyStyle: bodyMeta.style,
    headingWeights,
    bodyWeights,
    contrastMechanism,
  }
}

export function getPairingsForContext(dataset, projectContext) {
  if (!dataset || !Array.isArray(dataset.items)) {
    throw new TypeError('Pairing dataset must contain an items array')
  }

  const searchTerms = CONTEXT_CATEGORY_TERMS[projectContext]
  if (!searchTerms) {
    throw new RangeError(`Unsupported project context: ${String(projectContext)}`)
  }

  return dataset.items.filter((pairing) => (
    Array.isArray(pairing.recommendedCategories) &&
    pairing.recommendedCategories.some((category) => {
      const normalizedCategory = normalizeCategory(category)
      return searchTerms.some((term) => (
        normalizedCategory.includes(normalizeCategory(term))
      ))
    })
  ))
}

function createFontStack(fontFamily, fallbackStack, label) {
  if (typeof fontFamily !== 'string' || fontFamily.trim() === '') {
    throw new TypeError(`${label} font family must be a non-empty string`)
  }
  if (typeof fallbackStack !== 'string' || fallbackStack.trim() === '') {
    throw new TypeError(`${label} fallback stack must be a non-empty string`)
  }

  const escapedFamily = fontFamily.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
  return `"${escapedFamily}", ${fallbackStack}`
}

function toKebabCase(value) {
  return value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
}

function getFallbackForCategory(category, fallbackStacks) {
  if (category === 'Monospace') return fallbackStacks.monospace
  if (category === 'Serif') return fallbackStacks.serif
  return fallbackStacks.sans
}

export function createTypographyTokens(pairing, fallbackStacks) {
  if (!pairing || typeof pairing !== 'object') {
    throw new TypeError('A font pairing is required')
  }
  if (!fallbackStacks || typeof fallbackStacks !== 'object') {
    throw new TypeError('Typography fallback stacks are required')
  }

  const classification = derivePairingClassification(pairing)
  const headingFallback = getFallbackForCategory(classification.headingCategory, fallbackStacks)
  const bodyFallback = getFallbackForCategory(classification.bodyCategory, fallbackStacks)

  const headingFamily = createFontStack(
    pairing.headingFont,
    headingFallback,
    'Heading'
  )
  const bodyFamily = createFontStack(
    pairing.bodyFont,
    bodyFallback,
    'Body'
  )
  const codeFamily = fallbackStacks.monospace

  if (typeof codeFamily !== 'string' || codeFamily.trim() === '') {
    throw new TypeError('Monospace fallback stack must be a non-empty string')
  }

  const headingWeights = classification.headingWeights
  const bodyWeights = classification.bodyWeights
  const roleWeights = {
    headingPrimary: Math.max(...headingWeights),
    headingSecondary: headingWeights[0],
    bodyPrimary: bodyWeights[0],
    bodyEmphasis: bodyWeights[bodyWeights.length - 1],
    code: 400,
  }

  const families = {
    heading: headingFamily,
    body: bodyFamily,
    code: codeFamily,
  }
  const roles = Object.fromEntries(
    Object.entries(TYPOGRAPHY_ROLE_DEFAULTS).map(([role, defaults]) => [
      role,
      {
        fontFamily: families[defaults.family],
        fontSize: defaults.fontSize,
        fontWeight: roleWeights[defaults.weightRole] ?? defaults.fontWeight,
        lineHeight: defaults.lineHeight,
        letterSpacing: defaults.letterSpacing,
      },
    ])
  )
  const cssVariables = {
    '--font-heading': headingFamily,
    '--font-editorial': headingFamily,
    '--font-body': bodyFamily,
    '--font-code': codeFamily,
  }

  for (const [role, tokens] of Object.entries(roles)) {
    const roleName = toKebabCase(role)
    cssVariables[`--type-${roleName}-family`] = tokens.fontFamily
    cssVariables[`--type-${roleName}-size`] = tokens.fontSize
    cssVariables[`--type-${roleName}-weight`] = String(tokens.fontWeight)
    cssVariables[`--type-${roleName}-line-height`] = String(tokens.lineHeight)
    cssVariables[`--type-${roleName}-letter-spacing`] = tokens.letterSpacing
  }

  return {
    headingFamily,
    bodyFamily,
    codeFamily,
    headingWeights,
    bodyWeights,
    classification,
    roles,
    cssVariables,
    fontMetadataVerified: pairing.fontMetadataVerified === true,
  }
}
