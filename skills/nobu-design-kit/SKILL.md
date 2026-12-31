---
name: nobu-design-kit
description: >-
  Use this skill whenever building, styling, or reviewing UI in a project that consumes
  the `design-kit` component library (`Nobu_Design_kit`). It provides
  the setup imports, 11-component decision guide, strict chamfered design guardrails,
  and the mandatory `design-kit-check` mechanical verification workflow.
---

# Nobu Design Kit Consumer Guide

**Version**: `0.3.0`

Follow these rules whenever creating or editing UI screens, CSS Modules, or forms in a consumer project.

## 1. Setup & Theme Entry

Import the bundled stylesheet once in the application entry (`src/main.tsx`):

```tsx
import 'design-kit/styles.css'
```

Import components and types from `'design-kit'`:

```tsx
import { Button, Panel, Field, Select, Checkbox, Radio, Switch, Slider, Progress, Status } from 'design-kit'
```

- **Themes**: Dark is the default (`:root`). Switch to Light by setting `document.documentElement.dataset.theme = 'light'` (or remove `data-theme` / set `'dark'` for Dark).
- **CSS cascade**: If you only want tokens without base reset, import `'design-kit/tokens.css'` and `'design-kit/components.css'` separately.

## 2. Component Selection (Use Instead of Raw HTML)

| Need | Import from `'design-kit'` | Never write raw |
|---|---|---|
| Primary / secondary / danger / quiet action | `Button` (`variant="primary" \| "secondary" \| "danger"`, `appearance="outlined" \| "quiet"`, `busy`) | Raw styled `<button>` for standard actions |
| Section / card container | `Panel` (`density="comfortable" \| "compact"`, `header`, `as="section" \| "div"`) | Custom rounded cards |
| Text input or textarea with label/hint/error | `Field` (`as="input" \| "textarea"`, `label`, `hint`, `error`, `disabled`) | Unwrapped `<input>` / `<textarea>` |
| Single-select dropdown with consistent cross-OS popup | `Select` (`options`, `value`, `onChange`, `disabled`, `invalid`) | Unstyled OS-native dropdown when Design Kit popup is desired |
| Custom native input wrapper (e.g. `<select>`) | `ControlFrame` | Custom border/cut wrapper |
| Semantic status badge / inline state | `Status` (`tone="success" \| "warning" \| "danger" \| "info" \| "neutral"`) | Color-only dots without text/symbol |
| Multi-select checkbox (with `indeterminate`) | `Checkbox` | `<input type="checkbox">` |
| Single-choice option row with optional `detail` | `Radio` | `<input type="radio">` |
| Binary toggle (or `locked` setting) | `Switch` | `<input type="checkbox" role="switch">` |
| Continuous numeric range slider | `Slider` (`valueDisplay` for custom readout) | `<input type="range">` |
| Task progress indicator | `Progress` (`complete`, `statusText`) | `<progress>` |
| Bracketed indicator / inline callout wrapper | `Bracket` | Ad-hoc ASCII `[` `]` spans |

For full Props and JSX snippets, read [references/components-api.md](./references/components-api.md).

## 3. Non-Negotiable Design Guardrails

1. **45° chamfered corners, zero `border-radius`**: Never use `border-radius` (other than `0`). Panels use 6px cuts (`--cut-panel`), buttons use asymmetric 4px/12px cuts, and fields use 4px cuts (`--cut-field`).
2. **Tokens only**: Never hardcode `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `oklch()`, `oklab()`, or `color()` values in component/page CSS or `style={{ ... }}`. Use `--color-*` and `color-mix()` with tokens. See [references/tokens-cheatsheet.md](./references/tokens-cheatsheet.md).
3. **Typography**: Never use `font:` shorthand (it resets `line-height`). Use `--font-sans` / `--font-mono`, `--text-small` / `--text-body` / `--text-title`, and weights `400` / `500` / `600` / `700` only.
4. **Disabled & dividers**: Never use `dashed` borders/outlines for disabled states; use solid neutral surfaces (`--color-field-disabled-surface`) and `--color-divider`. Internal dividers are straight solid lines.
5. **No ambient glow / drop shadow**: Never add `box-shadow` glow or drop shadows to panels, cards, or buttons. (Only bracketed controls use `--control-glow` / `--control-complete-glow`, and sticky table headers may use zero-blur `inset` hairlines.)
6. **Breakpoints**: Use `1080px` and `720px` (with `360px` only for narrow exceptions), or local `@container` queries.
7. **Text safety & keyboard**: Render user/fixture text as plain text (never `dangerouslySetInnerHTML`). Keep `:focus-visible` outlines unclipped.

## 4. Mandatory Mechanical Verification Loop

After **every** UI or CSS edit, run the mechanical guardrail checker before finishing:

```powershell
npx --no-install design-kit-check src
```

If running directly from the skill folder (without `design-kit` bin):

```powershell
node <skill-dir>/scripts/check-design-kit.mjs src
```

- Fix every reported violation (`no-border-radius`, `no-hardcoded-color`, `no-font-shorthand`, `no-dashed-disabled`, `no-glow-box-shadow`, `no-nonstandard-weight`, `no-nonstandard-breakpoint`, `no-raw-control`, `no-inline-color-style`, `no-raw-html-injection`, `missing-design-kit-styles`).
- Only use `/* design-kit-ignore <rule-id> */` (CSS) or `// design-kit-ignore <rule-id>` (TSX) when an intentional exception is strictly required. Note that `no-raw-html-injection` cannot be suppressed unless `--allow-unsafe-ignore` is explicitly passed, and statically checks unquoted/quoted `dangerouslySetInnerHTML` prop keys across `.tsx`/`.jsx`/`.ts`/`.js` files (not runtime taint analysis).
- Supported CLI options: `--json` (machine-readable output), `--skip-setup` (skip `design-kit/styles.css` import check), `--allow-unsafe-ignore`, `--version`, `--help`, and `--self` (for checking `Design_Kit` itself).
- In consumer projects, `design-kit-check` also inspects `node_modules/design-kit/package.json` and emits a compatibility warning if the major version (or minor version in `0.x`) differs from the checker/skill version. Explicit symlinked scan roots are refused, and non-code assets are skipped before the 5 MB size check.

## 5. Final Visual & Keyboard Checklist

Before reporting a UI task done, verify in a browser:
- Both **Dark** and **Light** themes render clearly with readable contrast.
- **Tab** navigation shows the cyan-teal `--color-focus` outline without clipping.
- Narrow viewports (**320px**) wrap cleanly with no horizontal page overflow (`scrollWidth <= innerWidth`).

## Additional References

- [Component API & Snippets](./references/components-api.md)
- [Design Tokens Cheatsheet](./references/tokens-cheatsheet.md)
- [Consumer `AGENTS.md` & Installation Guide](./references/consumer-agents-snippet.md)
