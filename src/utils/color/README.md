# Color utilities

These modules implement the Stage 2 conversion and accessibility utilities.

## Assumptions

- HEX values may use an optional `#` and may be three or six digits; normalized
  output is a six-digit uppercase `#RRGGBB` value.
- RGB channels are integer values from 0 through 255.
- OKLCH uses `l` from 0 through 1, `c` greater than or equal to zero, and `h`
  in degrees from 0 (inclusive) through 360 (exclusive).
- Strict OKLCH-to-HEX conversion throws if the result is outside sRGB gamut.
  Gamut mapping is only performed explicitly through `gamutMapOklch()` or
  `oklchToHexGamutMapped()`.
- Gamut mapping reduces chroma at fixed lightness and hue using 32
  binary-search iterations.
- OKLCH round-trip tests allow 0.002 lightness/chroma tolerance and 1 degree
  hue tolerance; achromatic hues may differ because hue is undefined near C=0.
- Quantized 8-bit RGB values may differ after an OKLCH round trip.

## Numeric tolerances

The contrast ratio uses exact sRGB piecewise linearization and exact threshold
comparisons. No contrast approximation is used.
