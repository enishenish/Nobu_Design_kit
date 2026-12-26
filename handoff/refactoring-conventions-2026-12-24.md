# 構造整理・共通UI/CSS規約の明文化・実画面確認 実施記録

## 対象

- 日付: 2026-12-24
- 実装段階 / 依頼範囲: P0/P1 構造整理（S1/S2解消、共通UI契約・CSS規約の統一、contrastスクリプト整理、`typescript-eslint` strictTypeChecked 導入、実画面再確認）
- デザイン版: v0.3
- OS / CPU: Windows
- Node / npm / Vite / React / TypeScript: Node 24.24.0（`package.json` 指定 24.21.x） / npm 11.21.3 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2
- ブラウザー / 版: Orca 内蔵ブラウザー（Chrome/156.0.8078.129 Electron/45.6.1）

## 変更内容

- **S1 解消・URL境界分離**: [previewState.ts](../src/app/previewState.ts) で `requestedScreen` と `activeScreen` を分離し、[App.tsx](../src/app/App.tsx) の `ComponentGallery` `key` を `activeScreen` 基準へ変更。スキップリンクは `event.preventDefault()` でハッシュ書き換えを抑止し、`#components` へのフォーカス移動のみ行うよう修正。
- **S2 解消**: [tokens.css](../src/styles/tokens.css) の `:root[data-theme='light']` から `:root` と同値の `--color-primary-surface` / `--color-on-primary` を削除。
- **共通UI契約の統一**: [ControlFrame.tsx](../src/ui/ControlFrame/ControlFrame.tsx) に `className` を追加して [ControlFrame.module.css](../src/ui/ControlFrame/ControlFrame.module.css) から `flex: 1` を除去。[Field.tsx](../src/ui/Field/Field.tsx) の `className` 付与先をルート `.field` へ統一。全 `src/ui/` コンポーネントを React 19 `ComponentProps<...>` ベースへ移行して `ref` を透過対応し、`ButtonVariant` / `PanelDensity` / `StatusTone` 等ユニオン型と `Props` 型をエクスポート。[Panel.tsx](../src/ui/Panel/Panel.tsx) / [Status.tsx](../src/ui/Status/Status.tsx) の `className` 結合を `filter(Boolean).join(' ')` へ統一。
- **CSS冗長性・書式の統一**: [ControlFrame.module.css](../src/ui/ControlFrame/ControlFrame.module.css) と [Panel.module.css](../src/ui/Panel/Panel.module.css) の `::before` / `::after` に重複していた 8 頂点 `clip-path` 式を `--cut` 変数で共通化。[App.module.css](../src/app/App.module.css) / [ComponentGallery.module.css](../src/preview/ComponentGallery/ComponentGallery.module.css) で親からの要素タグ依存セレクターを明示クラス（`.themeSelectFrame`, `.resetButton`, `.panelAction`）へ置換、`font:` ショートハンドによる `line-height` リセット解消、ウェイト `600` 統一、ブレークポイント `1080px / 720px`（狭幅例外 `360px`）統一、複数行フォーマット整形を実施。[base.css](../src/styles/base.css) の `body` も `font-family` / `font-size` / `line-height` に展開。[galleryContent.ts](../src/preview/ComponentGallery/galleryContent.ts) は `StatusTone` を参照。
- **`typescript-eslint` strictTypeChecked 導入**: [eslint.config.js](../eslint.config.js) に `tseslint.configs.strictTypeChecked` と `parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }` を設定（JSX イベントハンドラー短縮記法用に `@typescript-eslint/no-confusing-void-expression: ['error', { ignoreArrowShorthand: true }]` を指定）。[main.tsx](../src/main.tsx) の非nullアサーション `!` を明示ガードへ、[App.tsx](../src/app/App.tsx) のテンプレート内数値を `String(resetKey)` へ修正。未使用変数・未使用import・冗長な条件分岐（`no-unnecessary-condition`）は0件。
- **コントラスト検査スクリプト整理**: [check-contrast.mjs](../scripts/check-contrast.mjs) の 5 重ネストを責務別関数へ分割（出力・188組の検査仕様は変更なし）。
- **設計規約の明文化**: [AGENTS.md](../AGENTS.md)、[architecture.md](../docs/architecture.md)、[components.md](../docs/components.md)、[preview.md](../docs/preview.md)、[decisions.md](../docs/decisions.md)（D31 / D32）、[plan.md](../docs/plan.md)、[README.md](../README.md)、[FILES.md](../FILES.md) を更新。

## コマンド

