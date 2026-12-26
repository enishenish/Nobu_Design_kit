# Secondary設計・状態分離・コード品質整理

## 対象

- 日付: 2026-09-17 / P0・P1 / アプリv0.1.0 / design v0.3
- 依頼範囲: 元の規定に沿ったSecondary設計、状態判定とUIの分離、確認できた冗長表現の整理
- Git: 初版06aaec1以降の調整差分。今回commit / pushなし
- 環境: Windows 10.0.26200 x64、Node 24.21.0 / npm 12.0.2 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2
- ブラウザー: Codex内蔵ブラウザー。正確なエンジン版・ブラウザーUIの倍率は未取得

## 変更

最初のコミット194b78dのdocs/design.mdとdocs/tokens.mdを確認しました。副操作は中立色、ミント系は成功という方針で、Secondary専用のHEX指定はありません。Neutralを基調色、Secondaryを副操作の役割として区別し、既存の中立色を基に設計しました。未入手のv0.3 CSS / JSON原本を復元したものではありません。

| Secondary | Dark | Light |
|---|---|---|
| 面の元色・輪郭 | #8394A6 | #667788 |
| 文字 | #EDF2F7 | #202A35 |
| 通常 / hover・focus / 押下の着色率 | 8% / 16% / 22% | 8% / 16% / 22% |

tokens.cssにsecondary-surface / secondary-border / button-secondary-textを追加。通常枠とは役割名を分け、中立の基調値はneutral-accentから参照します。Buttonのsecondary規則を明示し、未定義クラスの出力を修正しました。Color systemにもSecondaryの役割と用途別見本を表示します。320pxでは長い役割名が途中で折り返すため、360px以下のパレットを2列にしました。

useGalleryDemo.tsは保存開始・待機・完了・結果ID・タイマー破棄を担当します。galleryContent.tsは初期値・配色・状態見本と、結果IDに対応する文言・toneを保持し、型で対応漏れを検査します。ComponentGallery.tsxは配置と入力を組み立て、成功判定のために日本語文言を比較しません。保存中の別のサンプル操作、テーマ変更時の入力保持、リセット時のタイマー破棄は従来の仕様を維持しています。

レビューのR1–R5に対応しました。App・Gallery・共通部品の詰まったJSXを整形し、未使用data-control、重複したmedia query内指定、base.cssの同じセレクターを整理。Fieldのasを除外してネイティブ属性を渡すため、ESLintのignoreRestSiblingsを有効にしました。通常の未使用変数のエラーは維持しています。色検査はSecondary専用トークンを参照し、レポート保存は明示した新規パスだけへ行います。履歴を上書きする固定パスは廃止しました。追加の依存や汎用フレームワークはありません。

## コマンド

| コマンド | 結果 / exit code | 補足 |
|---|---|---|
| npm ci | 未実施 | 依存変更なし。初版の再現検査は履歴を参照 |
| npm run typecheck | PASS / 0 | 最終ソースで実施 |
| npm run lint | PASS / 0 | 最終ソースで警告0。途中のas除外に関するエラーは解消済み |
| npm run build | PASS / 0 | typecheckを含む |
| npm run check:contrast | PASS / 0 | 188/188組 |
| npm run check:contrast -- --report handoff/contrast-secondary-cleanup-2026-09-17.md | PASS / 0 | 新規ファイルを生成 |
| 上記と同じ既存パスへの再出力 | 期待した失敗 / 1 | EEXIST。実行前後のSHA-256一致、内容保持 |
| npm run preview | 既存サーバーを利用 | http://127.0.0.1:4173/ の新しいdistを確認 |
| npm run dev | 今回未検査 | 開発サーバーの再起動・変更なし |
| git diff --check | PASS / 0 | 空白エラーなし |
| 資料のリンク・同梱一覧検査 | PASS / 0 | Markdown 35件のローカルリンク243件にリンク切れなし。94ファイルすべてをFILES.mdへ記載 |

色の詳細は [188組の検査結果](contrast-secondary-cleanup-2026-09-17.md)。実画面の確認とは区別します。

## 受入確認

