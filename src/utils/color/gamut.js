/**
 * sRGB gamut checks and explicit OKLCH gamut mapping.
 *
 * Mapping reduces chroma at fixed lightness and hue. It is not used
 * implicitly by the strict conversion functions.
 */

import {
  linearChannelToSrgb,
  oklchToLinearSrgb,
  rgbToHex,
  validateOklch,
} from './convert.js'

export const GAMUT_TOLERANCE = 1e-7

export function isLinearRgbInSrgbGamut(rgb, tolerance = GAMUT_TOLERANCE) {
  return [rgb.r, rgb.g, rgb.b].every((channel) =>
    Number.isFinite(channel) &&
    channel >= -tolerance &&
    channel <= 1 + tolerance
  )
}

export function isOklchInSrgbGamut(oklch) {
  validateOklch(oklch)
  return isLinearRgbInSrgbGamut(oklchToLinearSrgb(oklch))
}

export function linearSrgbToHex(rgb) {
  if (!isLinearRgbInSrgbGamut(rgb)) {
    throw new RangeError('Linear sRGB value is outside the sRGB gamut')
  }

  const channels = [rgb.r, rgb.g, rgb.b].map((channel) => {
    const srgb = linearChannelToSrgb(Math.max(0, Math.min(1, channel)))
    return Math.round(srgb * 255)
  })

  return rgbToHex(channels[0], channels[1], channels[2])
}

export function oklchToHex(oklch) {
  validateOklch(oklch)
  const linearRgb = oklchToLinearSrgb(oklch)
  if (!isLinearRgbInSrgbGamut(linearRgb)) {
    throw new RangeError(
      'OKLCH value is outside sRGB gamut; call gamutMapOklch() explicitly to obtain an in-gamut alternative'
    )
  }
  return linearSrgbToHex(linearRgb)
}

export function oklchToHexGamutMapped(oklch) {
  const mapped = gamutMapOklch(oklch)
  return linearSrgbToHex(oklchToLinearSrgb(mapped))
}

export function gamutMapOklch(oklch) {
  validateOklch(oklch)

  if (isOklchInSrgbGamut(oklch)) return { ...oklch }

  let low = 0
  let high = oklch.c

  for (let index = 0; index < 32; index += 1) {
    const middle = (low + high) / 2
    const candidate = { l: oklch.l, c: middle, h: oklch.h }
    if (isOklchInSrgbGamut(candidate)) {
      low = middle
    } else {
      high = middle
    }
  }

  return { l: oklch.l, c: low, h: oklch.h }
}
