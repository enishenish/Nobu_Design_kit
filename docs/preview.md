# 確認用画面・URL・再現性

## 画面

限定的なハッシュ方式を使います。#components・#chat（P2）・#logs（P3）・#portfolio（P4）をすべて実装済みです。外部ルーターや汎用ルーティング機構は追加していません。

不明なハッシュが直開きされた場合は説明付きでcomponentsを既定とします。URL履歴・不正URL回復・フォーカス回復・各画面の実画面操作は [P2第2回の確認結果](../handoff/p2-round2-2026-12-24.md)・[P3の確認結果](../handoff/p3-logs-2026-12-25.md)・[P4の確認結果](../handoff/p4-portfolio-2026-12-25.md)を参照してください。

## URLの書式と実装範囲

クエリーはハッシュより前に置きます。components / chat / logs / portfolioの4画面すべてを実装済みです。

| 再現する状態 | URL例 |
|---|---|
| 部品一覧・ダーク | /?theme=dark#components |
| チャット・ライト・通常 | /?theme=light&scenario=default&channel=design#chat |
| チャット・ダーク・初期失敗 | /?theme=dark&scenario=send-error&channel=design#chat |
| チャット・空 | /?theme=light&scenario=empty#chat |
| 長文 | /?theme=dark&scenario=long-content#chat |
| ログ・通常 | /?theme=light&scenario=default#logs |
| プロフィール・作品・通常 | /?theme=dark&scenario=default#portfolio |

screenはハッシュ、theme / scenario / channelはURLSearchParamsで読み取ります。componentsはdefaultだけを表示し、channelを適用しません。chatは4シナリオとgeneral / design / releaseを受け付けます。logs / portfolioはdefault / empty / long-contentを受け付け、channelを適用しません。themeはdark / light / systemです。URLを開いただけでは書き換えず、不正値の説明を表示します。

| 画面 | シナリオ | 実装状況 |
|---|---|---|
| components | default（各状態を一覧で表示） | P1実装済み |
| chat | default / empty / send-error / long-content | P2実装・統合検証済み（実機受入残あり） |
| logs | default / empty / long-content | P3実装・検証済み（実機受入残あり） |
| portfolio | default / empty / long-content | P4実装・検証済み（実機受入残あり） |

対象画面の未対応シナリオはdefault、chatの不明なchannelはdesignとして表示します。theme操作はthemeだけを変更し、その他の元指定を保持します。画面・シナリオ・チャンネルの明示変更では実効値からURLを組み立て、resetではreplaceStateで正規化します。同じ実効選択を選び直した場合は履歴を増やさず、URLも変更しません。不正値・履歴の全経路はP2第2回で統合確認済みです。

## テーマの優先順位

1. 有効なURLのtheme。
2. URLに指定がなければ保存済みのテーマ設定。
3. どちらもなければOS設定。取得できなければdark。

systemはOS設定へ追従します。明示的なdark/lightはOS変化で上書きしません。URLを開いただけで保存済み設定を書き換えないようにします。テーマ選択UIの操作ではURLと保存設定を同時に更新し、URL指定があるため変更できない状態を作りません。localStorageが使えなくても現在の画面では反映します。

スクリーンショット検査ではsystemを使わず、lightかdarkをURLで指定します。テーマを変えても同一画面の入力やモックデータは維持します。

## 実装済みの履歴・リセット境界

hashchange / popstateと、アプリ内の履歴更新通知を購読しています。純粋なURL解釈・生成（要求画面 `requestedScreen` と解決済み描画画面 `activeScreen` の分離を含む）は[previewLocation.ts](../src/app/previewLocation.ts)、ブラウザーとの接続は[previewState.ts](../src/app/previewState.ts)、featureの再作成（`activeScreen` 基準）は[App.tsx](../src/app/App.tsx)が担当します。

画面・シナリオ・チャンネルの変更はpushState、themeとresetはreplaceStateです。同じ実効画面・シナリオ・チャンネルの選び直しでは何もしません。Appのreset keyはURLと独立して増えるため、同じURLでもリセットできます。