基本URL: `http://127.0.0.1:4173/?theme=dark&scenario=default#components`。UIからlightへ切り替えて確認しました。

| 受入ID / 対象 | 操作・結果 | 判定 |
|---|---|---|
| B03 / B05 | typecheck・lint・build成功。依存追加なし | PASS |
| U01 / U02（役割） | 両テーマの配色見本とボタンを照合。副操作の文字・輪郭が上表と一致。DOM内のundefinedクラス0件 | PASS |
| U02（状態） | 通常の着色opacity 0.08とキーボードfocusの強調を確認。押下面の数値は色検査で確認 | 一部確認。押し続けた実画面は未確認 |
| U03 / U05 | 四隅カット、変更不可の面・実線・表示を再確認。Fieldからas / data-controlはDOMへ出ない。入力でエラー解消、textareaのEnter改行を確認 | 変更範囲PASS。リサイズは前回記録を参照 |
| U04 / X07 | Tabでテーマからリセットへ移動。副操作のSpace / Enter、青緑2pxの外側focus、長いラベルの折返しを確認 | PASS（P1の変更範囲） |
| U06 | 保存開始でaria-busy=true・disabled=true・待機文言。完了後は成功記号・文言。副操作・削除見本・長いラベル・パネル内操作は各結果に戻る | PASS |
| U07 | Secondaryの境界6組を追加。合成面・状態を含む188組が基準を満たす | PASS（列挙した組合せ） |
| X03（入力保持） | 表示名とプロジェクト名を入力し、テーマ切替後も保持 | PASS。保存失敗は未確認 |
| X04 | キーボードで保存→リセットを71ms以内に実行。保存中の文言を確認してリセットし、600ms経過後も初期結果を保持。入力も初期値へ戻りテーマは維持 | PASS |
| X05 | 両テーマ1440×900 / 768×1024 / 390×844 / 320×1000でDOM寸法を検査。横はみ出し0、上下のパネル間隔はすべて24px。実画面で配色・ボタン・フォームも確認 | PASS（幅・変更範囲） |
| コンソール | 検証中のwarn / errorログなし | PASS |
| X06 / X08 / X09 | 200%拡大、支援設定、補助ブラウザー等 | 未確認 |
| P2–P4 | 今回の依頼範囲外 | 対象外 |

## 実画面

| 画像 | テーマ・対象 | viewport / 環境 |
|---|---|---|
| [Dark desktop](../screenshots/secondary-dark-desktop.png) | 配色見本・ボタン・フォーム | 1440×1000 CSS px / 内蔵ブラウザー |
| [Light desktop](../screenshots/secondary-light-desktop.png) | 配色見本・ボタン・フォーム | 1440×1000 CSS px / 内蔵ブラウザー |
| [Dark 320](../screenshots/secondary-dark-320.png) | Secondary見本、狭幅の2列配置 | 320×1000 CSS px / 内蔵ブラウザー |
| [Light 320](../screenshots/secondary-light-320.png) | 副操作focus・長い名前・結果 | 320×1000 CSS px / 内蔵ブラウザー |

OSのsans-serif / monospace fallbackを使用。visualViewport.scaleは1でしたが、ブラウザーUIの倍率確認ではありません。1440×900等の寸法検査と上記の証拠画像の高さは別です。

## 判断・未確認・次の範囲

- D30にSecondaryの設計根拠・状態分離・重複除去・レポート保存方式を記録。旧原本に別のSecondary指定が見つかった場合は、現行の役割トークンを起点に照合します。
- 200%ブラウザー拡大は、利用できる操作から実際の設定を取得・確定できないため未確認です。ブラウザーの設定で200%にし、両テーマの部品一覧・ボタン・フォームの欠けと操作を確認してください。320px検査は代替合格にしていません。
- 押し続けた状態はマウス保持で、forced colors / reduced motionはOS設定を切り替えて確認が必要です。スクリーンリーダー、Firefox / Safari、OSテーマの動的変更、ストレージ保存失敗の検査も残ります。IME送信検査はP2実装後です。
- 次はP1の残りの実機確認と、別途依頼するP2チャット実装です。現在は共通UIとプレビューの範囲までです。
