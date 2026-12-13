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
  calm: { chromaScale: 0.9, neutralScale: 0.12, secondaryChroma: 0.68, accentChroma: 0.86, lightOffset: 0.0 },
  bold: { chromaScale: 1.3, neutralScale: 0.07, secondaryChroma: 0.9, accentChroma: 1.2, lightOffset: 0.015 },
  minimal: { chromaScale: 0.76, neutralScale: 0.035, secondaryChroma: 0.52, accentChroma: 0.72, lightOffset: 0.0 },
  playful: { chromaScale: 1.2, neutralScale: 0.1, secondaryChroma: 0.96, accentChroma: 1.14, lightOffset: 0.035 },
  elegant: { chromaScale: 0.92, neutralScale: 0.075, secondaryChroma: 0.62, accentChroma: 0.86, lightOffset: -0.02 },
  earthy: { chromaScale: 0.9, neutralScale: 0.13, secondaryChroma: 0.72, accentChroma: 0.82, lightOffset: -0.015 },
})

const CONTEXT_PROFILES = Object.freeze({
  'landing-page': { chromaScale: 1.04, neutralScale: 1, secondaryScale: 0.82, accentScale: 1.04, surfaceDelta: 0.045 },
  'saas-dashboard': { chromaScale: 0.92, neutralScale: 0.8, secondaryScale: 0.7, accentScale: 0.82, surfaceDelta: 0.065 },
  portfolio: { chromaScale: 1.08, neutralScale: 0.95, secondaryScale: 0.9, accentScale: 1.05, surfaceDelta: 0.05 },
  blog: { chromaScale: 0.82, neutralScale: 0.72, secondaryScale: 0.68, accentScale: 0.78, surfaceDelta: 0.04 },
  ecommerce: { chromaScale: 1.08, neutralScale: 1, secondaryScale: 0.78, accentScale: 1.14, surfaceDelta: 0.05 },
  'student-project': { chromaScale: 1.02, neutralScale: 1.08, secondaryScale: 0.88, accentScale: 0.98, surfaceDelta: 0.055 },
})

const DEFAULT_PROFILE = Object.freeze({
  chromaScale: 1,
  neutralScale: 0.08,
  secondaryChroma: 0.72,
  accentChroma: 0.96,
  lightOffset: 0,
})

const MOOD_EXPLANATIONS = Object.freeze({
  calm: 'A softer relationship between the seed and supporting colors keeps emphasis balanced without washing out the palette.',
  bold: 'Stronger chroma and clearer emphasis make key actions and focal areas more assertive.',
  minimal: 'Restrained supporting colors and a quieter accent leave a clear, simple hierarchy.',
  playful: 'Brighter supporting colors and more varied emphasis make the palette feel expressive.',
  elegant: 'Controlled chroma and a reserved accent create a more refined, measured balance.',
  earthy: 'Grounded supporting colors and softly tinted neutrals keep the palette composed.',
})

const CONTEXT_EXPLANATIONS = Object.freeze({
  'landing-page': 'A distinct primary and a more noticeable accent support a clear headline and call-to-action hierarchy.',
  'saas-dashboard': 'Quieter supporting colors and more separated surfaces support dense information and repeated controls.',
  portfolio: 'More expressive supporting colors give personal work room to stand out while keeping reading surfaces quiet.',
  blog: 'Lower supporting chroma and restrained accents keep attention on long-form reading.',
  ecommerce: 'A stronger accent and clear primary emphasis help product and purchase actions stand apart.',
  'student-project': 'A balanced, flexible hierarchy gives a project room for labels, content, and a visible main action.',
})

