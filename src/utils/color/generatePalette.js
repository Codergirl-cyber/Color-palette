import { getContrastRatio } from './contrast.js'
import { hexToOklch, normalizeHex, oklchToOklab } from './convert.js'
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

const MOOD_PROFILES = Object.freeze({
  calm: { chromaScale: 0.94, neutralScale: 0.09, secondaryChroma: 0.72, accentChroma: 0.96, lightOffset: 0.0 },
  bold: { chromaScale: 1.24, neutralScale: 0.08, secondaryChroma: 0.84, accentChroma: 1.16, lightOffset: 0.02 },
  minimal: { chromaScale: 0.78, neutralScale: 0.035, secondaryChroma: 0.52, accentChroma: 0.9, lightOffset: 0.0 },
  playful: { chromaScale: 1.16, neutralScale: 0.1, secondaryChroma: 0.82, accentChroma: 1.14, lightOffset: 0.04 },
  elegant: { chromaScale: 0.98, neutralScale: 0.075, secondaryChroma: 0.66, accentChroma: 0.98, lightOffset: -0.02 },
  earthy: { chromaScale: 0.96, neutralScale: 0.1, secondaryChroma: 0.72, accentChroma: 0.96, lightOffset: -0.01 },
})

const DEFAULT_PROFILE = Object.freeze({
  chromaScale: 1,
  neutralScale: 0.08,
  secondaryChroma: 0.72,
  accentChroma: 0.96,
  lightOffset: 0,
})

// Research-informed OKLCH seed anchors per mood (hue, lightness, chroma).
// Mood guides candidate selection rather than acting as a rigid 1:1 rule.
const MOOD_SEED_CANDIDATES = Object.freeze({
  calm: Object.freeze([
    { l: 0.5, c: 0.105, h: 192 },
    { l: 0.48, c: 0.12, h: 244 },
    { l: 0.51, c: 0.1, h: 156 },
    { l: 0.49, c: 0.115, h: 215 },
    { l: 0.47, c: 0.11, h: 266 },
    { l: 0.52, c: 0.095, h: 142 },
  ]),
  bold: Object.freeze([
    { l: 0.51, c: 0.185, h: 256 },
    { l: 0.52, c: 0.185, h: 26 },
    { l: 0.53, c: 0.165, h: 154 },
    { l: 0.49, c: 0.18, h: 296 },
    { l: 0.55, c: 0.16, h: 344 },
    { l: 0.54, c: 0.155, h: 212 },
  ]),
  minimal: Object.freeze([
    { l: 0.43, c: 0.06, h: 232 },
    { l: 0.45, c: 0.055, h: 164 },
    { l: 0.44, c: 0.05, h: 72 },
    { l: 0.42, c: 0.065, h: 252 },
    { l: 0.46, c: 0.055, h: 118 },
    { l: 0.43, c: 0.06, h: 304 },
  ]),
  playful: Object.freeze([
    { l: 0.58, c: 0.165, h: 46 },
    { l: 0.56, c: 0.17, h: 14 },
    { l: 0.55, c: 0.16, h: 226 },
    { l: 0.57, c: 0.155, h: 156 },
    { l: 0.55, c: 0.175, h: 288 },
    { l: 0.59, c: 0.15, h: 186 },
  ]),
  elegant: Object.freeze([
    { l: 0.42, c: 0.125, h: 16 },
    { l: 0.41, c: 0.13, h: 258 },
    { l: 0.44, c: 0.11, h: 154 },
    { l: 0.42, c: 0.125, h: 318 },
    { l: 0.45, c: 0.105, h: 66 },
    { l: 0.43, c: 0.115, h: 206 },
  ]),
  earthy: Object.freeze([
    { l: 0.5, c: 0.125, h: 40 },
    { l: 0.49, c: 0.115, h: 128 },
    { l: 0.52, c: 0.12, h: 58 },
    { l: 0.48, c: 0.11, h: 148 },
    { l: 0.47, c: 0.125, h: 24 },
    { l: 0.51, c: 0.105, h: 98 },
  ]),
})

const CONTEXT_SEED_ADJUSTMENTS = Object.freeze({
  'landing-page': { indexShift: 0, lDelta: 0.0, cScale: 1.04 },
  'saas-dashboard': { indexShift: 1, lDelta: -0.01, cScale: 1.08 },
  portfolio: { indexShift: 2, lDelta: -0.02, cScale: 1.0 },
  blog: { indexShift: 3, lDelta: -0.03, cScale: 0.94 },
  ecommerce: { indexShift: 4, lDelta: 0.01, cScale: 1.1 },
  'student-project': { indexShift: 5, lDelta: 0.02, cScale: 1.05 },
})

