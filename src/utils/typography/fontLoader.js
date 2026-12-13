const FONT_STYLESHEET_ID = 'palette-dynamic-fonts'

const SYSTEM_FAMILIES = new Set([
  'system-ui',
  'georgia',
  'arial',
  'sans-serif',
  'serif',
  'monospace',
  'ui-monospace',
  'consolas',
])

function isSystemFont(family) {
  return !family || SYSTEM_FAMILIES.has(family.trim().toLowerCase())
}

function formatGoogleFontFamilyParam(family, weights) {
  const encodedName = encodeURIComponent(family.trim()).replace(/%20/g, '+')
  const uniqueWeights = [...new Set(
    (Array.isArray(weights) && weights.length > 0 ? weights : [400])
      .filter((w) => Number.isFinite(w))
  )].sort((a, b) => a - b)

  if (uniqueWeights.length === 0) {
    return `family=${encodedName}`
  }

  return `family=${encodedName}:wght@${uniqueWeights.join(';')}`
}

export function buildGoogleFontsUrl({
  headingFont,
  bodyFont,
  headingWeights = [600, 700],
  bodyWeights = [400, 500],
} = {}) {
  const familyWeights = new Map()

  if (!isSystemFont(headingFont)) {
    familyWeights.set(headingFont, new Set(headingWeights))
  }
  if (!isSystemFont(bodyFont)) {
    const existing = familyWeights.get(bodyFont) ?? new Set()
    for (const weight of bodyWeights) existing.add(weight)
    familyWeights.set(bodyFont, existing)
  }

  if (familyWeights.size === 0) return null

  const params = Array.from(familyWeights.entries()).map(([family, weights]) =>
    formatGoogleFontFamilyParam(family, Array.from(weights))
  )

  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`
}

async function checkFontLoaded(family, weight) {
  if (isSystemFont(family)) return 'system'
  if (typeof document === 'undefined' || !document.fonts) return 'unavailable'

  const descriptor = `${weight} 16px "${family}"`
  try {
    const loadedFaces = await document.fonts.load(descriptor)
    if (loadedFaces.some((face) => face.status === 'loaded') || document.fonts.check(descriptor)) {
      return 'loaded'
    }
    return 'fallback'
  } catch {
    return 'fallback'
  }
}

export function loadPairingFonts(pairing, onStatusChange) {
  if (!pairing || typeof document === 'undefined') {
    return () => {}
  }

  let cancelled = false
  const pairingId = pairing.id
  const headingWeights = pairing.recommendedHeadingWeights ?? [600, 700]
  const bodyWeights = pairing.recommendedBodyWeights ?? [400, 500]
  const primaryHeadingWeight = Math.max(...headingWeights, 400)
  const primaryBodyWeight = bodyWeights[0] ?? 400

  const url = buildGoogleFontsUrl({
    headingFont: pairing.headingFont,
    bodyFont: pairing.bodyFont,
    headingWeights,
    bodyWeights,
  })

  const verifyLoaded = async () => {
    const [heading, body] = await Promise.all([
      checkFontLoaded(pairing.headingFont, primaryHeadingWeight),
      checkFontLoaded(pairing.bodyFont, primaryBodyWeight),
    ])
    if (!cancelled && typeof onStatusChange === 'function') {
      onStatusChange({ pairingId, heading, body })
    }
  }

  if (!url) {
    verifyLoaded()
    return () => {
      cancelled = true
    }
  }

  let link = document.getElementById(FONT_STYLESHEET_ID)
  if (!link) {
    link = document.createElement('link')
    link.id = FONT_STYLESHEET_ID
    link.rel = 'stylesheet'
    document.head.appendChild(link)
  }

  const handleDone = () => {
    if (!cancelled) {
      verifyLoaded()
    }
  }

  link.addEventListener('load', handleDone, { once: true })
  link.addEventListener('error', handleDone, { once: true })

  if (link.getAttribute('href') === url) {
    verifyLoaded()
  } else {
    link.setAttribute('href', url)
  }

  return () => {
    cancelled = true
    link.removeEventListener('load', handleDone)
    link.removeEventListener('error', handleDone)
  }
}
