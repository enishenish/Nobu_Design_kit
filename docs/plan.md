# 実装計画と進捗

更新日: 2026-12-30 / アプリ v0.3.0 / design v0.3 / handoff-01

## 現在地

P0（開発基盤）、P1（両テーマ・共通UI・部品一覧）、P2（チャット）、P3（ログ・SVGグラフ）、P4（自己紹介・作品表示）、およびD40の共通括弧UI部品（`Bracket` / `Checkbox` / `Radio` / `Switch` / `Slider` / `Progress`、`07 Controls`、`SeriesChart` への `Checkbox` 統合）まで実装とOrca内蔵ブラウザー検証を完了しています。

現在の自動検査は、`npm run typecheck`、`npm run lint`（`strictTypeChecked` + 依存境界ルール）、`npm run build`、`npm run build:lib`、`npm run check:design-kit`（78ファイル）、`npm run check:version`、`npm run test:chat`（25件）、`npm run test:logs`（11件）、`npm run test:portfolio`（6件）、`npm run test:guardrails`（12件）、`npm run test:skill`（13件〔Windows サンドボックスではシンボリックリンク検証1件スキップ〕）、`npm run test:select`（4件）、および `npm run check:contrast`（240組）のすべてに合格しています。

詳細な実施結果・スクリーンショット・コマンド出力は各マイルストーン記録（[括弧UI拡張](../handoff/controls-bracket-2026-12-26.md) / [240組コントラスト](../handoff/contrast-controls-2026-12-26.md) / [P4の記録](../handoff/p4-portfolio-2026-12-25.md) / [P3の記録](../handoff/p3-logs-2026-12-25.md) / [P2第2回の記録](../handoff/p2-round2-2026-12-24.md) / [構造整理の記録](../handoff/refactoring-conventions-2026-12-24.md)）を参照してください。実機IME・Mac `Cmd+Enter`（`C05`）、200%拡大（`X06`）、Windows `forced-colors`（`X08`）、スクリーンリーダー（`X09`）、補助ブラウザー（Firefox / Safari）等の実機受入確認は残っています。

## 変更の履歴

| 時点 | 主な内容 | 記録 |
|---|---|---|
| 2026-12-30 | 単一選択専用の軽量共通 `Select` 部品（`src/ui/Select/` / `test:select` 4件）を12番目の公開部品として追加し、アプリ内5箇所の `<select>` と `04 Fields` を置換（D46） | [判断記録 D46](decisions.md) / [共通部品契約](components.md) |
| 2026-12-28 | 統一バージョニング（`v0.2.0`）・`CHANGELOG.md`・`check:version`・`design-kit-skill` CLI / `test:skill`（13件）・`prepare`・`devDependencies`/`peerDependencies`整理・`check-design-kit` 強化（D44） | [判断記録 D44](decisions.md) / [CHANGELOG](../CHANGELOG.md) |
| 2026-12-27 | ライブラリ配布・`design-kit-check` CLI・`nobu-design-kit` スキル整備および3監査修正・E2E拡充（D43） | [判断記録 D43](decisions.md) / [ガードレールテスト](../scripts/check-design-kit.test.mjs) |
| 2026-12-26 | 品質・リファクタリング・CSS整合性・テスト監査（CSS規約統一、`SeriesChart` / `LogTable` / `ControlFrame` / `Progress` / `Slider` 改善、`test:logs` 11件） | 統合済み（`058d08b`） |
| 2026-12-26 | 文書整合性監査・履歴アーカイブ整理・`eslint.config.js` `temp` 除外削除（D41） | [文書監査の記録](../handoff/docs-audit-2026-12-26.md) |
| 2026-12-26 | 括弧と光のライン共通UI部品追加、`07 Controls`、`SeriesChart` 統合、色240組検証（D40） | [括弧UIの記録](../handoff/controls-bracket-2026-12-26.md) / [240組](../handoff/contrast-controls-2026-12-26.md) |
| 2026-12-25 | P4 自己紹介・作品表示（`#portfolio`）実装、`test:portfolio` 6件・`test:chat` 25件確認（D39） | [P4の記録](../handoff/p4-portfolio-2026-12-25.md) |
| 2026-12-25 | P3 ログ・SVGグラフ（`#logs`）実装・リファクタリング監査反映、`test:logs` 8件・色218組確認（D37・D38） | [P3の記録](../handoff/p3-logs-2026-12-25.md) |
| 2026-12-24 | P2第2回 統合・URL履歴・フォーカス回復検証、`test:chat` 23件・`U02` 押下状態確認 | [P2第2回の記録](../handoff/p2-round2-2026-12-24.md) |
| 2026-12-24 | 構造整理・共通UI/CSS規約明文化・`strictTypeChecked` 導入・実画面再確認（D35・D36） | [構造整理の記録](../handoff/refactoring-conventions-2026-12-24.md) |
| 2026-09-17 – 09-20 | P0/P1初版〜調整、P2計画・第1回・チャンネル調整・過去コントラスト検査表（アーカイブ済み） | [アーカイブ索引](../handoff/archive/README.md) |

