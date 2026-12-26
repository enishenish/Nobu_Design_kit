# 履歴アーカイブ索引（handoff/archive）

最終更新: 2026-12-26

このディレクトリには、後続の実装・マイルストーンによって置き換えられた**過去の計画・中間修正記録・過去時点のコントラスト検査スナップショット**を、設計判断の経緯や未確認手順を失わないよう無欠損で保管しています。

- 現在の仕様・ルール: [README.md](../../README.md) / [docs/plan.md](../../docs/plan.md) / [docs/decisions.md](../../docs/decisions.md)
- 現行のマイルストーン記録（`handoff/` 直下）:
  - [構造整理・共通UI/CSS規約の明文化（2026-12-24）](../refactoring-conventions-2026-12-24.md)
  - [P2第2回：統合・URL履歴・受入確認（2026-12-24）](../p2-round2-2026-12-24.md)
  - [P3：ログ・グラフ実装と検証（2026-12-25）](../p3-logs-2026-12-25.md)
  - [P4：自己紹介・作品表示実装と検証（2026-12-25）](../p4-portfolio-2026-12-25.md)
  - [括弧と光のライン共通UI拡張（2026-12-26）](../controls-bracket-2026-12-26.md)
  - [現行240組コントラスト検査結果（2026-12-26）](../contrast-controls-2026-12-26.md)

各アーカイブ記録に記載された色・形・件数・コマンド結果は**当時の時点のもの**であり、現在の実装仕様へそのまま読み替えないでください。

## 1. 初期準備・P0/P1 履歴（14件）

| ファイル | 内容 |
|---|---|
| [package-check.md](package-check.md) | 初回引き渡し時点の検査記録 |
| [local-codex-first-task.md](local-codex-first-task.md) | 実施済みのP0/P1初回依頼文の履歴 |
| [preparation-report-2026-09-17.md](preparation-report-2026-09-17.md) | 資料・画像・環境・Skillの実装前点検 |
| [token-preflight-2026-09-17.md](token-preflight-2026-09-17.md) | 初期色90組の予備計算・基準未達（1組）の記録 |
| [implementation-report-2026-09-17.md](implementation-report-2026-09-17.md) | P0/P1初版（`06aaec1`）の実施記録 |
| [outline-revision-2026-09-17.md](outline-revision-2026-09-17.md) | パネル・ボタンの輪郭調整（透明太枠・非対称カット） |
| [tint-revision-2026-09-17.md](tint-revision-2026-09-17.md) | ボタンの半透明着色・Dark背景調整 |
| [light-clarity-review-2026-09-17.md](light-clarity-review-2026-09-17.md) | カット整合点検・Light主操作色の識別改善 |
| [form-spacing-revision-2026-09-17.md](form-spacing-revision-2026-09-17.md) | フォーム四隅4px・変更不可の実線化・24px間隔調整 |
| [code-quality-review-2026-09-17.md](code-quality-review-2026-09-17.md) | P0/P1コード品質レビュー（対応前の評価） |
| [secondary-cleanup-2026-09-17.md](secondary-cleanup-2026-09-17.md) | Secondary設計・状態分離・品質整理（188組時点） |
| [structure-review-2026-09-17.md](structure-review-2026-09-17.md) | コード構造の再点検（S1/S2指摘） |
| [document-consistency-review-2026-09-17.md](document-consistency-review-2026-09-17.md) | 実装基準の文書整合性点検（T1–T3指摘） |
| [document-update-2026-09-17.md](document-update-2026-09-17.md) | 文書更新（T1–T3対応）とコミット前の検査記録 |

## 2. P2 計画・第1回・中間調整履歴（7件）

| ファイル | 内容 |
|---|---|
| [p2-plan.md](p2-plan.md) | 完了済みのP2チャット実装前計画（`docs/p2-plan.md` から移動） |
| [p2-planning-2026-09-17.md](p2-planning-2026-09-17.md) | P2計画作成時の記録 |
| [p2-core-2026-09-17.md](p2-core-2026-09-17.md) | P2第1回：チャット基本実装と検証の記録 |
| [channel-revision-2026-09-17.md](channel-revision-2026-09-17.md) | チャンネル選択・区切り・未読表示の追加調整 |
| [panel-dividers-2026-09-19.md](panel-dividers-2026-09-19.md) | チャット内部の区切り線をPanel外枠へ接続 |
| [precommit-check-2026-09-20.md](precommit-check-2026-09-20.md) | P2第1回・追加調整のコミット前点検 |
| [structure-fixes-2026-12-24.md](structure-fixes-2026-12-24.md) | 構造点検S1・S2修正（`sweeper` 検証記録） |

## 3. 過去のコントラスト検査スナップショット（8件）

| ファイル | 対象組数 | 対応時点 |
|---|---|---|
| [contrast-p1-2026-09-17.md](contrast-p1-2026-09-17.md) | 70組 | P0/P1初版 |
| [contrast-outline-2026-09-17.md](contrast-outline-2026-09-17.md) | 62組 | 透明な輪郭ボタン調整 |
| [contrast-tint-2026-09-17.md](contrast-tint-2026-09-17.md) | 176組 | ボタン半透明着色・Dark背景調整 |
| [contrast-light-clarity-2026-09-17.md](contrast-light-clarity-2026-09-17.md) | 182組 | Light主操作色・変更不可識別改善 |
| [contrast-form-spacing-2026-09-17.md](contrast-form-spacing-2026-09-17.md) | 182組 | フォーム四隅4px・実線化・間隔調整 |
| [contrast-secondary-cleanup-2026-09-17.md](contrast-secondary-cleanup-2026-09-17.md) | 188組 | Secondary役割定義・品質整理 |
| [contrast-channel-revision-2026-09-17.md](contrast-channel-revision-2026-09-17.md) | 200組 | P2チャンネル選択・未読表示追加 |
| [contrast-p3-2026-12-25.md](contrast-p3-2026-12-25.md) | 218組 | P3グラフ3系列追加 |
