# 括弧と光のライン（Bracket UI 共通部品）実装と検証の実施記録

## 対象

- 日付: 2026-12-26
- 実装段階 / 依頼範囲: 共通 UI 部品拡張（`Bracket` / `Checkbox` / `Radio` / `Switch` / `Slider` / `Progress`、Light テーマ配色生成、240 組コントラスト検査、`07 Controls` 見本、P3 `SeriesChart` への `Checkbox` 統合）
- デザイン版: design v0.3 / アプリ v0.1.0
- Git commit（管理している場合）: `932873e` 上の作業ツリー（未コミット）
- OS / CPU: Windows
- Node / npm / Vite / React / TypeScript: Node v24.24.0 / npm 11.21.3 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2（`.node-version` は 24.21.0）
- ブラウザー / 版: Orca 内蔵ブラウザー（headless / desktop embedded）

## 変更内容

- [tokens.css](../src/styles/tokens.css) / [check-contrast.mjs](../scripts/check-contrast.mjs): `temp/bracket-ui-source/bracket-ui/` の Dark 配色をベースに Light テーマの制御部品トークン（`--color-control-bracket-subtle`, `--color-control-mark`, `--color-control-thumb-off`, `--color-control-rail`, `--color-control-tick`, `--color-control-tick-major`, `--color-control-beam-core`, `--color-control-progress-tip`, `--control-glow`, `--control-complete-glow`, `--control-wash`, `--motion-control`）を生成して追加。`check-contrast.mjs` へ 22 組（静的 18 組＋wash 合成 4 組）を追加し計 240 組を検査（[contrast-controls-2026-12-26.md](contrast-controls-2026-12-26.md)）。
- `src/ui/` 新規共通部品（すべて `ComponentProps`・`className` ルート付与・`forced-colors`・`reduced-motion` 対応）：
  - [Bracket.tsx](../src/ui/Bracket/Bracket.tsx) / [Bracket.module.css](../src/ui/Bracket/Bracket.module.css): 左右括弧の共通装飾ラッパー。
  - [Checkbox.tsx](../src/ui/Checkbox/Checkbox.tsx) / [Checkbox.module.css](../src/ui/Checkbox/Checkbox.module.css): チェック・`indeterminate` 横線・`disabled` 対応。
  - [Radio.tsx](../src/ui/Radio/Radio.tsx) / [Radio.module.css](../src/ui/Radio/Radio.module.css): 行全体と補助値（`detail`）を囲むラジオ選択。
  - [Switch.tsx](../src/ui/Switch/Switch.tsx) / [Switch.module.css](../src/ui/Switch/Switch.module.css): `role="switch"` の ON/OFF 縦線・`locked`（鍵アイコン＋`disabled`）対応。
  - [Slider.tsx](../src/ui/Slider/Slider.tsx) / [Slider.module.css](../src/ui/Slider/Slider.module.css): `input[type="range"]`＋5% 刻み目盛り・縦線つまみ。
  - [Progress.tsx](../src/ui/Progress/Progress.tsx) / [Progress.module.css](../src/ui/Progress/Progress.module.css): `role="progressbar"`・先端ハイライト・完了時 `complete`（`--color-success`）切替。
- [ControlLab.tsx](../src/preview/ControlLab/ControlLab.tsx) / [ControlLab.module.css](../src/preview/ControlLab/ControlLab.module.css) / [ComponentGallery.tsx](../src/preview/ComponentGallery/ComponentGallery.tsx): `07 Controls`（サウンド設定インタラクティブ見本）を実装。
- [SeriesChart.tsx](../src/features/logs/SeriesChart/SeriesChart.tsx) / [SeriesChart.module.css](../src/features/logs/SeriesChart/SeriesChart.module.css): 系列選択チェックボックスを `src/ui/Checkbox` へ統合。
- [eslint.config.js](../eslint.config.js): `temp/` ディレクトリを `globalIgnores` へ追加（`temp/` 内の元ファイルは未変更）。

## コマンド

| コマンド | 結果 / exit code | 補足 |
|---|---|---|
| npm run typecheck | PASS / exit 0 | `tsc -b` |
| npm run lint | PASS / exit 0 | `eslint . --max-warnings 0` |
| npm run test:chat | PASS / exit 0 | 25/25 pass |
| npm run test:logs | PASS / exit 0 | 8/8 pass |
| npm run test:portfolio | PASS / exit 0 | 6/6 pass |
| npm run check:contrast -- --report handoff/contrast-controls-2026-12-26.md | PASS / exit 0 | `Contrast: 240/240 pairs pass. Source: src/styles/tokens.css` |
| npm run build | PASS / exit 0 | `dist/` 出力 |
| npm run preview -- --port 4175 | PASS | `http://127.0.0.1:4175/` で実画面検証（ユーザー確認用に起動中） |

## 受入確認

| 受入ID | URL・操作順・環境 | PASS / FAIL / 未確認 / 対象外 | 証拠・理由 |
|---|---|---|---|
| B03 / B05 | ローカル CLI | PASS | `typecheck` / `lint` / `build` すべて exit 0、実行時依存は `react` / `react-dom` のみ |
| U01 / U04 / U06 / U07 | `/?theme=dark#components` / `/?theme=light#components` | PASS | 07 Controls の Checkbox（親子 `indeterminate` 連動）・Radio・Switch・Slider・Progress 再開/一時停止を確認。色 240 組合格 |
| X05 | `/?theme=dark#components`（1440×900 / 320×844） | PASS | 320px 幅で `scrollWidth <= innerWidth`（`true`）、コンソールエラー・警告 0 件 |
| L03 / L05 | `/?theme=dark&scenario=default#logs` | PASS | `SeriesChart` の系列切替に新 `Checkbox` を適用し、表示・目視確認済み |
| X08（`reduced-motion`） | `/?theme=dark&scenario=default#logs` | PASS（エミュレーション） | `orca set media --reduced-motion reduce` で `--motion-control: 0s` を確認 |
| X06 / X08（`forced-colors`） / X09 | 200% 拡大 / Windows ハイコントラスト / スクリーンリーダー / 補助ブラウザー | 未確認 | 実ブラウザー UI 倍率 200%、Windows `forced-colors` 実切替、スクリーンリーダー実読み上げ、Firefox / Safari 確認が未実施 |

## 実画面

| 画像 | テーマ・画面 | viewport・倍率 | ブラウザー・書体 |
|---|---|---|---|
| [Dark 07 Controls](screenshots/controls-dark-2026-12-26.png) | dark / components | 1440×900 / 100% | Orca 内蔵ブラウザー / OS 標準 |
| [Light 07 Controls](screenshots/controls-light-2026-12-26.png) | light / components | 1440×900 / 100% | Orca 内蔵ブラウザー / OS 標準 |
| [Dark 320px](screenshots/controls-dark-320-2026-12-26.png) | dark / components | 320×844 / 100% | Orca 内蔵ブラウザー / OS 標準 |
| [Logs Checkbox](screenshots/controls-logs-checkbox-2026-12-26.png) | dark / logs | 1440×900 / 100% | Orca 内蔵ブラウザー / OS 標準 |

## 判断と残件

- 変更した判断 ID と理由: **D40** を [decisions.md](../docs/decisions.md) に追記。
- 今回未確認のもの・再現手順: `X06`（実ブラウザー UI 200% 拡大）、`X08`（Windows `forced-colors` 実切替）、`X09`（スクリーンリーダー実読み上げ）、補助ブラウザー（Firefox / Safari）。
- 次の段階の範囲: ユーザーによる実画面確認、および必要に応じた `temp/` の整理とコミット。
