# 構造点検S1・S2の修正記録

## 対象

- 日付: 2026-12-24
- 実装段階 / 依頼範囲: P1 構造点検S1・S2の修正（[structure-review-2026-09-17.md](structure-review-2026-09-17.md) の残件対応）
- デザイン版: design v0.3 / アプリ v0.1.0
- Git commit（管理している場合）: `4f4d7de` 上の作業ツリー（未コミット）
- OS / CPU: Windows
- Node / npm / Vite / React / TypeScript: Node v24.24.0 / npm 11.21.3 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2（`.node-version` は 24.21.0）
- ブラウザー / 版: Orca内蔵ブラウザー（headless / desktop embedded）

## 変更内容

- [App.tsx](../../src/app/App.tsx)（S1修正）: スキップリンク「部品一覧へ移動」の `onClick` で `event.preventDefault()` を呼び、URLハッシュ変更による `ComponentGallery` の再マウントを防ぎつつ、`#components` への `focus()` と `scrollIntoView()` を行うよう修正。
- [tokens.css](../../src/styles/tokens.css)（S2修正）: `:root[data-theme='light']` 内で `:root` と同値重複していた `--color-primary-surface: #ff9b4f;` と `--color-on-primary: #301a0a;` を削除し、`:root` からの継承へ一本化。
- 文書更新: [README.md](../../README.md)、[plan.md](../../docs/plan.md)、[preview.md](../../docs/preview.md)、[source-status.md](../../docs/source-status.md)、[acceptance.md](../../docs/acceptance.md) に S1・S2 解消済みの状況を反映（過去の報告ファイルは変更せず保持）。

## コマンド

| コマンド | 結果 / exit code | 補足 |
|---|---|---|
| npm ci --offline --no-audit --no-fund | PASS / exit 0 | 160 packages added（`node_modules` 未作成のworktreeにて） |
| npm run typecheck | PASS / exit 0 | `tsc -b` |
| npm run lint | PASS / exit 0 | `eslint . --max-warnings 0`（警告0） |
| npm run check:contrast | PASS / exit 0 | `Contrast: 188/188 pairs pass. Source: src/styles/tokens.css` |
| npm run build | PASS / exit 0 | `dist/` 出力（238ms） |
| npm run preview | PASS | `http://127.0.0.1:4173/` で検証後停止 |

## 受入確認

| 受入ID | URL・操作順・環境 | PASS / FAIL / 未確認 / 対象外 | 証拠・理由 |
|---|---|---|---|
| B03 | ローカルCLI | PASS | `typecheck` / `lint` / `build` すべて exit 0 |
| B05 | `package.json`・実行確認 | PASS | 実行時依存は `react` / `react-dom` のみ |
| U01 | `/?theme=light#components` / `/?theme=dark#components` | PASS | Orca内蔵ブラウザーで両テーマ切替（`data-theme`）と表示を確認 |
| U04 / X07 | `/?theme=dark&scenario=default#chat`（Orca内蔵ブラウザー） | PASS | 「表示名」に `入力保持チェック` を入力後、スキップリンクへ `focus` → `Enter`。`activeElement.id === 'components'`、`location.hash === '#chat'`、入力値 `入力保持チェック` の保持を確認（S1解消） |
| U07 | `npm run check:contrast` + Light/Dark評価 | PASS | 188/188組合格。Light/Dark双方で `--color-primary-surface: #ff9b4f`、`--color-on-primary: #301a0a` を `getComputedStyle` で確認（S2解消） |
| X02 | `/?theme=dark&scenario=default#chat` | PASS | 未実装画面説明「この画面は未実装です。部品一覧を表示しています。」の表示を確認 |
| X05 | `/?theme=dark#components`（320×844） | PASS | `scrollWidth: 305 <= innerWidth: 320`、コンソールエラー0件を確認 |
| X06 / X08 / X09 | 200%拡大 / OS支援設定 / スクリーンリーダー | 未確認 | 今回の対象外・実機確認待ち |

## 実画面

今回はスキップリンクのDOM挙動とテーマトークン計算値・320pxリフローをOrca内蔵ブラウザーのDOM評価で確認し、新規スクリーンショット保存は行っていません。視覚比較の基準は [Secondary整理時の実施記録](secondary-cleanup-2026-09-17.md) を参照してください。

## 判断と残件

- 変更した判断IDと理由: 設計判断の変更なし（`docs/decisions.md` 更新なし）。
- 今回未確認のもの・再現手順: 200%ブラウザー拡大（X06）、forced colors / reduced motion のOS環境切替（X08）、スクリーンリーダー（X09）、ボタン押下継続状態の実画面（U02）、保存失敗時の操作（X03）、P2の実機IME。
- 次の段階の範囲: P2（チャット画面・固定データ・送信/失敗/再試行・シナリオ）の実装、または残りの実機・支援設定確認。
