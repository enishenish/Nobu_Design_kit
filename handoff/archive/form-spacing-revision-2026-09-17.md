# フォーム形状・変更不可表示・パネル間隔の調整

## 対象

- 日付: 2026-09-17 / アプリv0.1.0 / design v0.3への追加指定
- 範囲: 破線を廃止して色で変更不可を表現、フォーム四隅4px、既存の4 / 6 / 12pxを維持、狭幅でのパネル間隔を統一
- Git: 初版06aaec1以降の調整差分。今回commit / pushなし
- 環境: Windows 10.0.26200 x64、Node 24.21.0 / npm 12.0.2 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2
- ブラウザー: Codex内蔵ブラウザー。正確なエンジン版・ブラウザーUIの倍率は未取得

## 変更

Fieldの破線を廃止し、通常と同じ実線に戻しました。変更不可の面色をDark #283A40 / Light #D5DEE5へ調整して通常入力との明暗差を広げ、補助本文色・鍵付き「変更不可」・理由の説明を維持しています。コントロール全体のopacityを下げて文字まで読みにくくする方法は使っていません。

ControlFrameを追加し、input / textarea / ネイティブselectの背景と輪郭を四隅4pxでカットしました。入力本体はclip-pathなしで、外側focusとtextareaのリサイズ操作を保ちます。--cut-fieldは既存4pxトークンを参照し、6pxのPanel、左上4px・右下12pxのButtonも維持します。テーマ選択はlabelとselectをhtmlFor / idで明示的に接続しました。

パネル見本を並べるpanelSamplesだけ16pxだった間隔を、他のパネルと同じ24pxに変更しました。panelSectionはgridにして内部のパネルへ行の高さを引き継ぎます。パネル内部の16px / 24pxの余白は密度の比較として維持します。

変更先: tokens.css、ControlFrame、Field、App、ComponentGallery.module.css、check-contrast.mjs、関連文書。実行時・開発依存の追加なし。判断はD29に記録しました。

## コマンド

| コマンド | 結果 / exit code |
|---|---|
| npm run typecheck（build内） | PASS / 0 |
| npm run lint | PASS / 0 |
| npm run build | PASS / 0 |
| npm run check:contrast -- --report | PASS / 0。182組。[全結果](contrast-form-spacing-2026-09-17.md) |
| npm ci | 今回再実行なし。依存・lockの変更なし |
| npm run preview | 既存の配信を使用。http://127.0.0.1:4173/ |

## 受入確認

| 受入ID | URL・操作・環境 | 結果 | 証拠・限界 |
|---|---|---|---|
| B03 | 最終コードで型・lint・build | PASS | すべてexit 0 |
| U01 / U03 | ?theme=dark#components / ?theme=light#components | PASS | フォーム四隅4px、通常・エラー・変更不可、selectを確認。Button / Panelのカットは維持 |
| U03 | Light390pxでtextarea右下を下方向へドラッグ | PASS | 高さ96pxから176pxへ変更し、装飾枠も176pxへ追従。入力本体のclip-pathはnone |
| U04 / X07 | input / textarea / selectへキーボード移動、テーマ選択の矢印操作 | PASS | 外側の青緑focusが欠けない。selectのDark / Light切替を実画面で確認 |
| U05 | プロジェクト名へ入力、変更不可入力の表示 | PASS | 入力でエラーが解除される。変更不可の実線・面色・表示と説明を確認 |
| U06 | メッセージからTab | PASS | disabledのIDを飛ばし、パネル内の操作へ移動 |
| U07 | 両テーマ・着色合成色・変更不可面 | PASS | 182組合格。無効フィールドの閾値はプロジェクトの可読性目標 |
| X05 | 両テーマ1440×900 / 768×1024 / 390×844 / 320×900 | PASS | 入力・説明・カット・パネル配置の実画面を確認。狭幅で横あふれなし |
| X05 | 各幅のパネル矩形を取得 | PASS | 次に続くパネルとの縦間隔はすべて24px。測定の小数誤差は0.001px未満 |
| X06 / X08 / X09 | 200%拡大・支援設定・スクリーンリーダー | 未確認 | 下記参照 |

パネル間隔はDOMの実際の矩形から測定しました。1440 / 768 / 390 / 320pxの各幅で両テーマとも24px、ページの横あふれは0pxでした。スクロールバーを除いた表示幅はそれぞれ1425 / 753 / 375 / 305pxです。ブラウザーのwarn / errorログは0件でした。

## 実画面

| 画像 | テーマ・状態 | viewport | ブラウザー・書体 |
|---|---|---|---|
| [フォームLight](../screenshots/form-light-390.png) | Light、textareaのfocus・変更不可・四隅4px | 390×844 CSS px | Codex内蔵、OS標準sans-serif |
| [フォームDark](../screenshots/form-dark-desktop.png) | Dark、inputのfocus・変更不可 | 1440×900 CSS px | 同上 |
| [パネル間隔](../screenshots/form-gaps-320.png) | Dark、Panel見本とStatusの縦並び | 320×900 CSS px | 同上 |

## 未確認・次の範囲

- 200%ブラウザー拡大: 利用可能なUIで倍率を確認できていません。実機ブラウザーで200%に設定し、四隅・focus・変更不可表示・説明・パネル間隔の欠けや重なりがないことを確認します。狭幅検査で代替しません。
- forced colors / reduced motion: 実機設定で切り替え、標準の実線枠とfocusが残り、不要な色遷移が止まることを確認します。装飾を外すfallbackは実装済みですが実環境未確認です。
- スクリーンリーダー: 入力名、エラー、変更不可の説明、selectの名前と選択値を実機で確認します。
- 押し続けたボタンの視覚検査、補助ブラウザー、保存失敗、OSテーマ追従、P2の実機IME等は従来の残件です。[初版の実施記録](implementation-report-2026-09-17.md)
- 次の範囲: P1の残りの実機確認。カットの3種類維持は今回確定し、2段階への整理案は保留事項から外しました。P2以降は別の依頼範囲です。
