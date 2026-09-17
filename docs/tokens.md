# トークン仕様と管理方法

## 管理元

共有する値の管理元は [src/styles/tokens.css](../src/styles/tokens.css) です。テーマは同じ変数名へ別の値を割り当てます。部品のCSS Moduleは役割名を参照します。JSONが必要になったときだけCSSから一方向で生成し、手動で二重管理しません。

このファイルは意味と初期値の仕様です。実装後にCSSを変更したら、この表と判断記録の対応も確認してください。既存CSS原本は未入手であり、下記をその復元とは呼びません。

## 会話から継承したアクセント初期値

次の10値は主に文字と必要な輪郭の初期値です。各役割の面・hover・押下の組み合わせ全体が検証済みという意味ではありません。

| 変数名案 | 意味 | Dark | Light |
|---|---|---|---|
| --color-primary | 主操作・選択 | #FFAA66 | #96500B |
| --color-success | 成功・正常接続 | #9EDBB5 | #32664E |
| --color-warning | 注意・要確認 | #F2CF60 | #775E00 |
| --color-danger | エラー・危険 | #FF7585 | #B52242 |
| --color-focus | キーボード位置 | #76CFDF | #116C7C |
| --color-info | 補助情報 | #76CFDF | #116C7C |

focusとinfoは初期の値が同じでも別の意味として保持します。

## 中立色のP1採用値

goal imageの色調に近づけるため、Darkの背景と面を初期提案から暗く調整しました。両テーマを実画面で確認しています。過去のコントラスト比はこの表へ流用しません。

| 変数名案 | 役割 | Dark | Light |
|---|---|---|---|
| --color-bg | ページ背景 | #101820 | #F4F6F8 |
| --color-surface | 基本パネル | #18232F | #FFFFFF |
| --color-surface-raised | 独立した上位面 | #202F3D | #EDF1F5 |
| --color-text | 本文 | #EDF2F7 | #202A35 |
| --color-text-muted | 時刻・補助本文 | #B4C0CE | #526171 |
| --color-divider | 装飾的な区切り | #3B4B5B | #CBD4DE |
| --color-control-border | 識別に必要な枠 | #8394A6 | #667788 |
| --color-hover-neutral | 中立のhover面 | #2A3644 | #E9EEF3 |
| --color-pressed-neutral | 中立の押下面 | #354354 | #DAE2EA |

中立のhover・押下面は副操作に使います。Primaryにはgoal imageに近いオレンジ系のハイライト面を別に定義しています。今後も状態面が必要なら role-surface / role-border などを追加し、不透明な実際の組み合わせで検査します。disabledは色を薄くするだけでなく、ネイティブのdisabledと文脈によって表現します。

## 主操作のハイライト（2026-09-17の方針更新）

--color-primaryは引き続き文字・必要な輪郭の値です。明るい面へそのまま流用せず、P1で次の役割を両テーマに定義しました。

| 変数名 | 役割 | Dark | Light |
|---|---|---|---|
| --color-primary-surface | 主ボタン内の通常ハイライト面 | #FF9B4F | #FF9B4F |
| --color-primary-surface-hover | 同系色のhover面 | #FFAC70 | #FFAC70 |
| --color-primary-surface-pressed | 同系色の押下面 | #EF8438 | #EF8438 |
| --color-on-primary | 上記の面に載る文字・アイコン | #301A0A | #301A0A |
| --color-danger-surface-hover | dangerのhover面 | #382632 | #FFF0F2 |
| --color-danger-surface-pressed | dangerの押下面 | #4A2B37 | #F8DDE3 |

明るいオレンジの面、文字、必要な輪郭、周囲の背景を組として検査します。面だけでボタンを識別できない場合は必要な輪郭を保ちます。focusは独立した--color-focusを使います。goal image内のHEXや生成画像の画素から正式値を採用したとは扱いません。

## 初期値の予備計算とP1検証（2026-09-17）

不透明なsRGBの候補90組を計算し、89組が用途別の基準を満たし、1組が未達でした。Darkのdanger文字 #FF7585 をpressed-neutral #354354へ載せると3.9069:1で、通常文字の4.5:1を満たしません。この組み合わせは採用せず、P1でdangerの押下面を調整しました。装飾区切りは今回の計算対象外です。

初期値の全組み合わせと計算方法は [予備計算](../handoff/token-preflight-2026-09-17.md) に履歴として残しています。P1は専用のdanger押下面を使い、実装で使用する70組が基準を満たしています。[P1検証](../handoff/contrast-p1-2026-09-17.md) はCSSから直接読み取る `npm run check:contrast -- --report` で再生成できます。装飾区切り、forced colors環境、WCAG全項目を合格とする結果ではありません。

## 色以外の初期値

| 分類 | 値・方針 | 出所 |
|---|---|---|
| space | 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px | 継承 |
| cut | control 4px / panel 8px / feature 12px | 継承した初期値 |
| border | 基本1px | 今回の初期提案 |
| focus | 2pxの外枠、2pxのoffset | 今回の初期提案。隣接背景と欠けを検査 |
| body | 1rem、行高1.65、基準16px | 今回の初期提案。ユーザーの文字サイズ設定を尊重 |
| small | 0.875rem、行高1.5 | 今回の初期提案 |
| heading | 1.25 / 1.5 / 2 / 3remから用途で選択 | 今回の初期提案。狭幅で縮小・折返し |
| control | 最小の高さ2.75rem（基準44px） | P1採用。タッチ・キーボード操作と文字サイズを考慮 |
| motion | 120ms程度の短い色変化、reduced motionで停止 | 今回の初期提案 |

カット量と線幅はCSS px、文字と余白はremを採用しています。斜辺内側の補正量はborder幅×0.5858で共通化しました。200%ブラウザー拡大の実機確認は残っています。境界用の0や1pxまで無理に余白系列へ合わせません。

## グラフ系列

P3で --chart-series-1 / 2 / 3 … を独立して定義します。操作・状態トークンへの参照を避け、色が偶然同じでも意味を共有しません。最初は最大3系列、線種とマーカーの組を固定し、系列IDに対応させます。絞り込みで色の対応がずれないようにします。

色は青緑・青紫も候補に含め、両テーマのグラフ背景上で検査して決定します。未検証の架空の「正式パレット」はここへ補いません。

## 検証と記録

実装時の通常文字は4.5:1以上を基本とし、必要な操作枠等は隣接色に対して3:1以上を確認します。単なる装飾区切りと機能上必要な輪郭は同じ扱いにしません。[文字のコントラスト](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)、[非テキストのコントラスト](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

検査記録には、変数名、テーマ、前景HEX、実際の背景HEX、用途、比率、基準、合否を残します。hover、押下、フォーカス、状態表示も対象。透過を使う場合は合成後の色を検査します。上記の予備計算を実装後の検証の代わりにはしません。
