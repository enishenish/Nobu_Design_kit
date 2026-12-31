# Consumer Installation & `AGENTS.md` Setup

## 1. Install `design-kit` in Another Project

From a sibling local clone (during active development):

```powershell
npm install ../Design_Kit
```

Or from GitHub (`package.json` defines `"prepare": "npm run build:lib"`, so Git URL installs build `dist-lib` automatically; for local `file:` installs, run `npm run build:lib` in `Design_Kit` first if `dist-lib` is not yet built):

```json
"dependencies": {
  "design-kit": "file:../Design_Kit"
}
```

## 2. Install, Update, and Uninstall the `nobu-design-kit` Skill

In the consumer project (after installing `design-kit`):

```powershell
npx --no-install design-kit-skill install
npx --no-install design-kit-skill status
npx --no-install design-kit-skill update
npx --no-install design-kit-skill uninstall
```

Supported `design-kit-skill` options:
- `--agent <agy|claude|codex|all>`: Target Antigravity (`agy`, default), Claude Code (`claude`), Codex (`codex`), or all three (`all`)
- `--global`: Target global agent skill dirs (`~/.gemini/config/skills`, `~/.claude/skills`, `~/.agents/skills`; `$DESIGN_KIT_SKILL_HOME` overrides `agy` only)
- `--project <dir>` / `--target <dir>`: Specify target project (`.agents/skills` for `agy`/`codex`, `.claude/skills` for `claude`) or explicit target directory
- `--copy` (default, writes `.design-kit-skill.json` manifest with SHA-256 hashes) / `--link` (symlink or directory junction)
- `--force`: Overwrite an existing managed installation during `install` (never removes or overwrites unmanaged directories or user-modified copies)
- `--json`, `--version`, `--help`

## 3. Add to the Consumer Project's `package.json` Scripts

```json
"scripts": {
  "check:design-kit": "design-kit-check src"
}
```

## 4. Add to the Consumer Project's `AGENTS.md`

Paste this short block into the consumer repo's `AGENTS.md` so any AI agent loads the skill and runs the mechanical check:

```markdown
## UI Design System (`design-kit`)

- UI は `design-kit`（`Button`, `Panel`, `Field`, `ControlFrame`, `Select`, `Status`, `Bracket`, `Checkbox`, `Radio`, `Switch`, `Slider`, `Progress`）と `design-kit/styles.css` を使用する。
- UI 実装・CSS 編集の前に `nobu-design-kit` スキルを確認すること。
- 生の HEX 色、`border-radius`、独自ボタン、ネイティブの checkbox/radio/range/progress を書かないこと。
- UI 変更後は必ず `npm run check:design-kit`（または `npx --no-install design-kit-check src`）を実行し、違反 0 件を確認すること。
```
