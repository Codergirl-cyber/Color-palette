# Palette — Accessibility Rules

**Primary source:** Accessibility and Contrast for Palette (Agent 03), based on WCAG 2.2.  
**Important:** This file specifies color contrast checks; it does not claim that passing these checks makes an entire website WCAG-conformant.

## 1. Thresholds

| Element | WCAG AA | WCAG AAA |
|---|---:|---:|
| Normal text | 4.5:1 | 7:1 |
| Large text (≥24px regular, or ≥18.67px bold) | 3:1 | 4.5:1 |
| UI component boundaries / meaningful graphics | 3:1 | No AAA equivalent in SC 1.4.11 |

Exceptions exist in WCAG (for example, certain inactive controls, incidental text, and logos). Do not automatically apply exceptions without knowing the element's role.

## 2. Exact WCAG 2.x contrast calculation

For each sRGB channel `c8` in 0–255:

1. `c_srgb = c8 / 255`
2. Linearize:
   - if `c_srgb <= 0.04045`: `c = c_srgb / 12.92`
   - otherwise: `c = ((c_srgb + 0.055) / 1.055) ** 2.4`
3. Relative luminance: `L = 0.2126*R + 0.7152*G + 0.0722*B`
4. Contrast: `(lighterL + 0.05) / (darkerL + 0.05)`

Compute this from actual sRGB channel values. Do not approximate using HSL lightness or OKLCH lightness.

## 3. Text classification

The checker needs:
- foreground HEX/RGB
- background HEX/RGB
- font size in CSS pixels
- whether the text is bold (or meets the WCAG bold definition)

Classify the size correctly before selecting 3:1 or 4.5:1. Return the ratio, threshold, and status (`FAIL`, `AA`, `AAA`).

## 4. Check actual pairs and states

Check each actual foreground against the surface directly behind it:
- body text on page background
- card text on card surface
- button label on button fill
- input text on input surface
- icon/border against adjacent surface
- hover, active, selected, and focus states
- text over gradients/images using worst-case sampling or a scrim that guarantees contrast across the text area

A palette's swatches passing individually does not guarantee every pairing passes.

## 5. Non-color cues

WCAG 2.2 SC 1.4.1: color must not be the only means of conveying information. Pair color with text, icons, shapes, patterns, line styles, or other cues for:
- success/error states
- form validation
- charts and graph series
- required fields
- status badges

## 6. Suggested accessible alternative

When a selected pair fails:
1. Keep one color fixed.
2. Search lighter and darker candidates for the adjustable color.
3. Preserve hue/chroma as closely as the target color space and sRGB gamut allow.
4. Calculate exact WCAG contrast for each candidate.
5. Return the closest passing candidate and its contrast ratio.
6. Show the original and proposed colors; require user acceptance.

Do not silently modify the user's palette.

## 7. Color vision deficiency support

A simulation preview may help users inspect common CVD modes, but label it as an approximation. It does not replace contrast calculations or non-color cues.

## 8. Limits

Automated color math cannot infer whether an element is meaningful/decorative, whether color is the only cue in a specific UI, or whether an image/gradient's rendered contrast is adequate without inspecting the actual rendering. Human review remains necessary.
