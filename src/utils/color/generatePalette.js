import { hexToOklch, normalizeHex } from './convert.js'
import { gamutMapOklch, oklchToHex } from './gamut.js'

export const SCHEME_HUE_OFFSETS = Object.freeze({
  analogous: Object.freeze([-30, 0, 30]),
  complementary: Object.freeze([0, 180]),
  triadic: Object.freeze([0, 120, 240]),
  'split-complementary': Object.freeze([0, 150, 210]),
  'tetradic-square': Object.freeze([0, 90, 180, 270]),
  'tetradic-rectangle': Object.freeze([0, 60, 180, 240]),
})

const ROLE_HUE_OFFSETS = Object.freeze({
  analogous: { secondary: 30, accent: -30 },
  complementary: { secondary: 0, accent: 180 },
  triadic: { secondary: 120, accent: 240 },
  'split-complementary': { secondary: 150, accent: 210 },
  'tetradic-square': { secondary: 90, accent: 180 },
  'tetradic-rectangle': { secondary: 60, accent: 180 },
})

function normalizeHue(hue) {
  return ((hue % 360) + 360) % 360
}

function colorFromOklch(oklch) {
  const mapped = gamutMapOklch(oklch)
  const hex = oklchToHex(mapped)
  return { hex, oklch: hexToOklch(hex) }
}

function createTintedNeutral(seedOklch, lightness, chromaScale = 0.08) {
  const chroma = seedOklch.c < 0.005
    ? 0
    : Math.min(seedOklch.c * chromaScale, 0.012)
  return colorFromOklch({
    l: lightness,
    c: chroma,
    h: seedOklch.h,
  })
}

function getSchemeColors(seed, seedOklch, scheme, baseChroma) {
  return SCHEME_HUE_OFFSETS[scheme].map((offset, index) => {
    if (offset === 0) return { offset, color: seed }

    const chromaScale = Math.max(0.35, 0.72 - (index - 1) * 0.12)
    return {
      offset,
      color: colorFromOklch({
        l: 0.62,
        c: baseChroma * chromaScale,
        h: normalizeHue(seedOklch.h + offset),
      }),
    }
  })
}

function createVariant(seed, seedOklch, scheme, baseChroma, appearance) {
  const isDark = appearance === 'dark'
  const hueOffsets = ROLE_HUE_OFFSETS[scheme]
  const neutralChromaScale = isDark ? 0.07 : 0.08

  return {
    background: createTintedNeutral(
      seedOklch,
      isDark ? 0.16 : 0.985,
      neutralChromaScale
    ),
    surface: createTintedNeutral(
      seedOklch,
      isDark ? 0.22 : 0.96,
      neutralChromaScale
    ),
    primary: seed,
    secondary: colorFromOklch({
      l: isDark ? 0.72 : 0.56,
      c: baseChroma * (isDark ? 0.56 : 0.7),
      h: normalizeHue(seedOklch.h + hueOffsets.secondary),
    }),
    accent: colorFromOklch({
      l: isDark ? 0.7 : 0.62,
      c: baseChroma * (isDark ? 0.42 : 0.55),
      h: normalizeHue(seedOklch.h + hueOffsets.accent),
    }),
    text: createTintedNeutral(
      seedOklch,
      isDark ? 0.95 : 0.19,
      neutralChromaScale
    ),
    mutedText: createTintedNeutral(
      seedOklch,
      isDark ? 0.74 : 0.43,
      neutralChromaScale
    ),
    border: createTintedNeutral(
      seedOklch,
      isDark ? 0.38 : 0.86,
      neutralChromaScale
    ),
  }
}

/**
 * Generate light and dark semantic palettes from an sRGB HEX seed.
 * The design context is retained as metadata and does not influence color math.
 */
export function generatePalette({ seed, scheme, designContext } = {}) {
  if (typeof seed !== 'string') {
    throw new TypeError('seed must be an sRGB HEX color string')
  }
  if (typeof scheme !== 'string' || !Object.hasOwn(SCHEME_HUE_OFFSETS, scheme)) {
    throw new RangeError(
      `Unsupported color scheme: ${String(scheme)}. Supported schemes: ${Object.keys(SCHEME_HUE_OFFSETS).join(', ')}`
    )
  }
  if (typeof designContext !== 'string' || designContext.trim() === '') {
    throw new TypeError('designContext must be a non-empty string')
  }

  const normalizedSeed = normalizeHex(seed)
  const seedOklch = hexToOklch(normalizedSeed)
  const baseChroma = Math.max(0.08, Math.min(seedOklch.c, 0.2))
  const primary = {
    hex: normalizedSeed,
    oklch: seedOklch,
  }

  return {
    seed: normalizedSeed,
    scheme,
    designContext,
    schemeColors: getSchemeColors(primary, seedOklch, scheme, baseChroma),
    variants: {
      light: createVariant(primary, seedOklch, scheme, baseChroma, 'light'),
      dark: createVariant(primary, seedOklch, scheme, baseChroma, 'dark'),
    },
  }
}
