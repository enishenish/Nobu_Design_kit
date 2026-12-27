# トークン仕様と管理方法

## 管理元

共有する値の管理元は [src/styles/tokens.css](../src/styles/tokens.css) です。テーマは同じ変数名へ別の値を割り当てます。部品のCSS Moduleは役割名を参照します。JSONが必要になったときだけCSSから一方向で生成し、手動で二重管理しません。

このファイルは意味と初期値の仕様です。実装後にCSSを変更したら、この表と判断記録の対応も確認してください。既存CSS原本は未入手であり、下記をその復元とは呼びません。

## 会話から継承したアクセント初期値

次の10値は主に文字と必要な輪郭の初期値です。各役割の面・hover・押下の組み合わせ全体が検証済みという意味ではありません。

| 変数名案 | 意味 | Dark | Light |
|---|---|---|---|
| --color-primary | 小さなアクセント文字 | #FFAA66 | #96500B |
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
| --color-bg | ページ背景 | #0C1518 | #F4F6F8 |
| --color-surface | 基本パネル | #162226 | #FFFFFF |
| --color-surface-raised | 独立した上位面 | #1E2C31 | #EDF1F5 |
| --color-text | 本文 | #EDF2F7 | #202A35 |
| --color-text-muted | 時刻・補助本文 | #B4C0CE | #526171 |
| --color-divider | 装飾的な区切り | #3B4B5B | #CBD4DE |
| --color-neutral-accent | 中立色の輪郭・着色の基調 | #8394A6 | #667788 |
| --color-control-border | 識別に必要な通常枠 | var(--color-neutral-accent) | var(--color-neutral-accent) |
| --color-field-disabled-surface | 変更不可フィールドと表示バッジ | #283A40 | #D5DEE5 |

Darkは追加指定で一段暗く、わずかに緑寄りへ調整しました。ボタンは半透明の着色です。初版の不透明な状態面は削除済みで、下記の色とopacityを使います。変更不可フィールドはネイティブのdisabledに加え、通常入力との差が分かる専用面・補助本文色・鍵付きバッジと説明で表現します。輪郭は--color-control-borderの実線とし、破線は使いません。

## 半透明ボタンとアクセント面（2026-09-17の追加指定）

主・副ボタンは面・輪郭・文字を分離します。Lightで従来の--color-primaryを輪郭にも使うと茶色に見えるため、輪郭を明るいオレンジ、文字を本文色に変更しました。面は--color-primary-surfaceを半透明で重ねます。副操作は--color-secondary-surface、dangerは--color-dangerで着色します。hover・キーボードfocus・押下ではopacityを上げ、輪郭も太くします。Color systemにはPrimaryとSecondaryの面・輪郭・文字を表示します。

| 変数名 | 役割 | Dark | Light |
|---|---|---|---|
| --color-primary-surface | 主ボタンの着色・配色見本・テキスト選択の面 | #FF9B4F | #FF9B4F（:root継承） |
| --color-primary-border | 主ボタンの輪郭 | var(--color-primary) = #FFAA66 | #C76312 |
| --color-button-primary-text | 主ボタンの文字 | var(--color-primary) = #FFAA66 | var(--color-text) = #202A35 |
| --color-secondary-surface | 副ボタンの着色・配色見本 | var(--color-neutral-accent) = #8394A6 | var(--color-neutral-accent) = #667788 |
| --color-secondary-border | 副ボタンの輪郭 | var(--color-neutral-accent) = #8394A6 | var(--color-neutral-accent) = #667788 |
| --color-button-secondary-text | 副ボタンの文字 | var(--color-text) = #EDF2F7 | var(--color-text) = #202A35 |
| --color-on-primary | 選択したテキスト | #301A0A | #301A0A（:root継承） |

Secondaryは操作の役割、Neutralは色の基調を表します。副操作を中立色とする初期資料の方針を継承し、成功のミント色とは分けます。副操作と通常の入力枠は同じ基調値を参照しますが、部品はそれぞれの役割トークンを使い、将来は独立して調整できます。値の由来はD30に記録しています。

未読バッジには--color-unread-surface / --color-unread-marker / --color-unread-textを追加しました。それぞれsecondary-surface / secondary-border / button-secondary-textを参照し、新しいHEXは追加しません。面は既存のbutton-tint-hover-opacity（16%）、記号は不透明、本文と数字は本文色です。通知の役割名を操作のSecondaryから分け、値だけを共有します。

