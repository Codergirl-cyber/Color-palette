# Color utilities

These modules implement the Stage 2 conversion and accessibility utilities.

## Palette generation

`generatePalette({ seed, scheme, designContext, mood, variationIndex })` returns semantic `light`
and `dark` variants, each with `background`, `surface`, `primary`, `secondary`,
`accent`, `text`, `mutedText`, and `border` colors. Each color contains a
normalized sRGB `hex` and its corresponding `oklch` values. `schemeColors`
exposes the researched hue offsets for the selected scheme. The returned
`explanation` describes the selected harmony, mood, context, and semantic role
intent.

The seed is retained unchanged in visual value as `primary`; only HEX
normalization is applied, including when a manual seed is supplied. Mood and
context profiles influence role chroma, neutral tint, surface separation, and
emphasis. A `variationIndex` selects deterministic alternatives without
replacing a manual seed.

Supported schemes are `analogous`, `complementary`, `triadic`,
`split-complementary`, `tetradic-square`, and `tetradic-rectangle`, using the
offsets in `Research/PALETTE_DATASET.json`. Monochromatic is not included
because it is not supported by the supplied research data. Text, muted text,
and border colors are derived against their intended surfaces using exact WCAG
contrast calculations. Other color pairings (including button fills, graphics,
and role combinations) are reported individually; passing some checks does not
make the entire palette or site accessible.

## Accessibility report

`getPaletteAccessibilityReport(palette)` checks the representative text, UI,
and meaningful-graphic foreground/background pairs used by the current preview.
It returns each exact HEX
pair, AA/AAA contrast result, semantic role labels, and summary counts. When a
pair fails, it can return a closest passing foreground suggestion while
preserving the background; suggestions never change the supplied palette.
`summary.allPreviewChecksPass` means every listed preview check met AA; it is
limited to those modeled pairs and does not model interactive states or
establish full WCAG conformance.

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
