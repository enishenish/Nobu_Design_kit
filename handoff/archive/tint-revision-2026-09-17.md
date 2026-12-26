# ボタンの半透明着色・Dark背景の調整

## 対象

- 日付: 2026-09-17 / アプリv0.1.0 / design v0.3の追加指定
- 範囲: ボタンの透ける着色とハイライト、Dark背景を少し暗く緑寄りに変更。フォームの形は意見提示のみ
- Git: 初版06aaec1以降の調整差分。今回はcommit / pushなし
- 環境: Windows 10.0.26200 x64、Node 24.21.0 / npm 12.0.2 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2
- ブラウザー: Codex内蔵ブラウザー。正確なエンジン版・ブラウザーUIの拡大率は未取得

## 変更

ボタンの枠内へ役割色を半透明で重ねます。主・副操作は通常8%、hover/キーボードfocus16%、押下22%。dangerは文字のコントラストを守るため4% / 8% / 12%、disabled/busyは中立色3%です。着色のみ120msで変化し、reduced motionでは遷移を止めます。文字・輪郭にはopacityを掛けません。

Darkの背景を#0C1518、パネルを#162226、上位面を#1E2C31へ変更。Lightの背景は維持しました。形状・操作・依存に変更はありません。フォームは左上・右下2〜3pxのカットを意見として提案し、今回の実装は長方形のままです。判断はD27に記録しました。

## コマンド・確認結果

| コマンド | 結果 |
|---|---|
| npm run typecheck（build内） | PASS / exit 0 |
| npm run lint | PASS / exit 0 |
| npm run build | PASS / exit 0 |
| npm run check:contrast -- --report | PASS / exit 0。合成色も含む176組。[全結果](contrast-tint-2026-09-17.md) |
| npm ci | 今回は再実行なし。依存・lockに変更なし |
| preview | 稼働中の127.0.0.1:4173で最終buildを再読み込み。console warn/errorなし |

合成は着色×opacity＋背景×(1−opacity)。比率は合成RGBを丸めずに計算します。結果表のHEXのみ表示用に丸めています。旧62組とは検査対象が異なります。

## 受入確認

URLは `http://127.0.0.1:4173/?theme=dark#components` とlight。標準シナリオで検査しました。

| ID | 操作・環境 | 結果 |
|---|---|---|
| B03/B04 | 最終build・lint・型、preview表示 | PASS |
| U01/U02/U08 | 両テーマの通常とhover、主・副・dangerの役割、Dark背景 | 通常とhoverはPASS。DOMでも通常primary 0.08、hover 0.16、danger hover 0.08を確認。押し続けた状態の実画面は未確認 |
| U03/U04 | 非対称カットとTabによる主操作focus | PASS。着色層は枠内に収まり、2px+offset 2pxの外側focusに欠けなし |
| U06/X07 | 保存クリック、disabled/busyの表示 | PASS。保存中→成功を確認。キーボードfocusでもopacity 0.16と3pxの枠を確認 |
| U07 | bg / surface / surface-raisedと各状態の合成色 | PASS、176組。文字4.5:1、必要な輪郭3:1。disabledの輪郭・装飾線は対象外 |
| X05 | 1440×900 / 320×844 CSS px、両テーマ | PASS。長いラベルの折返しと着色・focusを目視。320pxでscrollWidth305px、ページの横はみ出しなし |
| X06/X08/X09 | 200%拡大、支援設定、読み上げ | 未確認。前回からの実機検査残件を継承 |
| P2以降 | チャット・ログ・作品表示 | 対象外 |

形状・レイアウトは変えていないため、768/390pxは前回の検査記録を継承し、今回再実行していません。押下の合成色は数値検査済みですが、実画面で押し続けた状態の確認とは区別しています。

## 実画面

すべて内蔵ブラウザー / preview / 標準表示。書体は既存のOSフォールバック（Segoe UI / Yu Gothic UI等）のままです。

| 画像 | テーマ・状態 | viewport |
|---|---|---|
| [Dark通常](../screenshots/tint-dark-default.png) | Dark、通常の着色と背景 | 1440×900 CSS px |
| [Dark focus](../screenshots/tint-dark-focus.png) | Dark、主ボタンのfocus | 1440×900 CSS px |
| [Light focus](../screenshots/tint-light-focus.png) | Light、主ボタンのfocus | 1440×900 CSS px |
| [Dark 320](../screenshots/tint-dark-320.png) | Dark、長いラベルとfocus | 320×844 CSS px |

## 未確認・次の範囲

通常ブラウザーで各ボタンを押し続けた色を確認し、200%を明示設定してタイトル・入力・ボタンを操作する実機確認が残ります。forced colors / reduced motionを有効にした実画面とスクリーンリーダーも未確認です。詳しい手順は [前回記録](outline-revision-2026-09-17.md) を参照してください。

フォームのカットは形状案の判断待ちです。採用する場合は装飾だけを切り、入力テキスト・focus・textareaのリサイズつまみを欠けさせない構造で試作します。その後の機能実装範囲はP2のチャットです。