| opacity / edgeトークン | 値・用途 |
|---|---|
| --button-tint-opacity / --button-tint-hover-opacity / --button-tint-pressed-opacity | 0.08 / 0.16 / 0.22（`check-contrast.mjs` の保守的合成境界および `ChannelList` 未読バッジの `--button-tint-hover-opacity` で使用） |
| --button-danger-tint-opacity / --button-danger-tint-hover-opacity / --button-danger-tint-pressed-opacity | 0.04 / 0.08 / 0.12（`check-contrast.mjs` の保守的合成境界で使用） |
| --button-tint-disabled-opacity | 0.03（中立色、`Button:disabled::after` の均一フォールバック面） |
| --button-edge-top / --button-edge-side / --button-edge-chamfer | 3px / 4px / 8px（`Button` 外縁リム仕上げの上端シマー帯・左右リム幅・右下315度斜辺ハイライト幅） |

着色だけを疑似要素（`.button::after`）で透過させ、文字・輪郭は不透明です。`Button.module.css` では `color-mix(in srgb, ...)` によるベース面と3層の外縁グラデーション（`--button-sheen` は primary=`--color-control-beam-core`、secondary=`--color-control-thumb-off`、danger=`--color-danger`）を組み合わせます。状態別のベース透過率は primary / secondary が `6% → 13% → 21%`、danger が `3.5% → 7.5% → 12%`、quiet が `0% → 10% → 18%` で、hover / focus 時はリム（`10% → 18%`）・斜辺（`11% → 19%`）・シマー（`15% → 25%`）を強調し、押下時はベースを深めてリム・シマーを抑えます（`--motion-short: 120ms`、reduced motion では遷移を停止）。コントラストは保守的境界として各色×opacity＋背景色×(1−opacity)でsRGB合成した色に対して計算します。bg / surface / surface-raisedと各状態を検査し、focusは独立した--color-focusを使います。

## 初期値の予備計算とP1検証（2026-09-17）

不透明なsRGBの候補90組を計算し、89組が用途別の基準を満たし、1組が未達でした。Darkのdanger文字 #FF7585 をpressed-neutral #354354へ載せると3.9069:1で、通常文字の4.5:1を満たしません。この組み合わせは採用せず、P1でdangerの押下面を調整しました。装飾区切りは今回の計算対象外です。

初期値の [予備計算](../handoff/archive/token-preflight-2026-09-17.md)、初版70組の [検証](../handoff/archive/contrast-p1-2026-09-17.md)、透明な輪郭ボタン62組の [検証](../handoff/archive/contrast-outline-2026-09-17.md)、半透明着色176組の [検証](../handoff/archive/contrast-tint-2026-09-17.md)、Light改善182組の [検証](../handoff/archive/contrast-light-clarity-2026-09-17.md) は履歴です。フォーム変更後の182組、Secondary整理後の188組、P2チャンネル調整時の200組も履歴として保持します。現在はP3のグラフ3系列（18組）とP4/共通制御部品の22組を加えた [240組の検証](../handoff/contrast-controls-2026-12-26.md) を参照してください。`npm run check:contrast` でCSSから再検査し、保存する場合は `-- --report handoff/contrast-new.md` で新しい出力先を指定します。既存ファイルは上書きしません。無効フィールドの基準はプロジェクトの読みやすさの目標です。装飾の記号・区切り、forced colors環境、WCAG全項目を合格とする結果ではありません。

## 色以外の初期値

| 分類 | 値・方針 | 出所 |
|---|---|---|
| space | 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px | 継承 |
| cut | control-start 4px（左上） / control-end 12px（右下） / panel 6px（四隅） / fieldはcontrol-startを参照（四隅4px） | 追加確認で3種類維持、フォーム4pxを採用 |
| border | 基本1px / control 2px / control-hover 3px / control-pressed 4px | 半透明ボタンの強調。太さは内側へ増やす |
| focus | 2pxの外枠、2pxのoffset | 今回の初期提案。隣接背景と欠けを検査 |
| body | 1rem、行高1.65、基準16px | 今回の初期提案。ユーザーの文字サイズ設定を尊重 |
| small | 0.875rem、行高1.5 | 今回の初期提案 |
| heading | 1.25 / 1.5 / 2 / 3remから用途で選択 | 今回の初期提案。狭幅で縮小・折返し |
| control | 最小の高さ2.75rem（基準44px） | P1採用。タッチ・キーボード操作と文字サイズを考慮 |
| motion | `--motion-short: 120ms`（通常操作）、`--motion-control: 145ms`（括弧UI小部品）。`prefers-reduced-motion: reduce` でいずれも `0ms` | 今回の初期提案＋D40 |

カット量と線幅はCSS px、文字と余白はremを採用しています。斜辺内側の補正比は--cut-inset-ratio: 0.5858で共通化しました。200%ブラウザー拡大の実機確認は残っています。境界用の0や1pxまで無理に余白系列へ合わせません。

