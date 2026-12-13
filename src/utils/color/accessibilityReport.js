import { getContrastResult, getReadableInk } from './contrast.js'
import { hexToOklch, normalizeHex } from './convert.js'
import { gamutMapOklch, oklchToHex } from './gamut.js'

const COLOR_ROLE_LABELS = Object.freeze({
  background: 'Background',
  surface: 'Surface',
  primary: 'Primary',
  secondary: 'Secondary',
  accent: 'Accent',
  text: 'Text',
  mutedText: 'Muted text',
  border: 'Border',
})

const PREVIEW_CONTRAST_PAIRS = Object.freeze([
  {
    id: 'text-on-background',
    label: 'Body text on page background',
    foregroundRole: 'text',
    backgroundRole: 'background',
    fontSizePx: 16,
    isBold: false,
  },
  {
    id: 'text-on-surface',
    label: 'Navigation text on surface',
    foregroundRole: 'text',
    backgroundRole: 'surface',
    fontSizePx: 8,
    isBold: false,
  },
  {
    id: 'large-text-on-background',
    label: 'Large heading on page background',
    foregroundRole: 'text',
    backgroundRole: 'background',
    fontSizePx: 32,
    isBold: true,
  },
  {
    id: 'muted-text-on-surface',
    label: 'Supporting text on surface',
    foregroundRole: 'mutedText',
    backgroundRole: 'surface',
    fontSizePx: 10,
    isBold: false,
  },
  {
    id: 'muted-text-on-background',
    label: 'Supporting text on page background',
    foregroundRole: 'mutedText',
    backgroundRole: 'background',
    fontSizePx: 10,
    isBold: false,
  },
  {
    id: 'primary-on-surface',
    label: 'Primary label on surface',
    foregroundRole: 'primary',
    backgroundRole: 'surface',
    fontSizePx: 12,
    isBold: true,
  },
  {
    id: 'large-text-on-surface',
    label: 'Large heading on surface',
    foregroundRole: 'text',
    backgroundRole: 'surface',
    fontSizePx: 32,
    isBold: true,
  },
  {
    id: 'button-label',
    label: 'Primary button label on fill',
    foregroundCandidates: 'primary',
    backgroundRole: 'primary',
    fontSizePx: 10,
    isBold: true,
  },
  {
    id: 'accent-button-label',
    label: 'Accent button label on fill',
    foregroundCandidates: 'accent',
    backgroundRole: 'accent',
    fontSizePx: 10,
    isBold: true,
  },
  {
    id: 'secondary-button-label',
    label: 'Secondary button label on fill',
    foregroundCandidates: 'secondary',
    backgroundRole: 'secondary',
    fontSizePx: 10,
    isBold: true,
  },
  {
    id: 'button-fill',
    label: 'Primary button fill against surface',
    foregroundRole: 'primary',
    backgroundRole: 'surface',
    elementType: 'ui',
  },
  {
    id: 'accent-fill',
    label: 'Accent fill against surface',
    foregroundRole: 'accent',
    backgroundRole: 'surface',
    elementType: 'ui',
  },
  {
    id: 'secondary-fill',
    label: 'Secondary fill against surface',
    foregroundRole: 'secondary',
    backgroundRole: 'surface',
    elementType: 'ui',
  },
  {
    id: 'border-on-surface',
    label: 'Preview border against surface',
    foregroundRole: 'border',
    backgroundRole: 'surface',
    elementType: 'ui',
  },
  {
    id: 'border-on-canvas',
    label: 'Preview frame border against canvas',
    foregroundRole: 'border',
    backgroundRole: 'background',
    elementType: 'ui',
  },
  {
    id: 'primary-illustration-shape',
    label: 'Primary illustration shape against accent',
    foregroundRole: 'primary',
    backgroundRole: 'accent',
    elementType: 'graphic',
  },
  {
    id: 'secondary-illustration-shape',
    label: 'Secondary illustration shape against accent',
    foregroundRole: 'secondary',
    backgroundRole: 'accent',
    elementType: 'graphic',
  },
  {
    id: 'secondary-shape-overlap',
    label: 'Secondary shape where it overlaps the primary shape',
    foregroundRole: 'secondary',
    backgroundRole: 'primary',
    elementType: 'graphic',
  },
  {
    id: 'illustration-outline',
    label: 'Illustration outline against accent',
    foregroundRole: 'background',
    backgroundRole: 'accent',
    elementType: 'graphic',
  },
  {
    id: 'illustration-outline-overlap',
    label: 'Illustration outline where it overlaps the primary shape',
    foregroundRole: 'background',
    backgroundRole: 'primary',
    elementType: 'graphic',
  },
  {
    id: 'illustration-label',
    label: 'Illustration label on accent',
    foregroundRole: 'text',
    backgroundRole: 'accent',
    fontSizePx: 6,
    isBold: false,
  },
])

