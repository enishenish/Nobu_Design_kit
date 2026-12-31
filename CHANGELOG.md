# Changelog

All notable changes to Design Kit are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-12-30

### Added

- Lightweight single-select `Select` shared UI primitive (`src/ui/Select/Select.tsx`, `Select.module.css`, `selectState.ts`, `selectState.test.mjs` / `npm run test:select`), exported as the 12th component from `design-kit` with `SelectOption` / `SelectProps`, portal listbox rendering, auto-flip placement, keyboard navigation, and `forced-colors` support.
- `--agent <agy|claude|codex|all>` multi-agent skill lifecycle support and destination path checks in `scripts/manage-skill.mjs`.

### Changed

- Replaced all 5 `<select>` instances (`App.tsx`, `ChannelList.tsx`, `LogFilter.tsx`) with `<Select>` and added an interactive `Select` sample in `ComponentGallery` (`04 Fields`).
- Aligned native `<select>` chevron inset across Windows and macOS in `ControlFrame.module.css` (`D45`).

## [0.2.0] - 2026-12-28

### Added

- Unified SemVer versioning (`0.2.0`) across `package.json`, `package-lock.json`, `check-design-kit`, `SKILL.md`, `README.md`, and the app header (`__APP_VERSION__`).
- `scripts/check-version.mjs` (`npm run check:version`) to verify version synchronization across manifests, CLI, skill guide, changelog, and README.
- `scripts/manage-skill.mjs` (`design-kit-skill` CLI and `npm run skill:install|update|status|uninstall`) for installing, updating, inspecting, and safely uninstalling the `nobu-design-kit` skill with `.design-kit-skill.json` manifest tracking.
- `scripts/manage-skill.test.mjs` (`npm run test:skill`) covering skill lifecycle operations and safety checks.
- `prepare` script in `package.json` (`npm run build:lib`) so Git URL installs build `dist-lib` automatically.
- `--version` flag and `node_modules/design-kit/package.json` compatibility warning in `design-kit-check`.

### Changed

- Moved `react` and `react-dom` from `dependencies` to `devDependencies` (keeping `peerDependencies: ^19.0.0`) so consumer projects do not receive duplicate React copies.
- Hardened `check-design-kit.mjs` with linear CSS/TSX scanners, `lstat` symlink skipping, 5 MB file limit, binary-search line lookup, `--help`, `--allow-unsafe-ignore`, and `.ts`/`.js` `dangerouslySetInnerHTML` prop detection.
- Hardened `manage-skill.mjs`, `finalize-lib-css.mjs`, and `resolveWorkLink` with strict anchor/leaf/manifest validation, staged swap/rollback, `copyPublicDir: false`, and `https?://` scheme enforcement.

## [0.1.0] - 2026-12-25

### Added

- Initial Design Kit implementation (P0–P4): Chat, Logs, Portfolio screens, 11 shared UI primitives (`Button`, `Panel`, `Field`, `ControlFrame`, `Status`, `Bracket`, `Checkbox`, `Radio`, `Switch`, `Slider`, `Progress`), dark/light themes, and CSS token system (`design-kit/styles.css`, `design-kit/tokens.css`, `design-kit/base.css`, `design-kit/components.css`).
- `nobu-design-kit` consumer skill and `design-kit-check` static guardrail CLI.