現行の外形カットは4 / 6 / 12pxの3種類です。最初の具体値は定性的な指定を実装時に補ったもので、その後ユーザーが3種類の維持とフォーム四隅4pxを指定しました。--cut-fieldは--cut-control-startへの参照で、数値を増やしません。旧8px、フォーム2〜3px、2段階への整理案は不採用です。内側の線幅補正値は別の外形サイズではありません。パネル間隔は--space-6（1.5rem、基準24px）へ統一します。

## グラフ系列（P3採用値）

P3で `--chart-series-1` / `2` / `3` を他トークンへ参照させず独立して定義しました。3系列で線種とマーカーの組を固定し、系列IDに対応させています。絞り込みで色の対応はずれません。

| 変数名 | 意味 | Dark | Light | 線種・マーカー |
|---|---|---|---|---|
| --chart-series-1 | 系列A（series-a） | #5EC9D6 | #0E6B78 | 実線・丸 |
| --chart-series-2 | 系列B（series-b） | #E6B35C | #8F5314 | 破線（8 4）・四角 |
| --chart-series-3 | 系列C（series-c） | #B39DDB | #5A43A8 | 点線（2 4）・ひし形 |

両テーマの bg / surface / surface-raised の全18組について 5.42:1 以上を確認済みです（[240組の検証](../handoff/contrast-controls-2026-12-26.md) に統合。P3時点の記録は [contrast-p3-2026-12-25.md](../handoff/archive/contrast-p3-2026-12-25.md)）。

## 括弧と光のライン部品トークン（D40採用値）

D40で `src/styles/tokens.css` へ追加した `Bracket` / `Checkbox` / `Radio` / `Switch` / `Slider` / `Progress` 向けのトークンです。LightテーマはDarkの対比関係を保ちつつ可読性を満たすよう新規生成しました。

| 変数名 | 役割 | Dark | Light |
|---|---|---|---|
| --color-control-bracket-subtle | 括弧スイッチ等の有効縁 | #C28C62 | #B56522 |
| --color-control-mark | チェック印・選択マーク | #FFE2BB | #96500B |
| --color-control-thumb-off | スイッチOFF状態インジケーター | #D3E1EA | #4A5C6D |
| --color-control-rail | スライダー・進捗のレール | #4B6270 | #9FB0BE |
| --color-control-tick / --color-control-tick-major | 5%刻み目盛り / 25%主目盛り | #536E79 / #91A9B4 | #A8B7C4 / #5C6F80 |
| --color-control-beam-edge | 光ライン両端色 | var(--color-primary-border) | var(--color-primary-border) |
| --color-control-beam-core | 光ライン中心ハイライト | #FFE2BB | #FF9B4F |
| --color-control-progress-tip | 進捗バー先端ハイライト | #FFE2BB | #FFAA66 |
| --control-glow | 選択・現在値インジケーター光彩 | rgba(255, 148, 63, 0.42) | rgba(217, 108, 22, 0.36) |
| --control-complete-glow | 進捗完了時の成功光彩 | rgba(143, 223, 172, 0.33) | rgba(50, 102, 78, 0.28) |
| --control-wash | 選択行・チェック枠の内光グラデーション | rgba(255, 159, 79, 0.10) | rgba(217, 108, 22, 0.11) |
| --control-beam | 光ラインのグラデーション定義 | `linear-gradient(90deg, ...)` | `:root` 継承 |
| --motion-control | 括弧UI部品の遷移時間（`reduced-motion` 時 `0ms`） | 145ms | `:root` 継承 |

`scripts/check-contrast.mjs` では、上記のうち `--color-control-bracket-subtle`・`--color-control-thumb-off`（3:1）および `--color-control-mark`（4.5:1）と3背景の18組、さらに `--color-control-mark` を `surface` / `surface-raised`＋`--control-wash` 合成面へ載せた4組（計22組）を追加し、全240組の合格を確認しています（[240組の検証](../handoff/contrast-controls-2026-12-26.md)）。

## 検証と記録

実装時の通常文字は4.5:1以上を基本とし、必要な操作枠等は隣接色に対して3:1以上を確認します。単なる装飾区切りと機能上必要な輪郭は同じ扱いにしません。[文字のコントラスト](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)、[非テキストのコントラスト](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

検査記録には、変数名、テーマ、前景HEX、実際の背景HEX、用途、比率、基準、合否を残します。hover、押下、フォーカス、状態表示も対象。透過を使う場合は合成後の色を検査します。上記の予備計算を実装後の検証の代わりにはしません。
