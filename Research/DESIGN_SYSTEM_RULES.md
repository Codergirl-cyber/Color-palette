# Palette — Design System Rules

**Source basis:** Visual Design Systems and UI Principles for Palette (Agent 06). Most values are practical conventions/heuristics, not formal accessibility standards.

## 1. Semantic tokens

Separate raw values from purpose.

- **Primitive tokens:** raw color values, spacing steps, radius values, type scale.
- **Semantic tokens:** `bg-canvas`, `bg-surface`, `text-primary`, `text-secondary`, `border-subtle`, `accent-primary`, `status-error`.
- **Component tokens (optional):** button padding, input radius, card radius.

Avoid naming semantic tokens by hue (for example, `blue-thing`) when the value has a functional role.

## 2. Spacing scale

A practical scale from the research:

`4, 8, 12, 16, 24, 32, 48, 64px`

Use it as a consistency guide, not a strict law. Check spacing within components separately from spacing between sections. Related items should be closer to each other than unrelated groups (proximity).

## 3. Hierarchy and actions

- Establish scanning order through size, weight, contrast, grouping, alignment, and surface separation.
- Avoid making every heading, badge, card, and action equally prominent.
- Use a clear primary action, restrained secondary action(s), and low-emphasis tertiary links.
- Flag multiple equally prominent primary buttons within one container as a heuristic warning.

## 4. Surfaces and accents

- Distinguish canvas from cards, panels, modals, and inset surfaces using tonal shifts, borders, or elevation.
- Check text and icons against the surface immediately behind them.
- Reserve high-saturation accents for actions, active states, and short highlights rather than large reading surfaces.

## 5. Radius and component consistency

Suggested family from the research:
- 0–2px: sharp/formal/technical
- 6–12px: moderate/friendly
- 9999px: pills/tags where appropriate

Keep a coherent radius family across cards, inputs, and buttons. Avoid arbitrary mixtures (for example, sharp inputs beside very rounded cards without a deliberate system).

## 6. Density and whitespace

- Whitespace supports scanning; it is not wasted space.
- Marketing/landing pages generally tolerate more open space.
- Data-heavy dashboards can use higher density if alignment and spacing remain structured.
- Do not automatically penalize density without considering the product's task.

## 7. Generic-AI design warnings

Palette may flag patterns for review, not automatically declare them bad:
- repeated purple/indigo-to-cyan/pink gradients without product reason
- every section using the same three-card layout
- excessive glows, blur pills, and decorative motion
- identical rounded cards and generic filler copy
- emphasis used decoratively rather than to communicate task priority

A gradient, card grid, or glow can be appropriate in context. These are review prompts, not pass/fail rules.

## 8. Automatable vs. subjective

**Automatable/heuristic:** spacing-scale deviations, missing semantic tokens, undefined tokens, contrast pair checks, radius inconsistency, clusters of prominent actions.

**Subjective:** visual personality, ideal density for a particular workflow, whether a visual cliché suits the brand, and editorial storytelling.