各アーカイブ記録の色・形・検査件数はその時点のものです。現在の仕様へ読み替えません。

## 段階ごとの進捗

| 段階 | 作業範囲 | 完了の判断 | 状態 |
|---|---|---|---|
| H | 設計・作業規約・初回タスク・参考画像・ZIP | リンク、内容、同梱物を検査 | 準備済み（[package-check.md](../handoff/archive/package-check.md)） |
| R | 資料・goal imageの照合、方針更新、環境・Skill調査 | 差分・確認済み方針・残件を記録 | 実施済み（[preparation-report](../handoff/archive/preparation-report-2026-09-17.md)） |
| P0 | 環境、Vite基盤、指示書取り込み、トークン、最小テーマ | B01–B06 | 実装・確認済み（`06aaec1` 以降維持） |
| P1 | Button/Panel/Field/Status、部品一覧、テーマと確認設定 | U01–U08、関係するX項目 | 実装・内蔵ブラウザー確認済み（`X06` / `X08` `forced-colors` / `X09` 等は実機確認待ち） |
| P2 | チャット、固定データ、送信/失敗/再試行、シナリオ、URL履歴 | C01–C14、関係するX項目 | 実装・統合検証済み（`C05` / `X06` / `X08` `forced-colors` / `X09` 等は実機確認待ち） |
| P3 | ログ検索・状態フィルター・SVGグラフ | L01–L05、関係するX項目 | 実装・検証済み（`X06` / `X08` `forced-colors` / `X09` 等は実機確認待ち） |
| P4 | プロフィール・作品表示 | P01–P03、関係するX項目 | 実装・検証済み（`X06` / `X08` `forced-colors` / `X09` 等は実機確認待ち） |
| UI拡張（D40） | Bracket / Checkbox / Radio / Switch / Slider / Progress、`07 Controls`、`SeriesChart` 統合 | U01 / U04 / U06 / U07、L03 / L05、色240組 | 実装・検証済み（`X06` / `X08` `forced-colors` / `X09` 等は実機確認待ち） |
| 配布・スキル基盤（D43–D44） | ライブラリ配布（`dist-lib/`）、`design-kit-check` / `design-kit-skill` CLI、`v0.2.0` 統一バージョニング | `build:lib`、`check:design-kit`、`check:version`、`test:guardrails`（12件）、`test:skill`（13件） | 実装・自動検査済み（利用先プロジェクトでの実地検証待ち） |

## P2の進め方（実施履歴）