- 画面・シナリオ・チャンネル選択は履歴に残し、戻る/進むで対応する選択を表示する。
- テーマ変更はP1と同じreplaceStateを使い、テーマ操作だけで履歴を埋めない。
- hashchangeとpopstateを適切に処理し、同じ変化で二重にリセットしない。pushState/replaceState後の表示も更新する。
- 画面またはシナリオが変わると、対象の固定初期状態から開始する。
- シナリオ選択はdesignへ戻す。URL直開きで有効なchannelを指定した場合はその指定を優先する。
- 同じ画面・シナリオ内のチャンネル移動は会話・下書きを保つ。新しいURL直開きや再読み込みでは固定データから始める。
- ブラウザー履歴は送信履歴のUndoにはしない。戻る操作で過去の入力内容まで復元する保証はしない。
- 「データをリセット」は現在の画面・シナリオの全データ、下書き、未読、送信状態、カウンター、スクロールを初期化する。chatは初期チャンネルdesignへ戻し、URLも合わせる。テーマと有効なシナリオは維持する。
- リセットで送信待機中の処理をキャンセル/無効化し、後から古い結果が戻らないようにする。

スキップリンクは既定のハッシュ遷移を止め、現在のmain-contentへfocusとスクロールだけを移します。元のURLやfeatureの世代を変えないため、[構造点検S1](../handoff/archive/structure-review-2026-09-17.md) の入力初期化を解消しています。実効画面がcomponentsのままの不正ハッシュ変更でも、不正な元指定を再マウントkeyへ含めません。

上記は現行実装の契約であり、履歴連続操作・重複通知・不正URL回復・履歴で消えた要素からのフォーカス回復（`#main-content` への回復）まで [P2第2回](../handoff/p2-round2-2026-12-24.md) で統合確認済みです。実機IME・200%拡大・支援環境は実機残件として保持します。

## プレビュー操作の置き場所

「確認用設定」に画面・テーマ・リセットを置き、chat / logs / portfolioではシナリオselectも表示します。チャンネル選択はチャット内に置きます。すべて名称付きの標準selectやbuttonを使い、メッセージ操作や検索操作と確認設定を分けます。

確認用設定自体も幅320pxで操作できるように折り返します。初期のスクリーンショットには設定が写っていてかまいません。設定を隠す機能は必要になってから追加します。

部品一覧のパネル間隔は24px（--space-6）で統一し、狭幅の縦並びやPanel見本の間でも変えません。同じ行のパネルは行の高さに揃え、見本をまとめる容器も内側へ高さを引き継ぎます。パネル内部の16px / 24pxの余白は密度の比較として維持します。

## 部品一覧・テーマの継続する境界

- 不正themeは未指定と同じく、保存済み設定、systemの順へフォールバックし、説明を表示します。不正・未実装URLを開いただけではURLを書き換えず、元の指定を確認できるようにします。
- テーマ操作はthemeだけをreplaceStateで更新して保存します。URL直開きだけでは保存値を変更しません。
- 部品一覧のリセット対象は表示名、プロジェクト名、メッセージ、デモの処理中・結果、および `07 Controls`（`ControlLab`）の各コントロール状態・書き出し進捗デモです。固定のdisabled IDと部品見本はそのままです。処理中のタイマーおよび `requestAnimationFrame` は `resetKey` による再マウントで破棄します。
- リセット時は#components / scenario=defaultへreplaceStateで正規化し、channelを除き、現在のテーマを維持します。
- 部品一覧の保存は600msの操作見本です。チャット送信ではなく、Enterはtextarea内の改行として動きます。
- 保存の状態・操作結果IDとタイマーはuseGalleryDemoが管理し、文言・表示色はgalleryContentで対応させます。保存待機中も他のサンプル操作は試せますが、同じ保存の重複開始は抑止します。完了時には保存結果を表示し、リセット時は待機タイマーを破棄します。
- componentsは引き続きdefaultだけを表示し、シナリオselectを置きません。画面selectはP2第1回で追加しました。

P0/P1当時はcomponentsのみを実装し、resetもその画面だけを対象としていました。当時のURL、画面画像、検査結果は[初版](../handoff/archive/implementation-report-2026-09-17.md)と[文書更新](../handoff/archive/document-update-2026-09-17.md)の記録です。現在のchatの動作や再検査結果へ読み替えません。

## 再現条件として記録するもの

URL、シナリオ、操作順、viewport幅/高さ、倍率、テーマ、OS、ブラウザー版、フォント、必要ならモック待機時間。画像だけで動作が合格したとは扱いません。
