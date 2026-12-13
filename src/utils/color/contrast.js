/**
 * Exact WCAG 2.x sRGB relative-luminance and contrast utilities.
 *
 * Text classification follows WCAG:
 * - large text: at least 24px regular
 * - large text: at least 18.66px bold (displayed as 18.67px in the threshold)
 * - UI/meaningful graphics: 3:1
 */

import { hexToRgb, isValidHex } from './convert.js'

export function srgbChannelToRelativeLuminance(channel) {
  if (!Number.isInteger(channel) || channel < 0 || channel > 255) {
    throw new RangeError('sRGB channel must be an integer from 0 through 255')
  }
  const srgb = channel / 255
  const linear = srgb <= 0.04045
    ? srgb / 12.92
    : ((srgb + 0.055) / 1.055) ** 2.4
  return linear
}

export function getRelativeLuminance(value) {
  let rgb
  if (typeof value === 'string') {
    if (!isValidHex(value)) throw new TypeError(`Invalid HEX color: ${String(value)}`)
    rgb = hexToRgb(value)
  } else if (value && typeof value === 'object') {
    rgb = value
  } else {
    throw new TypeError('Color must be a HEX string or RGB object')
  }

  const r = srgbChannelToRelativeLuminance(rgb.r)
  const g = srgbChannelToRelativeLuminance(rgb.g)
  const b = srgbChannelToRelativeLuminance(rgb.b)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function getContrastRatio(foreground, background) {
  const foregroundLuminance = getRelativeLuminance(foreground)
  const backgroundLuminance = getRelativeLuminance(background)
  const lighter = Math.max(foregroundLuminance, backgroundLuminance)
  const darker = Math.min(foregroundLuminance, backgroundLuminance)
  return (lighter + 0.05) / (darker + 0.05)
}

export function getReadableInk(backgroundHex, preferredCandidates) {
  if (!Array.isArray(preferredCandidates) || preferredCandidates.length === 0) {
    throw new TypeError('At least one foreground color candidate is required')
  }
  if (preferredCandidates.some((candidate) => typeof candidate !== 'string')) {
    throw new TypeError('Foreground color candidates must be HEX strings')
  }

  let best = preferredCandidates[0]
  let bestRatio = 0
  for (const candidate of preferredCandidates) {
    const ratio = getContrastRatio(candidate, backgroundHex)
    if (ratio >= 4.5) return candidate
    if (ratio > bestRatio) {
      bestRatio = ratio
      best = candidate
    }
  }
  return best
}

export function isLargeText({ fontSizePx, isBold = false }) {
  if (!Number.isFinite(fontSizePx) || fontSizePx <= 0) {
    throw new RangeError('fontSizePx must be a positive finite number')
  }
  return isBold ? fontSizePx >= 18.66 : fontSizePx >= 24
}

export function getContrastResult({
  foregroundHex,
  backgroundHex,
  fontSizePx,
  isBold = false,
  elementType = 'text',
}) {
  const ratio = getContrastRatio(foregroundHex, backgroundHex)

  if (elementType === 'ui' || elementType === 'graphic') {
    const threshold = 3
    const passesAA = ratio >= threshold
    return {
      ratio,
      threshold,
      level: passesAA ? 'AA' : 'FAIL',
      passesAA,
      passesAAA: false,
    }
  }

  if (elementType !== 'text') {
    throw new RangeError('elementType must be "text", "ui", or "graphic"')
  }
  if (!Number.isFinite(fontSizePx) || fontSizePx <= 0) {
    throw new RangeError('fontSizePx must be a positive finite number')
  }

  const largeText = isLargeText({ fontSizePx, isBold })
  const threshold = largeText ? 3 : 4.5
  const aaaThreshold = largeText ? 4.5 : 7
  const passesAA = ratio >= threshold
  const passesAAA = ratio >= aaaThreshold
  const level = passesAAA ? 'AAA' : passesAA ? 'AA' : 'FAIL'

  return {
    ratio,
    threshold,
    aaaThreshold,
    level,
    passesAA,
    passesAAA,
  }
}
