# Palette — Implementation Guide

## 1. Product boundary for this MVP

Palette is a client-side recommendation tool for developers, students, and non-designers. It should help users:
1. choose a project context and desired visual direction;
2. generate or select a color palette;
3. inspect semantic color roles and light/dark variants;
4. choose a typography pairing and type scale;
5. preview the result in a representative UI;
6. receive accessibility and consistency warnings;
7. copy/export CSS variables.

**No database, authentication, or backend is required for this MVP.** Keep curated data in local JSON/JS files.

## 2. Recommended architecture

```text
src/
  data/
    paletteDataset.json
    fontPairings.json
    presets.js
  utils/
    color/
      convert.js          # sRGB <-> OKLab/OKLCH
      gamut.js            # sRGB gamut check and chroma reduction
      generatePalette.js  # role-based palette generation
      contrast.js         # exact WCAG contrast math
      accessibleAdjust.js # nearest passing candidate search
    typography/
      typographyRules.js
      pairingFilters.js
    design/
      designAudit.js
  components/
    ProjectSetup.jsx
    PaletteGenerator.jsx
    ColorSwatches.jsx
    ContrastReport.jsx
    TypographyPicker.jsx
    LivePreview.jsx
    CssExport.jsx
  App.jsx
```

Keep algorithms/data independent from presentation components. The app's existing visual design should be preserved; implement functionality within the current layout rather than redesigning it.

## 3. User flow

1. Select website type: landing page, SaaS dashboard, portfolio, blog, ecommerce, student project.
2. Select an intent/mood (e.g. calm, bold, minimal, playful, elegant, earthy) and optionally a seed color.
3. Generate candidate palettes using OKLCH and role assignments.
4. Show role labels, HEX values, and short explanations.
5. Run contrast checks for each actual text/UI pairing.
6. Recommend typography pairings filtered by project type.
7. Update the preview from the selected palette and typography state.
8. Export CSS variables.

## 4. Color generation pipeline

1. Capture seed color and intent.
2. Parse seed HEX to sRGB, then convert to OKLCH.
3. Select a hue scheme (or analogous default) based on user intent.
4. Derive semantic roles with distinct lightness/chroma targets; keep one dominant hue.
5. Derive tinted neutrals and light/dark surface ramps.
6. Clamp out-of-gamut colors by reducing chroma at fixed lightness and hue.
7. Convert to sRGB HEX.
8. Run accessibility checks for every actual pairing.
9. Show warnings and suggested alternatives; do not silently mutate user choices.

Do not invent a fixed universal mapping from mood to hue. Use mood as a ranking preference over curated candidate strategies and show the reasoning.

## 5. Contrast checker

Implement the exact WCAG algorithm in ACCESSIBILITY_RULES.md. Build a function with an explicit contract:

```js
getContrastResult({
  foregroundHex,
  backgroundHex,
  fontSizePx,
  isBold,
  elementType // "text" | "ui" | "graphic"
})
```

Return at least:
`{ ratio, threshold, level, passesAA, passesAAA }`.

For UI/meaningful graphics, use the 3:1 AA criterion. For text, classify large text correctly before choosing the threshold. Never use the text threshold for every element.

## 6. Typography recommendation

- Filter pairings by selected project category.
- Let users preview the heading/body roles before applying.
- Validate requested weights against actual family metadata before CSS export.
- Use body defaults around 16px, 1.4–1.6 line-height; heading line-height around 1.1–1.25 as starting recommendations.
- Include fallback stacks and a deliberate font loading strategy.
- Keep expressive display/script families out of body paragraphs.

## 7. Design-system audit scope

For the first version, audit only what the app can reliably know from its own generated preview:
- semantic role assignment;
- contrast for preview text/surfaces/buttons;
- consistency of spacing/radius presets;
- primary vs secondary action hierarchy;
- typography token consistency.

Do not claim to audit an arbitrary external website unless the user supplies its code/URL and a separate inspection capability is built. Do not claim automated aesthetic judgment.

## 8. CSS export shape

Export semantic variables, not just a list of raw colors:

```css
:root {
  --color-bg-canvas: #F7FAFE;
  --color-bg-surface: #FFFFFF;
  --color-primary: #0061BE;
  --color-secondary: #00707E;
  --color-accent: #DC7100;
  --color-text-primary: #172033;
  --font-heading: "Inter", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --text-body-size: 1rem;
  --text-body-line-height: 1.5;
}
```

These are example values only. Run contrast checks for the exact exported foreground/background combinations and include a report.

## 9. Build order

**Milestone 1 — Functional color core**
- HEX parsing and OKLCH conversion.
- Gamut handling.
- Role-based palette generation.
- WCAG contrast utility.
- Unit tests with known contrast examples.

**Milestone 2 — UI integration**
- Connect current controls to React state.
- Palette regenerate/select/copy.
- Live preview updates from semantic CSS variables.

**Milestone 3 — Typography**
- Load curated pairing data.
- Category filtering and preview.
- Font weight/fallback validation.

**Milestone 4 — Guidance and export**
- Accessibility warnings and alternatives.
- Design-system heuristics.
- CSS export.

## 10. Acceptance criteria

- No fake buttons or controls.
- Every displayed HEX corresponds to the active state.
- Regenerate actually produces a different valid candidate where alternatives exist.
- Copy/export contains current values, not hard-coded defaults.
- Contrast values are computed, not manually entered.
- Each preview text/button pair is checked against its actual surface.
- Typography controls update the preview.
- Invalid or unavailable font weights do not silently export.
- Subjective guidance is labeled as a recommendation, not a standard.
- No backend/database/auth is introduced for this MVP.

## 11. Source verification backlog

The research files themselves note that some bibliographic details, Google Fonts availability/weights/licenses, and some numerical claims were not live-verified. Before production:
- verify WCAG criteria against official W3C documentation;
- verify the OKLCH conversion/gamut implementation against a trusted reference implementation and test vectors;
- verify font family names, weights, variable axes, and licenses against Google Fonts/repositories;
- resolve the conflicting Valdez–Mehrabian brightness/arousal interpretation before using its equations;
- independently check all example HEX contrast ratios in code.

## 12. Supplied research documents

This pack consolidates the six supplied documents:
1. Color Theory Research for Palette: Deterministic Color Engine Specifications.
2. Color Psychology Research for Palette.
3. Accessibility and Contrast for Palette Engine.
4. Typography Fundamentals for Digital Interfaces.
5. Font Pairing Research & Dataset for Palette.
6. Visual Design Systems and UI Principles for Palette.

The research is the basis for the rules; implementation choices and warnings are explicitly identified where the sources were incomplete or uncertain.
