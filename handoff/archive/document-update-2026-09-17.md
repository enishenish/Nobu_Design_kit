# 文書更新とコミット前の検査

## 対象

- 日付: 2026-09-17 / P0・P1 / アプリv0.1.0 / design v0.3
- 依頼範囲: 文書整合性の指摘T1–T3を更新し、これまでの未コミット変更を1件にまとめる。
- Git: main。この記録を含むコミットに、初版06aaec1以降の変更を集約する。
- 環境: Windows x64、Node 24.21.0 / npm 12.0.2 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2
- ブラウザー: 今回は実画面の再検査を実施していない。

## 変更

実装を基準に、[文書整合性の点検](document-consistency-review-2026-09-17.md) の3件を反映しました。今回の更新でアプリのソース・設定・動作・見た目は変更していません。

| 指摘 | 更新内容 |
|---|---|
| T1: 固定データ資料が実装前の説明 | [fixtures.md](../../docs/fixtures.md) にP1の実装済みデータと保存デモの配置を記載。P2–P4の計画と分けた |
| T2: 現行と将来のリセット動作が混在 | [interactions.md](../../docs/interactions.md) と [preview.md](../../docs/preview.md) にP1の入力・タイマー初期化、components / defaultへの正規化、channel削除、theme維持を記載。P2以降の履歴・リセットは計画と明記した |
| T3: 過去の画像・件数が現在地と混在 | [README](../../README.md)、[plan.md](../../docs/plan.md)、[source-status.md](../../docs/source-status.md)、[acceptance.md](../../docs/acceptance.md)、[visual-reference.md](../../docs/visual-reference.md) を現行と履歴に整理。現行のSecondary画像と188組の検査へ案内した |

[decisions.md](../../docs/decisions.md) は判断時点の履歴であることを補足しました。新しいデザイン判断はありません。過去の報告・検査結果・画像は保持し、更新前の文書点検には今回の対応記録へのリンクを追加しました。[FILES.md](../../FILES.md) も更新しています。

コミットには、以前の依頼で実装・検査した半透明ボタン、4 / 6 / 12pxのカット、Dark背景、Lightの識別改善、フォームと24px間隔、Secondaryの役割トークン、UIと状態処理の分離、重複整理、その資料・画像・検査記録を含めます。実装側の詳細と確認範囲は [Secondary整理の記録](secondary-cleanup-2026-09-17.md) および各変更時点の記録にあります。

## コマンド

| コマンド・検査 | 結果 / exit code | 補足 |
|---|---|---|
| npm ci | 未実施 | 依存とロックを変更していない。初版の再現検査は過去の記録を参照 |
| npm run typecheck | PASS / 0 | 型検査 |
| npm run lint | PASS / 0 | 警告0 |
| npm run build | PASS / 0 | 33モジュール。型検査も含む |
| npm run check:contrast | PASS / 0 | 現行CSSを読み188 / 188組が合格。過去のレポートを上書きしていない |
| docs/tokens.mdとCSSの照合 | PASS / 0 | 22トークン×両テーマの44件が一致。監査用の一時スクリプトを使用 |
| Markdownの相対リンク・FILES.mdの一覧照合 | PASS / 0 | 38文書の302リンクにリンク切れなし。全97ファイルを一覧に掲載 |
| git diff --check | PASS / 0 | 空白エラーなし |
| npm run dev / preview | 今回は再起動・再確認なし | 既存の実画面記録と区別する |

## 受入確認

| 受入ID・対象 | 確認方法 | 結果 | 根拠 |
|---|---|---|---|
| B03 | 現在の作業ツリーで型・lint・build | PASS | 上記コマンドがすべてexit 0 |
| B06 / T1–T3 | 実装と関連文書を照合し、現行・計画・履歴を整理 | PASS | 資料を保持して本文・案内を更新 |
| 色の値・組合せ | CSSの数値検査と文書の値を照合 | PASS | 188組の数値検査、44件の値の一致。実画面検査の代替とはしない |
| その他U・X項目 | 今回は文書のみ更新 | 今回未確認 | 過去の確認範囲と残件を引き継ぐ |
| C・L・P項目 | P2以降は未実装 | 対象外 | 今回の依頼範囲に含まない |

## 実画面

今回のスクリーンショット追加・再撮影はありません。現行の両テーマ・狭幅の画像、撮影環境、主要操作の結果は [Secondary整理の記録](secondary-cleanup-2026-09-17.md) を参照してください。

## 判断と残件

- [構造点検](structure-review-2026-09-17.md) のS1（未実装ハッシュからスキップリンクで移動すると入力を失う）とS2（Lightの同値トークン2件）は未修正です。再現手順と修正候補は同記録にあります。
- 200%のブラウザー拡大、OSのforced colors / reduced motion、スクリーンリーダー、別ブラウザー、押下を保持した状態の見た目、保存失敗・OSテーマの動的変更は未確認です。対応する実機で [acceptance.md](../../docs/acceptance.md) と [Secondary整理の記録](secondary-cleanup-2026-09-17.md) の手順に従って確認します。
- 日本語IMEの送信検査はP2実装後に、実機で変換中と確定時のCtrl/Cmd+Enterを確認します。P1のテキスト入力確認を送信検査の代わりにはしません。
- 次の範囲はS1/S2の修正とP1の残りの実機確認、その後にP2です。今回の文書更新で修正・確認済みとは扱いません。