const SCHEME_KEYS = Object.freeze(Object.keys(SCHEME_HUE_OFFSETS))

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function normalizeHue(hue) {
  return ((hue % 360) + 360) % 360
}

function colorFromOklch(oklch) {
  const mapped = gamutMapOklch({
    l: clamp(oklch.l, 0, 1),
    c: Math.max(0, oklch.c),
    h: normalizeHue(oklch.h),
  })
  const hex = oklchToHex(mapped)
  return { hex, oklch: hexToOklch(hex) }
}

function oklabDistance(first, second) {
  const lab1 = oklchToOklab(first.oklch)
  const lab2 = oklchToOklab(second.oklch)
  return Math.hypot(lab1.L - lab2.L, lab1.a - lab2.a, lab1.b - lab2.b)
}

function createTintedNeutral(seedOklch, lightness, chromaScale = 0.08) {
  const chroma = seedOklch.c < 0.005
    ? 0
    : Math.min(seedOklch.c * chromaScale, 0.014)
  return colorFromOklch({
    l: lightness,
    c: chroma,
    h: seedOklch.h,
  })
}

function ensureTextContrast(seedOklch, initialL, chromaScale, surfaces, minRatio, isDark) {
  let candidateL = initialL
  let candidate = createTintedNeutral(seedOklch, candidateL, chromaScale)
  const step = isDark ? 0.02 : -0.02

  for (let i = 0; i < 12; i += 1) {
    const passesAll = surfaces.every(
      (bg) => getContrastRatio(candidate.hex, bg.hex) >= minRatio
    )
    if (passesAll) return candidate
    candidateL = clamp(candidateL + step, 0.04, 0.99)
    candidate = createTintedNeutral(seedOklch, candidateL, chromaScale)
  }
  return candidate
}

function ensureDistinctRoleColor({
  target,
  anchors,
  hue,
  baseChroma,
  isDark,
  minDistance = 0.12,
}) {
  if (anchors.every((anchor) => oklabDistance(target, anchor) >= minDistance)) {
    return target
  }

  const candidateLightnesses = isDark
    ? [0.76, 0.64, 0.82, 0.52, 0.42, 0.88]
    : [0.68, 0.44, 0.74, 0.36, 0.58, 0.8]
  const candidateChromas = [baseChroma, baseChroma * 1.25, baseChroma * 0.7]

  let best = target
  let bestMinDist = Math.min(...anchors.map((a) => oklabDistance(target, a)))

  for (const l of candidateLightnesses) {
    for (const c of candidateChromas) {
      const candidate = colorFromOklch({ l, c, h: hue })
      const dist = Math.min(...anchors.map((a) => oklabDistance(candidate, a)))
      if (dist > bestMinDist) {
        best = candidate
        bestMinDist = dist
        if (dist >= minDistance) return best
      }
    }
  }

  return best
}

function getSchemeColors(seed, seedOklch, scheme, baseChroma) {
  return SCHEME_HUE_OFFSETS[scheme].map((offset, index) => {
    if (offset === 0) return { offset, color: seed }

    const chromaScale = Math.max(0.55, 0.92 - (index - 1) * 0.12)
    return {
      offset,
      color: colorFromOklch({
        l: 0.6,
        c: baseChroma * chromaScale,
        h: normalizeHue(seedOklch.h + offset),
      }),
    }
  })
}

