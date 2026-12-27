# ドキュメント整合性監査・履歴アーカイブ整理 実施記録

## 対象

- 日付: 2026-12-26
- 実装段階 / 依頼範囲: 全ドキュメントの実コード整合性監査・更新（Task A）および重複・断片化文書の整理・履歴アーカイブ化（Task B）
- デザイン版: design v0.3 / アプリ v0.1.0
- Git commit（作業基点）: `4931903`（`feat(ui): adopt bracket UI controls with dark/light tokens, ControlLab, and logs integration`。作業開始前に `enish/docs-audit` を `932873e` から `4931903` へ fast-forward 済み）
- OS / CPU: Windows
- Node / npm / Vite / React / TypeScript: Node v24.24.0 / npm 11.21.3 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2（`.node-version` は 24.21.0）
- ブラウザー / 版: 今回はドキュメント・設定整理のみのため新規ブラウザー実画面操作は未実施（既存内蔵ブラウザー検証結果を保持）

## 変更内容

- **Task A（整合性監査・更新）**:
  - [eslint.config.js](../eslint.config.js): 削除済み `temp/` を `globalIgnores` から除去。
  - [AGENTS.md](../AGENTS.md): 入口としての簡潔さを保ちつつ、P0–P4・括弧UI実装済み、D40の光彩例外、全検証コマンドを更新。
  - [README.md](../README.md): 更新日（`2026-12-26`）、P1–P4＋`07 Controls` の現在地、Vite既定ポート表記（`5173` / `4173` 基準、実端末出力を正とする）、テスト・色検査件数（25 / 8 / 6 / 240組）を更新し、P1時系列の重複記述を凝縮。
  - [docs/plan.md](../docs/plan.md) / [docs/acceptance.md](../docs/acceptance.md): P3/P4未着手などの古い矛盾記述を解消し、D40（括弧UI）・テスト39件・色240組を反映。実機受入未確認項目（`C05` 実機IME・Mac `Cmd+Enter`、`X06` 200%拡大、`X08` Windows `forced-colors`、`X09` スクリーンリーダー、Firefox/Safari）を厳密に維持。
  - [docs/components.md](../docs/components.md): `4931903` でチャット節の途中に挿入されていた `## 括弧と光のライン部品` を `## Status` 直後へ移動し、全6部品（`Bracket` / `Checkbox` / `Radio` / `Switch` / `Slider` / `Progress`）の契約と `SeriesChart` 統合を明記。
  - [docs/tokens.md](../docs/tokens.md) / [docs/design.md](../docs/design.md) / [docs/architecture.md](../docs/architecture.md) / [docs/preview.md](../docs/preview.md) / [docs/interactions.md](../docs/interactions.md) / [docs/fixtures.md](../docs/fixtures.md) / [docs/local-setup.md](../docs/local-setup.md) / [docs/visual-reference.md](../docs/visual-reference.md): D40トークン（`--color-control-*` / `--control-*` / `--motion-control`）と240組検査、P1–P4実装済み状態、`ControlLab` のリセット・動作、既定ポート `5173`/`4173` を反映。
  - [docs/decisions.md](../docs/decisions.md): D41 を追記。
  - [FILES.md](../FILES.md): `refactoring-conventions-2026-12-24.md` / `refactor-*.png` の重複行を削除し、240組・8テスト等の説明と最新ファイル構成へ更新。
- **Task B（冗長性・断片化整理）**:
  - [docs/source-status.md](../docs/source-status.md): `docs/sources.md` の公式資料表・注記を末尾へ無欠損統合し、`docs/sources.md` を削除。
  - [handoff/archive/](archive/README.md): 完了済みの `docs/p2-plan.md`、過去のP0/P1中間記録（14件）、P2計画・第1回・中間調整（6件）、過去コントラスト検査スナップショット（8件）の計29ファイルを無欠損で移動し、アーカイブ索引を作成。全 `.md` ファイルの相対リンクを更新。

## コマンド

| コマンド | 結果 / exit code | 補足 |
|---|---|---|
| `npm ci --offline --no-audit --no-fund` | PASS / exit 0 | 160 packages added（6s） |
| `npm run typecheck` | PASS / exit 0 | `tsc -b` |
| `npm run lint` | PASS / exit 0 | `eslint . --max-warnings 0`（警告 0） |
| `npm run test:chat` | PASS / exit 0 | 25/25 pass（`previewLocation.test.mjs` 8件、チャット状態/モック 17件） |
| `npm run test:logs` | PASS / exit 0 | 8/8 pass |
| `npm run test:portfolio` | PASS / exit 0 | 6/6 pass |
| `npm run check:contrast` | PASS / exit 0 | `Contrast: 240/240 pairs pass. Source: src/styles/tokens.css` |
| `npm run build` | PASS / exit 0 | `tsc -b` + `vite build`（`dist/` 生成、287ms） |
| Markdown相対リンク・網羅性検査（Nodeスクリプト） | PASS / exit 0 | `MD files checked: 54`, `Broken links: 0`, `FILES.md duplicates: 0`, `Missing from FILES.md (docs/ & handoff/): 0`, `Stale hits in active docs: 0` |

