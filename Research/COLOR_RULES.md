# Palette — Color Rules

**Status:** Implementation specification derived from Color Theory Research for Palette (Agent 01) and Color Psychology Research for Palette (Agent 02).  
**Rule labels:** `STANDARD` = normative standard; `RESEARCH` = source-reported research finding; `HEURISTIC` = practical design convention; `SUBJECTIVE` = user/human decision.

## 1. Color engine decisions

- Use **OKLCH** as the canonical working color space for palette generation. Do not use HSL lightness for perceptual tonal decisions.
- Keep final exported colors in sRGB HEX.
- For a seed color, convert sRGB → OKLab → OKLCH. Derive hue relationships in OKLCH.
- When a candidate is outside sRGB gamut, reduce chroma while preserving lightness and hue. A binary search is an acceptable implementation approach.
- Keep the color-generation engine separate from contrast validation and emotional recommendation.

## 2. Semantic roles

Generate colors for these roles rather than returning five unrelated swatches:

| Role | Purpose |
|---|---|
| `background` | Main page canvas |
| `surface` | Cards, panels, elevated/inset areas |
| `primary` | Main interactive emphasis / brand action |
| `secondary` | Supporting emphasis |
| `accent` | Small focal emphasis, highlights, badges |

Also derive `textPrimary`, `textSecondary`, `border`, and status roles (`success`, `warning`, `danger`, `info`) as needed. These additional roles must be validated against the surface on which they appear.

## 3. Hue scheme offsets

Offsets are starting geometry, not a guarantee of harmony or accessibility.

| Scheme | OKLCH hue offsets |
|---|---|
| Complementary | 0°, 180° |
| Analogous | 0°, +30°, −30° |
| Triadic | 0°, 120°, 240° |
| Split complementary | 0°, 150°, 210° |
| Tetradic square | 0°, 90°, 180°, 270° |
| Tetradic rectangle | 0°, 60°, 180°, 240° |

**Role differentiation is mandatory:** do not assign identical lightness, chroma, and visual area to every hue. Keep one dominant primary; use complementary/split-complementary hues mainly for small accents; soften secondary hues in triadic/tetradic schemes. Use analogous hues for related surfaces where appropriate.

## 4. Tonal and neutral behavior

- Assign explicit OKLCH lightness targets by semantic role; do not rely on hue rotation alone.
- Derive neutral colors with a subtle tint from the seed hue rather than defaulting every neutral to an unrelated gray.
- Generate light and dark theme ramps separately.
- In dark themes, avoid excessive saturation across large surfaces; keep accents controlled.
- Treat warm/cool contrast as a contextual heuristic: cool/near-neutral large surfaces with warmer small accents can work, but category and brand intent may justify other choices.

## 5. Contrast is a separate hard gate

Run the exact WCAG sRGB relative-luminance calculation on every foreground/background pair. Do not infer accessibility from the color scheme or OKLCH lightness.

- Normal text AA: ≥ 4.5:1.
- Large text AA: ≥ 3:1.
- Non-text UI components and meaningful graphical objects: ≥ 3:1.
- Normal text AAA: ≥ 7:1.
- Large text AAA: ≥ 4.5:1.

If a pair fails, suggest a nearest passing lightness adjustment while preserving hue/chroma as closely as practical. Never silently alter a user-selected brand color; show the proposed adjustment and let the user accept it.

## 6. Psychology recommendation layer

Psychology is a **ranking and explanation layer**, not a deterministic color generator.

Store associations as multiple, probabilistic associations with evidence labels. Examples reported by the research:
- Light colors: more positive emotional associations on average.
- Dark colors: more negative associations on average.
- Higher saturation: generally associated with higher arousal.
- Blue/green/green-blue/white: often associated with positive, lower-arousal responses.
- Red: can be associated with both positive and negative high-arousal responses.
- Yellow/orange: often positive and high-arousal.
- Grey: often negative and low-arousal.
- Black: often negative and high-arousal.

These are population-level associations, not universal meanings. “Blue means trust” and “red means urgency” must be labeled as branding conventions, not facts. Cultural and category context can change interpretation.

Recommended output for an emotional-intent request:
1. Suggested emotional direction.
2. Confidence/evidence label.
3. Secondary or conflicting associations.
4. Context warning where relevant.
5. A few alternative palettes rather than one absolute answer.

**Do not use the Valdez–Mehrabian equations as production scoring logic yet.** The research document itself contains a conflict between the equation coefficients and its later summary about brightness/arousal. Resolve and verify the original paper before implementing those equations.

## 7. What is automated vs. human-led

**Automate:** color-space conversion, hue offsets, gamut mapping, role-based tonal ramps, contrast math, ranking by explicitly encoded associations, and nearest accessible alternatives.

**Keep user-controlled / human-reviewed:** brand mood, cultural fit, semantic suitability, accent trade-offs, and final aesthetic approval.

## 8. Do not encode as universal laws

- The 60/30/10 distribution is a convention, not a universal empirical rule.
- Complementary colors are not automatically harmonious.
- Geometric harmony schemes do not guarantee accessibility.
- “Anti-vibration” is a perceptual heuristic, not a WCAG criterion.
- Color associations are not one-to-one or deterministic.