function getRoleHex(palette, role) {
  const color = palette[role]
  const hex = typeof color === 'string' ? color : color?.hex
  if (typeof hex !== 'string') {
    throw new TypeError(`Palette role "${role}" must contain a HEX color`)
  }
  return normalizeHex(hex)
}

function getButtonInk(palette, fillRole) {
  const candidates = fillRole === 'secondary'
    ? [palette.text, palette.background, '#111614', '#000000', '#FFFFFF']
    : [palette.background, palette.text, '#FFFFFF', '#111614', '#000000']
  return getReadableInk(palette[fillRole], candidates)
}

function findNearestPassingColor({
  foregroundHex,
  backgroundHex,
  fontSizePx,
  isBold,
  elementType,
  level,
}) {
  const originalOklch = hexToOklch(foregroundHex)
  let nearest = null

  for (let step = 0; step <= 2000; step += 1) {
    const mapped = gamutMapOklch({
      l: step / 2000,
      c: originalOklch.c,
      h: originalOklch.h,
    })
    const hex = oklchToHex(mapped)
    const result = getContrastResult({
      foregroundHex: hex,
      backgroundHex,
      fontSizePx,
      isBold,
      elementType,
    })
    const passes = level === 'AAA' ? result.passesAAA : result.passesAA

    if (!passes) continue

    const exportedOklch = hexToOklch(hex)
    const distance = Math.hypot(
      exportedOklch.l - originalOklch.l,
      exportedOklch.c - originalOklch.c
    )
    if (nearest && distance >= nearest.distance) continue

    nearest = {
      hex,
      ratio: result.ratio,
      oklch: exportedOklch,
      distance,
    }
  }

  if (!nearest) return null
  return {
    hex: nearest.hex,
    ratio: nearest.ratio,
    oklch: nearest.oklch,
  }
}

function getSuggestions(check) {
  const suggestions = {}
  if (!check.result.passesAA) {
    suggestions.aa = findNearestPassingColor({ ...check, level: 'AA' })
  }
  if (check.elementType === 'text' && !check.result.passesAAA) {
    suggestions.aaa = findNearestPassingColor({ ...check, level: 'AAA' })
  }
  return suggestions
}

export function getPaletteAccessibilityReport(palette) {
  if (!palette || typeof palette !== 'object') {
    throw new TypeError('A semantic palette is required')
  }

  const colors = Object.fromEntries(
    Object.keys(COLOR_ROLE_LABELS).map((role) => [role, getRoleHex(palette, role)])
  )

  const checks = PREVIEW_CONTRAST_PAIRS.map((pair) => {
    const foregroundHex = pair.foregroundCandidates
      ? getButtonInk(colors, pair.foregroundCandidates)
      : colors[pair.foregroundRole]
    const backgroundHex = colors[pair.backgroundRole]
    const elementType = pair.elementType ?? 'text'
    const result = getContrastResult({
      foregroundHex,
      backgroundHex,
      fontSizePx: pair.fontSizePx,
      isBold: pair.isBold,
      elementType,
    })
    const check = {
      ...pair,
      elementType,
      foregroundHex,
      backgroundHex,
      foregroundLabel: pair.foregroundCandidates
        ? 'Button label'
        : COLOR_ROLE_LABELS[pair.foregroundRole],
      backgroundLabel: COLOR_ROLE_LABELS[pair.backgroundRole],
      result,
    }

    return {
      ...check,
      suggestions: getSuggestions(check),
    }
  })

  const textChecks = checks.filter((check) => check.elementType === 'text')
  return {
    checks,
    summary: {
      total: checks.length,
      aaPassed: checks.filter((check) => check.result.passesAA).length,
      aaFailed: checks.filter((check) => !check.result.passesAA).length,
      aaaTotal: textChecks.length,
      aaaPassed: textChecks.filter((check) => check.result.passesAAA).length,
      aaaFailed: textChecks.filter((check) => !check.result.passesAAA).length,
      allPreviewChecksPass: checks.every((check) => check.result.passesAA),
    },
  }
}
