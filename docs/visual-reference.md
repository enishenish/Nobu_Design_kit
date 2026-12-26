# 参考画像の扱い

## 優先順位と採用範囲

2026-09-17にユーザーが「goal image の配色・ボタンのハイライトに近づけ、過剰な縦線・多重枠・都市背景は省く」と確認しました。全体の色調と主操作の表現はgoal imageを目標とし、以下の採用範囲をdesign.md / tokens.mdへ反映します。

寸法・文字の可読性・状態色の意味・操作・アクセシビリティは文書で具体化します。画像にある機能や装飾をすべて実装するという意味ではありません。文書と画像の差は一律に文書優先で片付けず、採用する特徴をこの文書で明示します。

## goal image：見た目の目標

[goal-concept.png](../references/images/goal-concept.png)

チャット、ログ、自己紹介への展開を含む最終像です。1448×1086px。作成元・作成日は未確認で、旧v0.3画像との同一性は主張しません。

| 画像で見える特徴 | 採用する内容・差分 |
|---|---|
| 青みを帯びた暗い背景と明るい背景 | 両テーマの色調を目指す。P1でDarkの背景・面を調整し、実画面を記録 |
| 鮮やかなオレンジの輪郭とボタン内の面 | 現在は半透明の着色と太いオレンジ輪郭。Lightは輪郭を明るくし、文字は読みやすい本文色に分離 |
| ボタンや選択箇所から周囲へ広がる光 | 発光・ぼかしは採用しない。ハイライトは面と輪郭で表現 |
| 凹凸のある縦線、オレンジの縦レール、多重の外枠 | 省く。中立色の単線と必要な区切りに整理 |
| 複数の角を大きくカットしたボタン・入力欄 | 追加指定でbutton左上4px・右下12px、panel/card四隅6pxを維持。フォームは四隅4px |
| オレンジの入力フォーカス | 採用しない。フォーカスは独立した青緑の外枠で位置を示す |
| NEXUS、都市背景、顔写真、Inter/Noto Sans JP表記 | 正式な名称・素材・配布書体とは扱わない。初期はOS標準書体と架空データ |
| チャット添付、Agents、検索、スライダー、バーグラフ等 | 画像は用途のイメージ。P0–P4の機能を増やす根拠にはしない |
| チャット・ログと同じサイドバーを持つ作品画面 | 用途間で配色・部品規則を共有。作品画面はP4で独自構成（広い余白・作品カード）として実装済み |

## チャット比較：本文と配置の補助資料

[chat-themes-v0.3-concept.png](../references/images/chat-themes-v0.3-concept.png)

同じ内容をライト/ダークで並べた、今回新規生成したチャットの参考画像です。会話中の規則を入力し、組み込みImageGenで生成しました。生成プロンプト全文は [プロンプト](../references/image-generation-prompt.txt) に保存しています。

この比較画像は以前の画像の復元・再添付ではありません。正式名称、ロゴ、書体、実装レイアウトを確定するものでもありません。生成当時のプロンプトは履歴として保持し、現在のgoal image優先方針とは区別します。

## 画像を入れる理由

本文を囲みすぎない見た目、余白の取り方、両テーマで同じ内容を確認する方法を共有します。一方、主操作のハイライトはgoal imageを優先します。生成画像は正確な寸法・HEX・状態を保証しません。

## チャット比較から採用する観点

- オレンジを主要操作と短い選択表示へ絞る。
- 本文は枠なしで読みやすく配置する。
- 長い区切りは直線で中立色にする。
- ライト/ダークで内容と基本の配置を揃える。
- 小さなカット角で特徴を出し、多重フレームや都市背景を使わない。

## チャット比較で確認できた差・実装での扱い

| 観察 | 実装時の扱い |
|---|---|
| ライト側の選択下線が明るいオレンジに見える | 用途ごとに色を分離。小さな文字は #96500B、主ボタン輪郭は #C76312、着色の元色は #FF9B4F。画像から採色しない |
| 送信ボタンは控えめな輪郭型だけになっている | 最新の指定では半透明で着色し、2pxの太い輪郭と非対称カットで強調する |
| 面にわずかな明暗のむらがある | フラットな不透明面を起点にする。背景のテクスチャやグラデーションを追加しない |
| カットの大きさや画面全体の枠が数値仕様と一致するとは限らない | 現在のbutton左上4px・右下12px、panel四隅6pxをCSS値で実装する。画面全体をカット必須にしない |
| 入力はplaceholder中心で、表示ラベルがない | 実装ではラベルと説明を関連付ける。入力名をplaceholderだけへ依存させない |
| 時刻のtimezoneや未読が省略されている | 仕様に従いUTCと未読を示す。画像を理由に情報を削らない |
| フォーカス・hover・失敗・無効・狭幅が描かれていない | 部品一覧とシナリオ、実操作で確認する |
| ショートカット説明やボタン比率が視覚的に調整されている | 折返しと操作領域を含め、実画面で寸法を決める |