## 受入確認

| 受入ID | URL・操作順・環境 | PASS / FAIL / 未確認 / 対象外 | 証拠・理由 |
|---|---|---|---|
| B03 / B06 | ローカル CLI | PASS | `typecheck` / `lint` / `build` exit 0、全54ファイルの相対リンク切れ0件・既存ドキュメント規約の保持を確認 |
| C05 / X06 / X08（`forced-colors`）/ X09 | 実機IME / 200%拡大 / Windows ハイコントラスト / スクリーンリーダー / Firefox / Safari | 未確認 | 今回の文書監査でも未確認のまま維持（実機検証待ち） |

## 判断と残件

- 変更した判断IDと理由: **D41** を [decisions.md](../docs/decisions.md) に追記。
- 今回未確認のもの・再現手順: `C05`（実機日本語IME・Mac `Cmd+Enter`）、`X06`（実ブラウザー UI 200% 拡大）、`X08`（Windows `forced-colors` 実切替）、`X09`（スクリーンリーダー実読み上げ）、補助ブラウザー（Firefox / Safari）。
- 任意の後続整理案（ユーザー判断用）:
  1. `handoff/screenshots/` 内の初期P1〜中間調整時の古いスクリーンショット（`p1-*`, `outline-*`, `tint-*`, `light-clarity-*`, `form-*`, `secondary-*` 等）は今回そのまま保持しています。今後さらに整理する場合は `handoff/archive/screenshots/` 等へ移すことも可能です。
  2. `docs/local-setup.md` 第4節の初期取り込み履歴を `handoff/archive/` 側へ参照分離する案もあります（現在は簡潔なため現行文書内に保持）。
  3. `docs/decisions.md` の先頭表は D01–D25 のまま残しているため、必要に応じて D26–D42 のサマリー行を先頭表へ追記すると一覧性がさらに上がります。

## 追記：Button 外縁リム仕上げ（`2a78cba`）との同期

- 実施日: 2026-12-26
- マージ内容: `main` の `2a78cba`（`feat(ui): apply subtle outer-rim translucent finish to Button`）を `enish/docs-audit` へ競合なしでマージ。
- 文書更新:
  - [docs/design.md](../docs/design.md): `color-mix()` ベース＋上端3pxシマー・左右4pxリム・右下8px斜辺ハイライトの外縁リム仕上げ（中央ウォッシュや発光なし）と状態別挙動・保守的コントラスト境界を反映。
  - [docs/tokens.md](../docs/tokens.md): `--button-edge-top: 3px`、`--button-edge-side: 4px`、`--button-edge-chamfer: 8px`、および `--button-tint-*` / `--button-danger-tint-*` / `--button-tint-disabled-opacity` の用途を明記。
  - [docs/components.md](../docs/components.md): `Button` の多層外縁リム仕上げ・`quiet` 0%初期化・`disabled` 3%均一フォールバックを反映。
  - [docs/decisions.md](../docs/decisions.md): **D42** を追記。
  - [README.md](../README.md) / [FILES.md](../FILES.md): `Button` 説明・D42参照を更新。
- 再検証結果（マージ後すべて PASS / exit 0）:
  - `npm run typecheck` (`tsc -b`), `npm run lint` (`eslint . --max-warnings 0`, 警告 0)
  - `npm run test:chat` (25/25 pass), `npm run test:logs` (8/8 pass), `npm run test:portfolio` (6/6 pass)
  - `npm run check:contrast` (`240/240 pairs pass`)
  - `npm run build` (`1.31s`)
  - Markdown相対リンク・`FILES.md` 網羅性検査（`MD files checked: 54`, `Broken links: 0`, `FILES.md duplicates: 0`, `Missing from FILES.md (docs/ & handoff/): 0`, `Stale hits in active docs: 0`）
  - 実機未確認項目（`C05` 実機IME・Mac `Cmd+Enter`、`X06` 200%拡大、`X08` Windows `forced-colors`、`X09` スクリーンリーダー、Firefox/Safari）は未確認のまま維持。
