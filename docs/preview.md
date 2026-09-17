# 確認用画面・URL・再現性

## 画面

限定的なハッシュ方式を使います。画面は #components / #chat / #logs / #portfolio。外部ルーターや汎用ルーティング機構は追加しません。

P0/P1ではcomponentsだけが実装対象です。未実装の画面を完成したようにリンク表示せず、未実装ハッシュで開かれた場合は部品一覧と「この画面は未実装です」の説明へ戻します。すべて実装後の不明なハッシュもcomponentsを既定とします。

## URLの書式（handoff-01の初期提案）

クエリーはハッシュより前に置きます。次の例は実装後にViteのルート配下で使う相対URLです。

| 再現する状態 | URL例 |
|---|---|
| 部品一覧・ダーク | /?theme=dark#components |
| チャット・ライト・通常 | /?theme=light&scenario=default&channel=design#chat |
| チャット・ダーク・初期失敗 | /?theme=dark&scenario=send-error&channel=design#chat |
| チャット・空 | /?theme=light&scenario=empty#chat |
| 長文 | /?theme=dark&scenario=long-content#chat |
| ログ・通常 | /?theme=light&scenario=default#logs |

screenはハッシュ、theme / scenario / channelはURLSearchParamsで扱います。channelはchatだけで有効。themeはdark / light / system、scenarioは対象画面の一覧だけを受け付けます。不正値は既定へ戻して説明し、画面を壊しません。

| 画面 | 対応シナリオ |
|---|---|
| components | default（各状態を一覧で表示） |
| chat | default / empty / send-error / long-content |
| logs | default / empty / long-content |
| portfolio | default / empty / long-content |

未対応シナリオはdefaultへ、存在しないchannelはdesignへ戻します。正規化する場合はreplaceStateを使い、履歴を無限に増やしません。

## テーマの優先順位

1. 有効なURLのtheme。
2. URLに指定がなければ保存済みのテーマ設定。
3. どちらもなければOS設定。取得できなければdark。

systemはOS設定へ追従します。明示的なdark/lightはOS変化で上書きしません。URLを開いただけで保存済み設定を書き換えないようにします。テーマ選択UIの操作ではURLと保存設定を同時に更新し、URL指定があるため変更できない状態を作りません。localStorageが使えなくても現在の画面では反映します。

スクリーンショット検査ではsystemを使わず、lightかdarkをURLで指定します。テーマを変えても同一画面の入力やモックデータは維持します。

## 戻る・進むとリセット

- 画面・シナリオ・チャンネル選択は履歴に残し、戻る/進むで対応する選択を表示する。
- テーマ変更はreplaceStateを初期案とし、テーマ操作だけで履歴を埋めない。
- hashchangeとpopstateを適切に処理し、同じ変化で二重にリセットしない。pushState/replaceState後の表示も更新する。
- 画面またはシナリオが変わると、対象の固定初期状態から開始する。
- 同じ画面・シナリオ内のチャンネル移動は会話・下書きを保つ。新しいURL直開きや再読み込みでは固定データから始める。
- ブラウザー履歴は送信履歴のUndoにはしない。戻る操作で過去の入力内容まで復元する保証はしない。
- 「データをリセット」は現在の画面・シナリオの全データ、下書き、未読、フィルター、カウンターを初期化する。chatは初期チャンネルdesignへ戻し、URLも合わせる。テーマは維持する。
- リセットで送信待機中の処理をキャンセル/無効化し、後から古い結果が戻らないようにする。

## プレビュー操作の置き場所

画面選択、テーマ、シナリオ、リセットは「確認用設定」と表示した別領域へ置きます。チャットのメッセージ操作とは分けます。名称付きselectやbuttonを使い、キーボードで操作できるようにします。

確認用設定自体も幅320pxで操作できるように折り返します。初期のスクリーンショットには設定が写っていてかまいません。設定を隠す機能は必要になってから追加します。

## P0/P1で確定した境界

- 不正themeは未指定と同じく、保存済み設定、systemの順へフォールバックし、説明を表示します。不正・未実装URLを開いただけではURLを書き換えず、元の指定を確認できるようにします。
- テーマ操作はthemeだけをreplaceStateで更新して保存します。URL直開きだけでは保存値を変更しません。
- 部品一覧のリセット対象は表示名、プロジェクト名、メッセージ、デモの処理中・結果です。固定のdisabled IDと部品見本はそのままです。処理中のタイマーは破棄します。
- リセット時は#components / scenario=defaultへreplaceStateで正規化し、channelを除き、現在のテーマを維持します。
- 部品一覧の保存は600msの操作見本です。チャット送信ではなく、Enterはtextarea内の改行として動きます。
- P1は画面・シナリオがそれぞれ1種類のため選択UIを置かず、「部品一覧 / 標準」と表示します。P2以降で選択肢を増やします。

## 再現条件として記録するもの

URL、シナリオ、操作順、viewport幅/高さ、倍率、テーマ、OS、ブラウザー版、フォント、必要ならモック待機時間。画像だけで動作が合格したとは扱いません。
