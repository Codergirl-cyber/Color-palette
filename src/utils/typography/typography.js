const CONTEXT_CATEGORY_TERMS = Object.freeze({
  'landing-page': Object.freeze(['landing page']),
  'saas-dashboard': Object.freeze(['saas dashboard']),
  portfolio: Object.freeze(['portfolio']),
  blog: Object.freeze(['blog']),
  ecommerce: Object.freeze(['ecommerce', 'e-commerce']),
  'student-project': Object.freeze(['student project']),
})

const TYPOGRAPHY_ROLE_DEFAULTS = Object.freeze({
  display: {
    family: 'heading',
    fontSize: 'clamp(2.75rem, 5vw, 4.5rem)',
    fontWeight: 700,
    lineHeight: 1.04,
    letterSpacing: '-0.045em',
  },
  h1: {
    family: 'heading',
    fontSize: 'clamp(2.5rem, 4.5vw, 3.75rem)',
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: '-0.04em',
  },
  h2: {
    family: 'heading',
    fontSize: 'clamp(1.875rem, 3.2vw, 2.5rem)',
    fontWeight: 600,
    lineHeight: 1.2,
    letterSpacing: '-0.03em',
  },
  h3: {
    family: 'heading',
    fontSize: 'clamp(1.375rem, 2.4vw, 1.75rem)',
    fontWeight: 600,
    lineHeight: 1.25,
    letterSpacing: '-0.02em',
  },
  h4: {
    family: 'heading',
    fontSize: '1.125rem',
    fontWeight: 600,
    lineHeight: 1.25,
    letterSpacing: '-0.01em',
  },
  bodyLead: {
    family: 'body',
    fontSize: '1.125rem',
    fontWeight: 400,
    lineHeight: 1.55,
    letterSpacing: '0',
  },
  body: {
    family: 'body',
    fontSize: '1rem',
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: '0',
  },
  uiLabel: {
    family: 'body',
    fontSize: '0.75rem',
    fontWeight: 600,
    lineHeight: 1.4,
    letterSpacing: '0.06em',
  },
  button: {
    family: 'body',
    fontSize: '0.875rem',
    fontWeight: 600,
    lineHeight: 1.3,
    letterSpacing: '0',
  },
  caption: {
    family: 'body',
    fontSize: '0.75rem',
    fontWeight: 400,
    lineHeight: 1.4,
    letterSpacing: '0.02em',
  },
  metadata: {
    family: 'body',
    fontSize: '0.75rem',
    fontWeight: 400,
    lineHeight: 1.4,
    letterSpacing: '0.02em',
  },
  code: {
    family: 'code',
    fontSize: '0.875rem',
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: '0',
  },
})

function normalizeCategory(category) {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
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

export function createTypographyTokens(pairing, fallbackStacks) {
  if (!pairing || typeof pairing !== 'object') {
    throw new TypeError('A font pairing is required')
  }
  if (!fallbackStacks || typeof fallbackStacks !== 'object') {
    throw new TypeError('Typography fallback stacks are required')
  }

  const headingFallback = typeof pairing.pairingType === 'string' &&
    pairing.pairingType.split('+')[0].trim().toLowerCase().includes('serif') &&
    !pairing.pairingType.split('+')[0].trim().toLowerCase().includes('sans')
    ? fallbackStacks.serif
    : fallbackStacks.sans
  const headingFamily = createFontStack(
    pairing.headingFont,
    headingFallback,
    'Heading'
  )
  const bodyFamily = createFontStack(
    pairing.bodyFont,
    fallbackStacks.sans,
    'Body'
  )
  const codeFamily = fallbackStacks.monospace

  if (typeof codeFamily !== 'string' || codeFamily.trim() === '') {
    throw new TypeError('Monospace fallback stack must be a non-empty string')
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
        fontWeight: defaults.fontWeight,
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
    roles,
    cssVariables,
    fontMetadataVerified: pairing.fontMetadataVerified === true,
  }
}
