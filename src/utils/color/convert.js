/**
 * sRGB and OKLCH conversion utilities.
 *
 * Assumptions:
 * - sRGB channels are represented as 0-255 integers.
 * - OKLCH values use decimal L, C and degrees for H.
 * - OKLab/OKLCH constants follow the Bjorn Ottosson reference matrices.
 * - Numeric round trips are expected to have a small tolerance because HEX is
 *   quantized to 8-bit sRGB channels.
 * - Conversions do not silently adjust user-provided colors. Gamut handling is
 *   provided separately in gamut.js.
 */

const OKLAB_TO_LINEAR_SRGB_MATRIX = [
  [4.0767416621, -3.3077115913, 0.2309699292],
  [-1.2684380046, 2.6097574011, -0.3413193965],
  [-0.0041960863, -0.7034186147, 1.7076147010],
]

export function isValidHex(value) {
  if (typeof value !== 'string') return false
  return /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value)
}

export function normalizeHex(value) {
  if (!isValidHex(value)) {
    throw new TypeError(`Invalid HEX color: ${String(value)}`)
  }

  let hex = value.trim().replace(/^#/, '')
  if (hex.length === 3) {
    hex = hex.split('').map((character) => character + character).join('')
  }

  return `#${hex.toUpperCase()}`
}

export function hexToRgb(value) {
  const hex = normalizeHex(value).slice(1)
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
  }
}

export function rgbToHex(red, green, blue) {
  let r = red
  let g = green
  let b = blue

  if (
    red !== null &&
    typeof red === 'object' &&
    green === undefined &&
    blue === undefined
  ) {
    r = red.r
    g = red.g
    b = red.b
  }

  if ([r, g, b].some((channel) => (
    !Number.isFinite(channel) ||
    !Number.isInteger(channel) ||
    channel < 0 ||
    channel > 255
  ))) {
    throw new RangeError('RGB channels must be integers from 0 through 255')
  }

  const toHex = (channel) => channel.toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

export function srgbChannelToLinear(channel) {
  if (!Number.isFinite(channel) || channel < 0 || channel > 1) {
    throw new RangeError('sRGB channel must be a number from 0 through 1')
  }
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4
}

export function linearChannelToSrgb(channel) {
  if (!Number.isFinite(channel)) {
    throw new RangeError('Linear RGB channel must be finite')
  }
  return channel <= 0.0031308
    ? 12.92 * channel
    : 1.055 * (channel ** (1 / 2.4)) - 0.055
}

export function srgbToLinearRgb({ r, g, b }) {
  return {
    r: srgbChannelToLinear(r / 255),
    g: srgbChannelToLinear(g / 255),
    b: srgbChannelToLinear(b / 255),
  }
}

export function linearRgbToSrgb({ r, g, b }) {
  return {
    r: linearChannelToSrgb(r),
    g: linearChannelToSrgb(g),
    b: linearChannelToSrgb(b),
  }
}

export function linearSrgbToOklab({ r, g, b }) {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b

  const lRoot = Math.cbrt(l)
  const mRoot = Math.cbrt(m)
  const sRoot = Math.cbrt(s)

  return {
    L: 0.2104542553 * lRoot + 0.7936177850 * mRoot - 0.0040720468 * sRoot,
    a: 1.9779984951 * lRoot - 2.4285922050 * mRoot + 0.4505937099 * sRoot,
    b: 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.8086757660 * sRoot,
  }
}

export function oklabToLinearSrgb({ L, a, b }) {
  const lRoot = L + 0.3963377774 * a + 0.2158037573 * b
  const mRoot = L - 0.1055613458 * a - 0.0638541728 * b
  const sRoot = L - 0.0894841775 * a - 1.2914855480 * b

  const l = lRoot ** 3
  const m = mRoot ** 3
  const s = sRoot ** 3

  return {
    r: OKLAB_TO_LINEAR_SRGB_MATRIX[0][0] * l
      + OKLAB_TO_LINEAR_SRGB_MATRIX[0][1] * m
      + OKLAB_TO_LINEAR_SRGB_MATRIX[0][2] * s,
    g: OKLAB_TO_LINEAR_SRGB_MATRIX[1][0] * l
      + OKLAB_TO_LINEAR_SRGB_MATRIX[1][1] * m
      + OKLAB_TO_LINEAR_SRGB_MATRIX[1][2] * s,
    b: OKLAB_TO_LINEAR_SRGB_MATRIX[2][0] * l
      + OKLAB_TO_LINEAR_SRGB_MATRIX[2][1] * m
      + OKLAB_TO_LINEAR_SRGB_MATRIX[2][2] * s,
  }
}

export function oklabToOklch({ L, a, b }) {
  const c = Math.sqrt(a * a + b * b)
  let h = c < 1e-12 ? 0 : (Math.atan2(b, a) * 180) / Math.PI
  if (h < 0) h += 360

  return { l: L, c, h }
}

export function oklchToOklab({ l, c, h }) {
  validateOklch({ l, c, h })
  const radians = (h * Math.PI) / 180
  return {
    L: l,
    a: c * Math.cos(radians),
    b: c * Math.sin(radians),
  }
}

export function validateOklch({ l, c, h }) {
  if (!Number.isFinite(l) || l < 0 || l > 1) {
    throw new RangeError('OKLCH lightness must be a finite number from 0 through 1')
  }
  if (!Number.isFinite(c) || c < 0) {
    throw new RangeError('OKLCH chroma must be a finite number greater than or equal to 0')
  }
  if (!Number.isFinite(h) || h < 0 || h >= 360) {
    throw new RangeError('OKLCH hue must be a finite number from 0 (inclusive) through 360 (exclusive)')
  }
  return true
}

export function hexToOklch(value) {
  const rgb = srgbToLinearRgb(hexToRgb(value))
  return oklabToOklch(linearSrgbToOklab(rgb))
}

export function oklchToLinearSrgb(oklch) {
  return oklabToLinearSrgb(oklchToOklab(oklch))
}