function createVariant(seed, seedOklch, scheme, baseChroma, appearance, options = {}) {
  const isDark = appearance === 'dark'
  const hueOffsets = ROLE_HUE_OFFSETS[scheme]
  const moodProfile = options.mood && Object.hasOwn(MOOD_PROFILES, options.mood)
    ? MOOD_PROFILES[options.mood]
    : DEFAULT_PROFILE
  const variationStep = Number.isInteger(options.variationIndex) && options.variationIndex > 0
    ? options.variationIndex % 4
    : 0

  const neutralChromaScale = isDark
    ? moodProfile.neutralScale * 0.85
    : moodProfile.neutralScale

  const background = createTintedNeutral(
    seedOklch,
    isDark ? 0.145 : 0.985,
    neutralChromaScale
  )
  const surface = createTintedNeutral(
    seedOklch,
    isDark ? 0.21 : 0.945,
    neutralChromaScale
  )
  const text = ensureTextContrast(
    seedOklch,
    isDark ? 0.955 : 0.18,
    neutralChromaScale,
    [background, surface],
    7,
    isDark
  )
  const mutedText = ensureTextContrast(
    seedOklch,
    isDark ? 0.75 : 0.4,
    neutralChromaScale,
    [background, surface],
    4.5,
    isDark
  )
  const border = createTintedNeutral(
    seedOklch,
    isDark ? 0.45 : 0.63,
    neutralChromaScale
  )

  const seedIsBright = seedOklch.l > 0.55
  const effectiveChroma = baseChroma * moodProfile.chromaScale
  const secondaryBaseChroma = effectiveChroma * moodProfile.secondaryChroma
  const accentBaseChroma = effectiveChroma * moodProfile.accentChroma

  let secondaryL = isDark
    ? (seedIsBright ? 0.5 : 0.74)
    : (seedIsBright ? 0.41 : 0.68)
  let accentL = isDark
    ? (seedIsBright ? 0.74 : 0.68)
    : (seedIsBright ? 0.58 : 0.57)

  secondaryL = clamp(secondaryL + moodProfile.lightOffset, 0.34, 0.8)
  accentL = clamp(accentL + moodProfile.lightOffset, 0.38, 0.78)

  if (variationStep === 1) {
    secondaryL = isDark
      ? (seedIsBright ? 0.74 : 0.44)
      : (seedIsBright ? 0.74 : 0.36)
  } else if (variationStep === 2) {
    accentL = clamp(accentL + (isDark ? -0.1 : 0.12), 0.38, 0.8)
  } else if (variationStep === 3) {
    const swappedL = secondaryL
    secondaryL = accentL
    accentL = swappedL
  }

  const swapHues = variationStep >= 2 && scheme !== 'complementary'
  const secondaryHue = normalizeHue(seedOklch.h + (swapHues ? hueOffsets.accent : hueOffsets.secondary))
  const accentHue = normalizeHue(seedOklch.h + (swapHues ? hueOffsets.secondary : hueOffsets.accent))

  const rawSecondary = colorFromOklch({
    l: secondaryL,
    c: secondaryBaseChroma,
    h: secondaryHue,
  })
  const secondary = ensureDistinctRoleColor({
    target: rawSecondary,
    anchors: [seed],
    hue: secondaryHue,
    baseChroma: secondaryBaseChroma,
    isDark,
    minDistance: 0.13,
  })

  const rawAccent = colorFromOklch({
    l: accentL,
    c: accentBaseChroma,
    h: accentHue,
  })
  const accent = ensureDistinctRoleColor({
    target: rawAccent,
    anchors: [seed, secondary],
    hue: accentHue,
    baseChroma: accentBaseChroma,
    isDark,
    minDistance: 0.14,
  })

  return {
    background,
    surface,
    primary: seed,
    secondary,
    accent,
    text,
    mutedText,
    border,
  }
}

/**
 * Derive a default sRGB HEX seed color from mood, project context, and scheme.
 * Cycles through curated OKLCH candidates when variationIndex increases.
 */
export function getDefaultSeedColor({
  mood = 'calm',
  designContext = 'landing-page',
  scheme = 'analogous',
  variationIndex = 0,
} = {}) {
  const candidates = MOOD_SEED_CANDIDATES[mood] ?? MOOD_SEED_CANDIDATES.calm
  const contextAdj = CONTEXT_SEED_ADJUSTMENTS[designContext] ?? CONTEXT_SEED_ADJUSTMENTS['landing-page']
  const schemeIndex = Math.max(0, SCHEME_KEYS.indexOf(scheme))
  const safeVariation = Number.isInteger(variationIndex) && variationIndex >= 0 ? variationIndex : 0

  const candidateIndex = (contextAdj.indexShift + schemeIndex + safeVariation) % candidates.length
  const cycleCount = Math.floor((contextAdj.indexShift + schemeIndex + safeVariation) / candidates.length)
  const base = candidates[candidateIndex]

  const seed = colorFromOklch({
    l: clamp(base.l + contextAdj.lDelta, 0.35, 0.64),
    c: clamp(base.c * contextAdj.cScale, 0.04, 0.21),
    h: normalizeHue(base.h + cycleCount * 14 + schemeIndex * 4),
  })

  return seed.hex
}

/**
 * Generate light and dark semantic palettes from an sRGB HEX seed.
 * When mood is omitted, designContext is retained as metadata only.
 */
export function generatePalette({
  seed,
  scheme,
  designContext,
  mood,
  variationIndex = 0,
} = {}) {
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
  const baseChroma = Math.max(0.11, Math.min(Math.max(seedOklch.c, 0.11), 0.21))
  const primary = {
    hex: normalizedSeed,
    oklch: seedOklch,
  }
  const options = {
    mood: typeof mood === 'string' && Object.hasOwn(MOOD_PROFILES, mood) ? mood : undefined,
    variationIndex,
  }

  return {
    seed: normalizedSeed,
    scheme,
    designContext,
    schemeColors: getSchemeColors(primary, seedOklch, scheme, baseChroma),
    variants: {
      light: createVariant(primary, seedOklch, scheme, baseChroma, 'light', options),
      dark: createVariant(primary, seedOklch, scheme, baseChroma, 'dark', options),
    },
  }
}