| コマンド | 結果 / exit code | 補足 |
|---|---|---|
| npm ci | PASS / exit 0 | 依存追加なし（ワークツリー環境初期化のため実行） |
| npm run typecheck | PASS / exit 0 | 最終編集後に実行 |
| npm run lint | PASS / exit 0 | `strictTypeChecked` + `--max-warnings 0`、警告 0 |
| npm run build | PASS / exit 0 | typecheck + vite build |
| npm run check:contrast | PASS / exit 0 | 188/188 pairs pass |
| npm run preview | PASS | `http://127.0.0.1:4173/`（検証後に停止） |
| jscpd（src scripts） | PASS / exit 0 | デッドコード 0件、重複 2件・1.2%（意図的分離のみ） |

## 受入確認

| 受入ID | URL・操作順・環境 | PASS / FAIL / 未確認 / 対象外 | 証拠・理由 |
|---|---|---|---|
| B03 / B04 / B05 | CLI + `http://127.0.0.1:4173/` / Chrome 156 (Electron 45.6.1) | PASS | `typecheck` / `lint` / `build` / `check:contrast` すべて exit 0、実行時依存は `react` / `react-dom` のみ、ブラウザーコンソール error/warn 0件 |
| U01 / U02 / U03 / U08 | `/?theme=dark#components`・`/?theme=light#components` / 1440×900 | PASS | 両テーマ描画、Panel/ControlFrame の `--cut` `clip-path` 適用、Field 内 `ControlFrame` `flexGrow: 0`・設定内 `themeSelectFrame` `flexGrow: 1`、パネル間隔 `24px` を実DOM・画像で確認 |
| U02（押下継続） | — | 未確認 | 押し続けた状態の視覚確認は未実施（`npm run preview` でマウス押下継続により確認可能） |
| U04 / X07 | `/?theme=dark#components` / Tab移動 | PASS | 青緑の外側フォーカス枠が欠けずに表示されることを画像で確認（[Dark focus](screenshots/refactor-dark-focus.png)） |
| U05 / U06 | `/?theme=light&scenario=default#chat` | PASS | `ワークスペースID` が `disabled: true`・`aria-describedby` 接続済み。`変更を保存` で `保存中…` / `aria-busy="true"` / `disabled: true` 後に `サンプルを保存しました。` を確認 |
| X02 / X03 / X04 | `#chat` で表示名へ `入力保持チェック` 入力 → スキップリンク Enter → テーマ `light` 切替 → `データをリセット` | PASS | S1解消確認（`activeElement.id === "components"`, `hash === "#chat"`, 入力保持）。テーマ切替後も入力保持。リセットで `?theme=light&scenario=default#components` へ正規化し `Mizuki / ミズキ` へ初期化 |
| X05 | `/?theme=dark#components` / 768×1024・390×844・320×640 | PASS | すべて `scrollWidth <= innerWidth`（横スクロールなし）、パネル間隔 `24px`、768px 2列・390px 1列・320px パレット2列を確認 |
| X06 / X08 / X09 | 200%拡大 / forced colors / reduced motion / スクリーンリーダー | 未確認 | CLI 自動操作では OS 機能・ブラウザー実UI倍率・音声読上げを検証できないため未確認。手動確認手順は [structure-review-2026-09-17.md](archive/structure-review-2026-09-17.md) に準拠 |

## 実画面

| 画像 | テーマ・シナリオ | viewport・倍率 | ブラウザー・書体 |
|---|---|---|---|
| [Dark desktop](screenshots/refactor-dark-desktop.png) | dark / default | 1440×900 / 100% | Chrome 156 (Electron 45.6.1) / OS標準 |
| [Light desktop](screenshots/refactor-light-desktop.png) | light / default | 1440×900 / 100% | Chrome 156 (Electron 45.6.1) / OS標準 |
| [Dark focus](screenshots/refactor-dark-focus.png) | dark / default（Tabフォーカス） | 1440×900 / 100% | Chrome 156 (Electron 45.6.1) / OS標準 |
| [Dark 320](screenshots/refactor-dark-320.png) | dark / default（狭幅） | 320×640 / 100% | Chrome 156 (Electron 45.6.1) / OS標準 |

## 判断と残件

- 変更した判断IDと理由: **D31**・**D32** を [decisions.md](../docs/decisions.md) に追記。
- 今回未確認のもの・再現手順: 200%ブラウザー拡大、forced colors / reduced motion の実環境切替、スクリーンリーダー、ボタン押下継続状態、P2 の実機日本語 IME。
- 次の段階の範囲: P2（チャット機能）へ着手。