| 回 | 範囲 | 終了時点 |
|---|---|---|
| 計画（実施済み） | 実装との照合、配置・状態・URL境界、画面/操作、受入方法、分割と判断案 | [p2-plan.md](../handoff/archive/p2-plan.md) としてアーカイブ |
| 実装・検証1（実施済み） | S1/S2、固定データ、状態・モック・失敗/再試行/編集/破棄、基本画面と最小のApp接続 | 4シナリオと主要操作、20テスト・基本表示を確認（[第1回](../handoff/archive/p2-core-2026-09-17.md)） |
| 実装・検証2（実施済み） | URL/履歴・シナリオ/リセット設定の統合、フォーカス回復、内蔵ブラウザー統合検証 | 23テスト・200組色検査・統合経路PASS（[第2回](../handoff/p2-round2-2026-12-24.md)） |

## P0で決めたこと

既存のfnm 1.39.0が管理するNode 24.21.0 / npm 12.0.2を採用しました（`.node-version` / `package.json`）。Nodeの直接インストールはしていません。主要依存、ロック、実行コマンド、OS書体のfallback、CSSトークン、Appでのテーマ適用を整備しました。

不正なthemeは未指定扱いで保存設定・OS設定へ戻ります。説明を表示し、リセットでURLと表示状態を初期化します。テーマ変更は入力を保持します。境界は [preview.md](preview.md) に記録しています。

## 自動テストの構成

Node 24標準の `node:test` でTypeScriptを直接読み、追加のテストライブラリ・実行時依存なしでアプリ純粋ロジック46件およびCLI・配布基盤25件の計71件を検査しています。

- `npm run test:chat`: 25件（`src/features/chat/*.test.mjs` の状態・モック17件 ＋ `src/app/previewLocation.test.mjs` のURL境界8件）
- `npm run test:logs`: 11件（`src/features/logs/logsState.test.mjs` の検索・AND絞り込み・系列選択・Y軸スケール・要約・窓スライド・終端ラベル配置）
- `npm run test:portfolio`: 6件（`src/features/portfolio/portfolioState.test.mjs` のタグ収集・絞り込み・詳細開閉・安全なリンク解決）
- `npm run test:select`: 4件（`src/ui/Select/selectState.test.mjs` の選択状態・無効スキップ・タイプアヘッド・上下反転配置）
- `npm run test:guardrails`: 12件（`scripts/check-design-kit.test.mjs` の CSS/TSX ガードレール・CLI E2E・`dist-lib` SSR スモーク・ReDoS 回帰・`--self` 検査。`dist-lib` 生成と `devDependencies` の `react`/`react-dom` を使用）
- `npm run test:skill`: 13件（`scripts/manage-skill.test.mjs` の `install` / `status` / `update` / `uninstall` ライフサイクル・非管理ディレクトリ保護・Windows マニフェスト境界・CLI 実行）

純粋関数テストの合格で、フォーカス・実機日本語IME・スクリーンリーダー読み上げの実機確認を代用しません。

## 保留しているもの

| 項目 | 今の扱い | 決める時点 |
|---|---|---|
| 旧ファイルとの照合 | 原本未入手 | 原本を受け取ったとき |
| 実機・支援環境検査（`C05` / `X06` / `X08` `forced-colors` / `X09` 等） | 実施記録の未確認項目に手順を記載 | 対応するブラウザー・実機で確認時 |
| 追加Skill | 必須追加なし。Orca内蔵ブラウザー操作で確認。Playwrightは反復検証の候補 | 継続的なE2E反復検証が必要になったとき |
| フォント配布 | OS標準で開始 | 特定書体が必要になったとき |
| 正式名称・ロゴ | なし | ユーザー指定時 |
| プロフィール・作品の実データ | サンプルで開始（P4） | 実データを受け取ったとき |
| 大規模データ・API・認証・保存 | 初期対象外 | 用途が具体化したとき |
| 公開先 | 未指定 | 公開が依頼されたとき |

## 更新方法

段階や変更を完了にする前に、該当する受入条件の結果を実施記録へ残します。未確認の理由も記録し、完了という言葉で隠さないようにします。判断変更は [decisions.md](decisions.md) へ。実装結果の記録形式は [報告テンプレート](../handoff/implementation-report-template.md) を利用できます。
