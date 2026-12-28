# Design Tokens Cheatsheet

All shared tokens are defined in `src/styles/tokens.css` (`design-kit/tokens.css`) and adapt automatically between `:root` (Dark) and `:root[data-theme='light']` (Light).

## Semantic Colors
- **Surfaces & Text**: `--color-bg`, `--color-surface`, `--color-surface-raised`, `--color-text`, `--color-text-muted`, `--color-divider`, `--color-field-disabled-surface`
- **Primary (Orange)**: `--color-primary`, `--color-primary-border`, `--color-primary-surface`, `--color-button-primary-text`, `--color-on-primary`
- **Secondary (Neutral)**: `--color-neutral-accent`, `--color-control-border`, `--color-secondary-surface`, `--color-secondary-border`, `--color-button-secondary-text`
- **Status & Focus**: `--color-success`, `--color-warning`, `--color-danger`, `--color-focus`, `--color-info`
- **Chart Series**: `--chart-series-1`, `--chart-series-2`, `--chart-series-3`
- **Bracket Controls**: `--color-control-bracket-subtle`, `--color-control-mark`, `--color-control-thumb-off`, `--color-control-rail`, `--color-control-tick`, `--color-control-tick-major`, `--color-control-beam-edge`, `--color-control-beam-core`, `--color-control-progress-tip`, `--control-glow`, `--control-complete-glow`, `--control-wash`, `--control-beam`

## Geometry & Borders
- **Chamfer Cuts**: `--cut-panel` (`6px`), `--cut-field` (`4px`), `--cut-control-start` (`4px`), `--cut-control-end` (`12px`), `--cut-inset-ratio` (`0.5858`)
- **Borders & Focus**: `--border-width` (`1px`), `--border-control` (`2px`), `--border-control-hover` (`3px`), `--border-control-pressed` (`4px`), `--focus-width` (`2px`), `--focus-offset` (`2px`), `--control-height` (`2.75rem`)
- **Button Outer-Rim Edge**: `--button-edge-top` (`3px`), `--button-edge-side` (`4px`), `--button-edge-chamfer` (`8px`)

## Spacing, Typography & Motion
- **Spacing**: `--space-1` (`0.25rem`), `--space-2` (`0.5rem`), `--space-3` (`0.75rem`), `--space-4` (`1rem`), `--space-6` (`1.5rem`), `--space-8` (`2rem`), `--space-12` (`3rem`), `--space-16` (`4rem`)
- **Typography**: `--font-sans`, `--font-mono`, `--text-small` (`0.875rem`), `--text-body` (`1rem`), `--text-title` (`1.25rem`), `--line-small` (`1.5`), `--line-body` (`1.65`)
- **Motion**: `--motion-short` (`120ms`), `--motion-control` (`145ms`) — both become `0ms` under `prefers-reduced-motion: reduce`.