画像全体のピクセル一致は受入条件にしません。goal imageから採用した色調に加え、最新のユーザー指定の半透明ボタン・太枠・カットを両テーマで比較します。同時にdesign.md / tokens.md / interactions.md / acceptance.mdの具体的な条件を満たします。

## 実装結果の画像

現行P1の配色・Secondary見本・半透明ボタン・フォームは、[Dark](../handoff/screenshots/refactor-dark-desktop.png) / [Light](../handoff/screenshots/refactor-light-desktop.png) / [Dark focus](../handoff/screenshots/refactor-dark-focus.png) / [Dark 320](../handoff/screenshots/refactor-dark-320.png)（[構造整理の記録](../handoff/refactoring-conventions-2026-12-24.md)）を、`07 Controls` および `SeriesChart` 統合は [Dark](../handoff/screenshots/controls-dark-2026-12-26.png) / [Light](../handoff/screenshots/controls-light-2026-12-26.png) / [Dark 320](../handoff/screenshots/controls-dark-320-2026-12-26.png) / [Logs Checkbox](../handoff/screenshots/controls-logs-checkbox-2026-12-26.png)（[括弧UIの記録](../handoff/controls-bracket-2026-12-26.md)）を参照してください。P2・P3・P4の実画面は [P2第2回の記録](../handoff/p2-round2-2026-12-24.md)・[P3の記録](../handoff/p3-logs-2026-12-25.md)・[P4の記録](../handoff/p4-portfolio-2026-12-25.md) にあります。

以下は変更時点ごとの履歴です。古いボタン面・フォーム形状・パレット表記を現在の仕様として採用しません。

| 変更時点 | 画像・記録 |
|---|---|
| Secondary設計・コード整理 | [Dark](../handoff/screenshots/secondary-dark-desktop.png) / [Light](../handoff/screenshots/secondary-light-desktop.png) / [Dark 320](../handoff/screenshots/secondary-dark-320.png) / [Light 320](../handoff/screenshots/secondary-light-320.png)、[記録](../handoff/archive/secondary-cleanup-2026-09-17.md) |
| フォーム四隅4px・変更不可の実線化・24px間隔 | [Light 390](../handoff/screenshots/form-light-390.png) / [Dark](../handoff/screenshots/form-dark-desktop.png) / [320](../handoff/screenshots/form-gaps-320.png)、[記録](../handoff/archive/form-spacing-revision-2026-09-17.md) |
| Lightの主操作色・変更不可識別 | [Light](../handoff/screenshots/light-clarity-desktop.png) / [Dark](../handoff/screenshots/light-clarity-dark.png) / [Light 320](../handoff/screenshots/light-clarity-320.png)、[記録](../handoff/archive/light-clarity-review-2026-09-17.md) |
| 半透明着色・Dark背景 | [Dark通常](../handoff/screenshots/tint-dark-default.png) / [Dark focus](../handoff/screenshots/tint-dark-focus.png) / [Light focus](../handoff/screenshots/tint-light-focus.png)、[記録](../handoff/archive/tint-revision-2026-09-17.md) |
| 透明な太枠・非対称カット | [Dark](../handoff/screenshots/outline-dark-desktop.png) / [Light](../handoff/screenshots/outline-light-desktop.png)、[記録](../handoff/archive/outline-revision-2026-09-17.md) |
| P0/P1初版 | [Dark](../handoff/screenshots/p1-dark-desktop.png) / [Light](../handoff/screenshots/p1-light-desktop.png)、[記録](../handoff/archive/implementation-report-2026-09-17.md) |

生成画像や過去の検査画像は上書きしていません。

見た目に関する判断は実装結果から更新し、生成画像だけを見てコントラストやキーボード操作を検証済みにしません。
