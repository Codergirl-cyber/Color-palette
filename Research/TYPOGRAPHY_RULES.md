# Palette — Typography Rules

**Source basis:** Typography Fundamentals for Palette (Agent 04). Values below are defaults/guardrails from that research, not universal laws.

## 1. Model typography as semantic roles

Use roles, not arbitrary one-off declarations:

- `display` / `h1`
- `h2`, `h3`, `h4`
- `bodyLead`
- `body`
- `uiLabel` / `button`
- `caption` / `metadata`
- `code`

Each token should contain `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, and optional `fontFeatureSettings`.

## 2. Starting defaults

| Role | Starting recommendation |
|---|---|
| Body | 16px / 1rem |
| Body line-height | 1.4–1.6 |
| Large heading line-height | 1.1–1.25 |
| Body weight | 400 |
| Heading weight | 600–700 |
| Small labels | Avoid thin 100–300 weights |
| Body tracking | Neutral / near zero |
| Small uppercase labels | Slight positive tracking may help |

Treat these as starting presets. Test in the actual typeface and at mobile and desktop sizes.

## 3. Readability guardrails

- Prefer a comfortable line measure; use CSS `ch` to constrain long-form paragraphs.
- Avoid very long lines and very short lines.
- Use size, weight, spacing, and position together to create hierarchy; do not rely on tiny font-size differences alone.
- Break long content with headings and shorter paragraphs.
- Do not use display/decorative fonts for body paragraphs or small controls.
- Script fonts should be limited to short display accents, not long copy or all-caps UI.
- Monospace is appropriate for code, terminal output, IDs, technical metadata, and aligned/tabular data.
- Use tabular numerals for dashboards, tables, counters, and timestamps where alignment matters.

## 4. Responsive typography and loading

- Use `rem` for scalable type, `em` for component-relative sizing, `ch` for measure, and `clamp()` for bounded fluid scaling.
- Do not lock the root font size in a way that prevents user scaling.
- Provide fallback stacks (`system-ui`, `serif`, `monospace`) so text remains readable if web fonts fail.
- Consider `font-display: swap` or another deliberate loading strategy to avoid invisible text.
- Match fallback metrics where possible to reduce layout shift.
- Subset character sets where practical.
- Variable fonts can reduce the number of font files when the required axes are supported; verify axes for each family before using them.

## 5. Context presets

- **Landing page:** strong H1/body contrast, concise headings, clear CTA hierarchy.
- **SaaS dashboard:** compact but legible labels, clear data/action distinction, tabular numerals.
- **Portfolio:** expressive display framing is acceptable; keep navigation and descriptions easy to read.
- **Blog/editorial:** prioritize body comfort, line-height, line measure, and section breaks.
- **E-commerce:** clear product title/price/spec hierarchy; avoid tiny badges and labels.
- **Student project:** start with a simple two- or three-tier system before adding more fonts.

## 6. Subjective choices

Serif vs. sans-serif personality, modular scale ratio, geometric vs. humanist style, and display tracking are stylistic choices. Palette may explain trade-offs but should not label one style objectively correct.
