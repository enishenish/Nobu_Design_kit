# 確認用画面・URL・再現性

## 画面

限定的なハッシュ方式を使います。現在の画面は#componentsのみです。#chat / #logs / #portfolioはP2以降の計画で、外部ルーターや汎用ルーティング機構は追加しません。

P0/P1ではcomponentsだけが実装対象です。未実装の画面を完成したようにリンク表示せず、未実装ハッシュで開かれた場合は部品一覧と「この画面は未実装です」の説明へ戻します。すべて実装後の不明なハッシュもcomponentsを既定とします。

## URLの書式と実装範囲

クエリーはハッシュより前に置きます。次の相対URLは、componentsが実装済み、chat / logsが実装後に使う計画です。現在chat / logsを開くと部品一覧と未実装の説明を表示します。

| 再現する状態 | URL例 |
|---|---|
| 部品一覧・ダーク | /?theme=dark#components |
| チャット・ライト・通常 | /?theme=light&scenario=default&channel=design#chat |
| チャット・ダーク・初期失敗 | /?theme=dark&scenario=send-error&channel=design#chat |
| チャット・空 | /?theme=light&scenario=empty#chat |
| 長文 | /?theme=dark&scenario=long-content#chat |
| ログ・通常 | /?theme=light&scenario=default#logs |

screenはハッシュ、theme / scenario / channelはURLSearchParamsで読み取ります。P1はcomponents / defaultのみを表示し、未対応の指定を説明します。channelは適用しません。themeはdark / light / systemを受け付けます。URLを開いただけでは正規化せず、リセット時にcomponents / defaultへ揃えます。

| 画面 | シナリオ | 実装状況 |
|---|---|---|
| components | default（各状態を一覧で表示） | P1実装済み |
| chat | default / empty / send-error / long-content | P2計画・未実装 |
| logs | default / empty / long-content | P3計画・未実装 |
| portfolio | default / empty / long-content | P4計画・未実装 |

P2以降は、対象画面の未対応シナリオをdefaultへ、chatの存在しないchannelをdesignへ戻す計画です。正規化する場合はreplaceStateを使い、履歴を無限に増やしません。

## テーマの優先順位

1. 有効なURLのtheme。
2. URLに指定がなければ保存済みのテーマ設定。
3. どちらもなければOS設定。取得できなければdark。

systemはOS設定へ追従します。明示的なdark/lightはOS変化で上書きしません。URLを開いただけで保存済み設定を書き換えないようにします。テーマ選択UIの操作ではURLと保存設定を同時に更新し、URL指定があるため変更できない状態を作りません。localStorageが使えなくても現在の画面では反映します。

スクリーンショット検査ではsystemを使わず、lightかdarkをURLで指定します。テーマを変えても同一画面の入力やモックデータは維持します。

## P1の戻る・進むとリセット

hashchange / popstateと、アプリ内でのreplaceStateを購読しています。URLのscreenまたはscenarioが変わると部品一覧の入力・デモを初期化し、themeだけの変更では保持します。スキップリンク「部品一覧へ移動」は既定のハッシュ遷移を止め（`preventDefault()`）、`#components` へのフォーカス移動とスクロールのみを行うため、未実装画面のフォールバック表示中も `ComponentGallery` が再マウントされず入力が保持されます（[構造点検S1・S2の修正記録](../handoff/structure-fixes-2026-12-24.md)）。

テーマ変更とリセットはreplaceStateを使い、履歴を増やしません。リセット対象とURLの正規化は下記「P0/P1で確定した境界」のとおりです。

## P2以降の履歴・リセット計画

- 画面・シナリオ・チャンネル選択は履歴に残し、戻る/進むで対応する選択を表示する。
- テーマ変更はP1と同じreplaceStateを使い、テーマ操作だけで履歴を埋めない。
- hashchangeとpopstateを適切に処理し、同じ変化で二重にリセットしない。pushState/replaceState後の表示も更新する。
- 画面またはシナリオが変わると、対象の固定初期状態から開始する。
- 同じ画面・シナリオ内のチャンネル移動は会話・下書きを保つ。新しいURL直開きや再読み込みでは固定データから始める。
- ブラウザー履歴は送信履歴のUndoにはしない。戻る操作で過去の入力内容まで復元する保証はしない。
- 「データをリセット」は現在の画面・シナリオの全データ、下書き、未読、フィルター、カウンターを初期化する。chatは初期チャンネルdesignへ戻し、URLも合わせる。テーマは維持する。
- リセットで送信待機中の処理をキャンセル/無効化し、後から古い結果が戻らないようにする。

## プレビュー操作の置き場所

P1はテーマとリセットを「確認用設定」の領域へ置いています。画面・シナリオの選択UIはP2以降に追加する計画です。チャットのメッセージ操作とは分け、名称付きselectやbuttonでキーボード操作に対応します。

確認用設定自体も幅320pxで操作できるように折り返します。初期のスクリーンショットには設定が写っていてかまいません。設定を隠す機能は必要になってから追加します。

部品一覧のパネル間隔は24px（--space-6）で統一し、狭幅の縦並びやPanel見本の間でも変えません。同じ行のパネルは行の高さに揃え、見本をまとめる容器も内側へ高さを引き継ぎます。パネル内部の16px / 24pxの余白は密度の比較として維持します。

## P0/P1で確定した境界

- 不正themeは未指定と同じく、保存済み設定、systemの順へフォールバックし、説明を表示します。不正・未実装URLを開いただけではURLを書き換えず、元の指定を確認できるようにします。
- テーマ操作はthemeだけをreplaceStateで更新して保存します。URL直開きだけでは保存値を変更しません。
- 部品一覧のリセット対象は表示名、プロジェクト名、メッセージ、デモの処理中・結果です。固定のdisabled IDと部品見本はそのままです。処理中のタイマーは破棄します。
- リセット時は#components / scenario=defaultへreplaceStateで正規化し、channelを除き、現在のテーマを維持します。
- 部品一覧の保存は600msの操作見本です。チャット送信ではなく、Enterはtextarea内の改行として動きます。
- 保存の状態・操作結果IDとタイマーはuseGalleryDemoが管理し、文言・表示色はgalleryContentで対応させます。保存待機中も他のサンプル操作は試せますが、同じ保存の重複開始は抑止します。完了時には保存結果を表示し、リセット時は待機タイマーを破棄します。
- P1は画面・シナリオがそれぞれ1種類のため選択UIを置かず、「部品一覧 / 標準」と表示します。P2以降で選択肢を増やします。

## 再現条件として記録するもの

URL、シナリオ、操作順、viewport幅/高さ、倍率、テーマ、OS、ブラウザー版、フォント、必要ならモック待機時間。画像だけで動作が合格したとは扱いません。
