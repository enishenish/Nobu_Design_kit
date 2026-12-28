# Consumer Installation & `AGENTS.md` Setup

## 1. Install `design-kit` in Another Project

From a sibling local clone (during active development):

```powershell
npm install ../Design_Kit
```

Or from GitHub (make sure `dist-lib` is built or committed/prepared as needed, or run `npm run build:lib` in `Design_Kit` first for local `file:` installs):

```json
"dependencies": {
  "design-kit": "file:../Design_Kit"
}
```

## 2. Add to the Consumer Project's `package.json` Scripts

```json
"scripts": {
  "check:design-kit": "design-kit-check src"
}
```

## 3. Add to the Consumer Project's `AGENTS.md`

Paste this short block into the consumer repo's `AGENTS.md` so any AI agent loads the skill and runs the mechanical check:

```markdown
## UI Design System (`design-kit`)

- UI は `design-kit`（`Button`, `Panel`, `Field`, `ControlFrame`, `Status`, `Bracket`, `Checkbox`, `Radio`, `Switch`, `Slider`, `Progress`）と `design-kit/styles.css` を使用する。
- UI 実装・CSS 編集の前に `nobu-design-kit` スキルを確認すること。
- 生の HEX 色、`border-radius`、独自ボタン、ネイティブの checkbox/radio/range/progress を書かないこと。
- UI 変更後は必ず `npm run check:design-kit`（`npx design-kit-check src`）を実行し、違反 0 件を確認すること。
```