const SCHEME_EXPLANATIONS = Object.freeze({
  analogous: 'Neighboring hues keep supporting colors related while the seed remains the main color.',
  complementary: 'The seed and its opposing hue create focused contrast; the opposing hue is reserved for the accent.',
  triadic: 'Three evenly spaced hues add variety, with supporting colors softened around the seed.',
  'split-complementary': 'Two hues near the seed’s opposite provide contrast with less direct opposition.',
  'tetradic-square': 'Four evenly spaced hues offer variety; the semantic roles keep one color dominant.',
  'tetradic-rectangle': 'A rectangular four-hue relationship adds variety while the role hierarchy keeps the palette controlled.',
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

function ensureContrast(seedOklch, initialL, chromaScale, surfaces, minRatio) {
  let closest = null

  for (let step = 0; step <= 200; step += 1) {
    const lightness = step / 200
    const candidate = createTintedNeutral(seedOklch, lightness, chromaScale)
    if (!surfaces.every((surface) => getContrastRatio(candidate.hex, surface.hex) >= minRatio)) {
      continue
    }

    const distance = Math.abs(lightness - initialL)
    if (!closest || distance < closest.distance) {
      closest = { candidate, distance }
    }
  }

  if (!closest) {
    throw new Error(`Unable to derive a palette color with ${minRatio}:1 contrast`)
  }
  return closest.candidate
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
  const contextProfile = CONTEXT_PROFILES[options.designContext] ?? CONTEXT_PROFILES['landing-page']
  const variationIndex = Number.isInteger(options.variationIndex) && options.variationIndex > 0
    ? options.variationIndex
    : 0
  const variationStep = variationIndex % 6
  const variationCycle = Math.floor(variationIndex / 6)
  const cycleLightnessOffset = variationCycle === 0
    ? 0
    : ((variationCycle % 7) - 3) * 0.012
  const cycleChromaScale = 1 + (variationCycle % 9) * 0.025

  const neutralChromaScale = isDark
    ? moodProfile.neutralScale * contextProfile.neutralScale * 0.85
    : moodProfile.neutralScale * contextProfile.neutralScale

  const background = createTintedNeutral(
    seedOklch,
    isDark ? 0.145 : 0.985,
    neutralChromaScale
  )
  const surface = createTintedNeutral(
    seedOklch,
    isDark ? 0.145 + contextProfile.surfaceDelta : 0.985 - contextProfile.surfaceDelta,
    neutralChromaScale
  )
  const text = ensureContrast(
    seedOklch,
    isDark ? 0.955 : 0.18,
    neutralChromaScale,
    [background, surface],
    7,
  )
  const mutedText = ensureContrast(
    seedOklch,
    isDark ? 0.75 : 0.4,
    neutralChromaScale,
    [background, surface],
    4.5,
  )
  const border = ensureContrast(
    seedOklch,
    isDark ? 0.45 : 0.63,
    neutralChromaScale,
    [background, surface],
    3
  )

  const seedIsBright = seedOklch.l > 0.55
  const effectiveChroma = baseChroma * moodProfile.chromaScale * contextProfile.chromaScale * cycleChromaScale
  const secondaryBaseChroma = clamp(
    effectiveChroma * moodProfile.secondaryChroma * contextProfile.secondaryScale,
    0.055,
    0.24
  )
  const accentBaseChroma = clamp(
    effectiveChroma * moodProfile.accentChroma * contextProfile.accentScale,
    0.06,
    0.25
  )

  let secondaryL = isDark
    ? (seedIsBright ? 0.5 : 0.74)
    : (seedIsBright ? 0.41 : 0.68)
  let accentL = isDark
    ? (seedIsBright ? 0.74 : 0.68)
    : (seedIsBright ? 0.58 : 0.57)

  secondaryL = clamp(secondaryL + moodProfile.lightOffset + cycleLightnessOffset, 0.34, 0.8)
  accentL = clamp(accentL + moodProfile.lightOffset - cycleLightnessOffset, 0.38, 0.78)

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
  } else if (variationStep === 4) {
    secondaryL = clamp(secondaryL + 0.055, 0.34, 0.8)
    accentL = clamp(accentL - 0.045, 0.38, 0.78)
  } else if (variationStep === 5) {
    secondaryL = clamp(secondaryL - 0.045, 0.34, 0.8)
    accentL = clamp(accentL + 0.055, 0.38, 0.78)
  }

  const swapHues = variationStep >= 2 && scheme !== 'complementary'
  const secondaryHue = normalizeHue(seedOklch.h + (swapHues ? hueOffsets.accent : hueOffsets.secondary))
  const accentHue = normalizeHue(seedOklch.h + (swapHues ? hueOffsets.secondary : hueOffsets.accent))

  const rawSecondary = colorFromOklch({
    l: secondaryL,
    c: secondaryBaseChroma * (variationStep === 2 ? 1.12 : variationStep === 5 ? 0.88 : 1),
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
    c: accentBaseChroma * (variationStep === 1 ? 0.86 : variationStep === 4 ? 1.12 : 1),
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
 * When mood is omitted, a balanced default mood profile is used.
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
    designContext,
    variationIndex,
  }

  return {
    seed: normalizedSeed,
    scheme,
    designContext,
    schemeColors: getSchemeColors(primary, seedOklch, scheme, baseChroma),
    explanation: {
      harmony: SCHEME_EXPLANATIONS[scheme],
      mood: MOOD_EXPLANATIONS[mood] ?? 'The palette uses a balanced default color treatment.',
      context: CONTEXT_EXPLANATIONS[designContext] ?? 'A balanced default hierarchy keeps the palette adaptable to this project.',
      roles: {
        primary: 'Main brand color and strongest recurring action.',
        secondary: 'Supporting emphasis for grouped content and secondary actions.',
        accent: 'Limited focal emphasis for highlights and small calls to action.',
      },
    },
    variants: {
      light: createVariant(primary, seedOklch, scheme, baseChroma, 'light', options),
      dark: createVariant(primary, seedOklch, scheme, baseChroma, 'dark', options),
    },
  }
}
