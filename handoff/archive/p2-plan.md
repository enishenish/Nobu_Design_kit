# P2 チャット実装計画

作成日: 2026-09-17 / design v0.3 / 基点: `4f4d7de`（`feat: refine P1 components and align documentation`）

**計画1セッション＋実装・検証2セッションを推奨する。** 第1回で送信・失敗・再試行・編集・破棄までを一体として実装し、第2回でURL・確認用設定との統合、表示・操作検証を完了させる。この文書は実装前の提案であり、P2の実装・受入合格を示すものではない。

**実施状況（2026-09-17追記）:** ユーザーの第一弾実装依頼により、第1回を実施した。S1/S2修正、基本画面・4シナリオ・状態/モック/最小URL接続と20テストを追加し、両テーマ・主要操作・各幅を確認。第2回の統合と実機受入は残っている。[第1回の実施記録](p2-core-2026-09-17.md)と[現在の進捗](../../docs/plan.md)を正とし、以下の「現在」「今回」「未実装」は計画作成時点の記述として保持する。D31の推奨事項を採用した実装判断は[decisions.md](../../docs/decisions.md)のD32に記録した。

## 1. 出発点と対象

今回、HEADが指定の`4f4d7de`と一致し、このコミットが現在の履歴に含まれること、編集前の作業ツリーがクリーンであることを確認した。P0/P1の調整、Secondary設計、状態処理の分離、文書整合性T1–T3への対応を出発点にする。

| 根拠 | 現状と計画への影響 |
|---|---|
| [App.tsx](../../src/app/App.tsx) | 部品一覧だけを描画。スキップリンクの通常ハッシュ遷移と、未正規化のscreen/scenarioを含むkeyがS1の原因。P2では実効画面とfeatureの寿命を明示する |
| [previewState.ts](../../src/app/previewState.ts) | theme、URL購読、保存設定、OS設定、replaceStateが実装済み。chatの表示・channelの適用・pushStateは未実装 |
| [useGalleryDemo.ts](../../src/preview/ComponentGallery/useGalleryDemo.ts) | P1の600ms保存処理・重複開始抑止・タイマー破棄。チャットの複数チャンネルと再試行を扱う共通hookにはしない |
| [Field](../../src/ui/Field/Field.tsx) / [Button](../../src/ui/Button/Button.tsx) | textareaの標準イベント、disabled、busyを利用できる。Fieldは現在ネイティブ入力のrefを公開していないため、フォーカス制御に必要な最小拡張を検討する |
| [package.json](../../package.json) / [main.tsx](../../src/main.tsx) | 実行時依存はReact / React DOMのみ。自動テストのスクリプトは未整備。開発時のStrictModeを前提に副作用を確認する |
| [直近の文書更新記録](document-update-2026-09-17.md) | 当時のtypecheck / lint / build成功、色188組合格、文書とCSSの44件一致。今回の再検査結果と区別する |
| [構造点検](structure-review-2026-09-17.md) | S1はURL拡張前の修正必須、S2は併せて整理できる。ともに現時点では未修正 |

現在の値は[tokens.css](../../src/styles/tokens.css)を管理元とし、[design.md](../../docs/design.md)、[tokens.md](../../docs/tokens.md)、[visual-reference.md](../../docs/visual-reference.md)を参照する。過去の8pxカット、完全透明ボタン、変更不可の破線などへ戻さない。P1の未確認項目は第9節へ引き継ぐ。

**対象:** general / design / release、チャンネル別下書き・未読・送信状態、600msのモック送信、二重送信防止、失敗・再試行・失敗後編集、古い完了の排除、4シナリオ、テーマを変えたときの入力保持、URL直開き・戻る/進む。

**対象外:** 外部API、認証、会話の永続化、AI返信、Markdown解釈、添付、送信済み本文の編集・削除、独立した送信キャンセルボタン、P3/P4。既存のテーマ設定保存は維持する。「キャンセル」はリセット・画面離脱・シナリオ変更に伴う内部処理の破棄を意味する。

## 2. セッションとコミットの区切り

| 進め方 | 利点 | 注意点・推奨 |
|---|---|---|
| 計画1回＋実装・検証2回 | 状態の不変条件を先に固め、次の回を統合・実画面・実機検証へ使える。動く基本画面で中間確認できる | 推奨。第1回の契約・未確認・操作URLをファイルで渡す必要がある |
| 計画1回＋実装・検証1回 | 引き継ぎが少なく、URLから表示まで同時に仕上げられる | 状態競合、履歴、両テーマ、拡大、IMEまで範囲が広い。検証時間と実機が確保できる場合の代案。検証を省いて1回に収めない |

セッションは作業のまとまりであり、時間や完了を保証する単位ではない。失敗・再試行だけを第2回へ送る分割は採用しない。古い完了の排除も第1回から実装し、第2回で実際のURL操作と結び付けて確認する。

### 今回: 計画

- 成果物はこの計画、[全体進捗](../../docs/plan.md)、[同梱一覧](../../FILES.md)、[判断記録](../../docs/decisions.md)、[計画作成の記録](p2-planning-2026-09-17.md)。アプリのソース・依存定義は変更しない。
- 終了条件: 基点確認、実装との照合、状態・責務・分割・受入手順・残件の記述、相対リンクと同梱件数の一致。
- 確認できる画面: 現行のP1部品一覧のみ。新しいチャット画面やスクリーンショットは作らない。
- 将来コミットする場合の区切り案: `docs: plan P2 chat implementation`。今回はcommit / pushを行わない。

### 実装・検証 第1回: 前提修正と操作できるチャット

1. S1を先に修正する。スキップリンクで既定のハッシュ遷移を止め、現在のmainへのフォーカスと必要なスクロールだけを行う。`#chat`が未実装のうちに元の再現手順を確認し、P2導入後は未実装の`#logs`でも回帰確認する。
2. S2のLight側の`--color-primary-surface` / `--color-on-primary`の同値定義を除き、rootから継承させる。値・見た目・配色役割を変えず、色検査で継承を確認する。
3. 第3–5節の型、初期状態生成、純粋な遷移、固定データ、モックと破棄、重要経路の自動テストをまとめて作る。
4. 第6節の基本画面を作り、3チャンネル、入力、送信中、失敗、再試行、空状態、長文を操作可能にする。キーボード・本文のテキスト表示・通知もこの時点から入れる。
5. `#chat`と4シナリオを直開きできる最小のApp接続を用意する。channelの入口、theme変更時に再マウントしないこと、画面/シナリオ変更・リセット時の破棄契約を先に接続する。URLの解釈と書き込みをfeature内へ仮置きしない。

第1回も画面を開く入口と破棄の動作が必要なため、URLを丸ごと先送りにはしない。履歴の全経路、不正値の説明、確認用設定の選択UIの仕上げ、同一URLリセットを含む統合の確認は第2回に集める。第1回で未対応の経路は記録する。

**終了条件:** typecheck / lint / buildと重要経路の自動テスト成功。送信→成功、初期失敗→再試行、失敗後編集→新規失敗→再試行、チャンネルをまたぐ送信、破棄済み完了の無視を確認。両テーマの通常/失敗、幅320px、Tab操作で基本画面を確認し、既知の状態競合を残さない。未実施の実機項目を記録すれば作業区切りにできるが、P2受入完了とはしない。

**確認できる画面:** `/?theme=dark&scenario=default&channel=design#chat`、同じURLのlight、`send-error` / `empty` / `long-content`、既存の`#components`。ポートは実行時の出力を使う。

**引き継ぐもの:** `src/features/chat/`、変更した`src/app/`と共通UI、重要経路テスト、`package.json`の検査コマンド（必要なら検査用TS設定）、更新した仕様文書、日付付き`handoff/p2-core-<date>.md`。報告には実際のURL、コミットID、型・イベント、世代とタイマーの破棄方式、テスト手順、画面画像、C/Xの結果、第2回の残件を記す。

**コミット候補:** S1/S2を独立した`fix: preserve input on skip navigation and deduplicate tokens`、続いて状態・モック・基本UI・テスト・対応文書を`feat: implement chat state and mock messaging`。動かない半分の送信経路を区切りにしない。実際のcommit / pushは後続依頼の範囲に従う。

### 実装・検証 第2回: URL統合と受入確認

1. 第1回の報告と差分を読み、契約を引き継ぐ。previewの画面/シナリオselect、reset、URL正規化・履歴の全経路を第7節へ揃える。
2. 第8節のC01–C14とX01–X09を実画面で確認する。S1、P1の部品一覧、テーマ操作への回帰も含める。発見した不具合は修正して該当経路を再確認する。
3. 両テーマ、4つの幅、200%拡大、スクロール・フォーカス・通知、IME・支援設定を検証する。実施できない環境を理由付きで残す。
4. 仕様・現状・履歴を整理し、README / architecture / components / interactions / fixtures / preview / acceptance / planとFILESの記述を実装に合わせる。過去の検査や画像を上書きしない。

**終了条件:** コマンド・重要経路テストが成功し、C/Xの関連全行に結果と根拠がある。確認できた範囲に既知のFAILがない。実機が不足すれば「P2実装済み・実機受入残あり」と報告し、全受入完了とは書かない。全受入完了はC01–C14と関連X項目の必要な実機確認も満たした時点とする。

**確認できる画面:** 同じ4シナリオをURL・設定UIの双方から選べる。channel往復、components往復、戻る/進む、リセット、不正URLからの回復を操作できる。

**引き継ぐもの:** 日付付き`handoff/p2-integration-<date>.md`、実際の両テーマ通常/失敗画像、受入表、環境別の未確認手順、更新した仕様とFILES。画像はテーマ・シナリオ・viewport・倍率・ブラウザー版・書体を記録する。

**コミット候補:** URL/preview統合・回帰テストを`feat: integrate chat preview navigation and reset`、その後の表示/操作修正と証拠・資料を`fix: refine chat accessibility and record validation`。最後の変更が文書だけなら`docs:`にする。単なる日数ではなく、検査を通る変更の単位で区切る。

## 3. 配置と責務

以下は予定ファイル。存在しないファイルへのリンクは作らず、必要なものだけ実装時に追加する。TSXとCSS Moduleは部品ごとの同じフォルダーへ置く。

| 配置案 | 責務 |
|---|---|
| `src/features/chat/ChatScreen/ChatScreen.tsx` / `.module.css` | 公開画面。状態hookと専用UIの組み立て、画面見出し。本文やタイマーの定義を埋め込まない |
| `src/features/chat/ChannelList/` | 通常幅のチャンネル操作、選択・未読・送信状態、狭幅の標準select。遷移要求をcallbackで返す |
| `src/features/chat/MessageList/` | 枠なしの本文・名前・UTC時刻、空状態、スクロール位置と最新位置への操作 |
| `src/features/chat/MessageComposer/` | form、Field textarea、送信/再試行、IME判定、入力説明・失敗表示、フォーカス |
| `src/features/chat/chatTypes.ts` | ChannelId / ChatScenario / Message / 送信状態の型。必要な公開ID・選択肢だけapp/previewから利用可能にする |
| `src/features/chat/chatState.ts` | 初期状態生成と純粋なreducer。遷移・ID・件数・本文の不変条件。DOM・URL・タイマー・表示文言へ依存しない |
| `src/features/chat/chatFixtures.ts` | シナリオの元データ、固定ID/日時/本文/初期失敗。初期化ごとに独立した配列・オブジェクトを生成する |
| `src/features/chat/mockSend.ts` | 600ms後の成功/失敗、キャンセル可能な待機。DOM・URL・永続化・実通信を持たない |
| `src/features/chat/useChat.ts` | reducerとモックの接続、実行中タイマー管理、cleanup、通知イベント。UIとモックの橋渡し |
| `src/features/chat/chatContent.ts` | 状態/結果IDに対応する文言・tone・入力説明。判定を日本語文言の一致に依存させない |
| `src/app/previewState.ts`、必要なら`previewLocation.ts` | ブラウザー購読・テーマ保存と、限定URLの純粋な読み取り/組み立て。NodeでURLをテストするならwindow参照から純粋部分だけ分離 |
| `src/app/App.tsx` / `.module.css` | 実装済み画面の組み立て、theme、URL、featureの再作成境界、mainとスキップリンク。chat表示時は部品一覧用の大きい紹介帯を簡潔な見出しへ切り替える |
| `src/preview/PreviewControls/` | ラベル付きの画面/シナリオ/テーマselectとリセット。値とcallbackを受ける表示部品。featureの内部stateを操作しない |

共通UIは既存のButton / Panel / Field / Status / ControlFrameを使用する。Fieldに入力refが必要なら、input / textareaの型を保った標準refの受け渡しだけを足し、P1のラベル・属性・エラー接続を回帰確認する。表示部品の内部CSSをfeatureから上書きしない。

依存方向は`app / preview → featureの公開画面・シナリオ契約 → ui`。appがreducerやfixturesを直接書き換える設計、uiからfeatureへの参照、将来のlogs/portfolioとの内部共有は避ける。Context、汎用ルーター、汎用送信hook、大量のbarrelファイルは追加しない。実行時ライブラリ追加は不要と見込む。

## 4. 状態・イベント・不変条件

### featureが持つ状態

| 状態 | 内容・管理方法 |
|---|---|
| `channels[ChannelId]` | `messages`、`draft`、`unread`、`send`をチャンネル単位で保持 |
| `send` | 判別可能なunion: `idle` / `pending` / `failed`。pending/failedは`operationId`、`body`のスナップショット、`attempt`、`generation`を持つ |
| `nextOperationSequence` | 新規送信だけで増える決定的なカウンター。初期失敗の固定IDとは名前を分けて衝突を防ぐ |
| `successCount` | 成功を受理した件数。固定起点10:30 UTCに件数分の分を加える。最初の成功は10:30。再試行・失敗だけでは増えない |
| `generation` | 内部の実行世代。リセット・画面/シナリオの作り直しを識別し、表示用IDや時刻の再現性から切り離す |
| 通知・スクロール・入力ref | UI/hook側の局所状態。チャンネル別スクロール位置、入力中のcomposition、通知の識別子。本文データに混ぜない |

現在のchannelとscenarioはAppから受け取る。featureはURLを読まず、channel変更を要求するcallbackだけを使う。URLのchannelと別の選択stateを恒常的に同期する方式は採らない。`channelOpened`イベントは既読化だけを行い、別チャンネルの下書きや送信を消さない。

下書きも送信と連動するため、今回は同じreducer内へ置く。`canSend`、表示件数、接続表示など導出できる値を別stateへ複製しない。

### 遷移案

| イベント | 受理する条件 | 結果 |
|---|---|---|
| `draftChanged(channel, value)` | 対象がpendingでない | 本文をそのまま保存。failedなら失敗操作を破棄してidleへ。以後古いIDで再試行できない |
| `sendRequested(channel)` | idleかつ`draft.trim()`が空でない | 元の文字列をスナップショット。新ID、attempt=1でpendingへ |
| `retryRequested(channel)` | failed | 同じID・同じ本文、attemptを1増やしてpendingへ |
| `sendSucceeded(identity)` | 対象のpendingと世代・channel・ID・attemptがすべて一致 | 元チャンネルへ1件追加し、その下書きだけ空にしてidleへ。成功件数を1増やす |
| `sendFailed(identity)` | 同じ一致条件 | failedへ。下書きと本文を保持し、会話へ追加しない |
| `channelOpened(channel)` | 有効なchannel | 対象の未読を0にする。他のデータは保持 |
| `reset / scenarioChanged / screenLeft` | App側の境界操作 | 旧実行をキャンセル/無効化。必要なら新世代の固定初期状態で画面を作る。themeは保持 |

不変条件:

1. pendingは各チャンネル最大1件。他チャンネルでの同時送信は許す。連打対策はボタンのdisabledに加えreducerでも行う。
2. form送信・ショートカット・再試行は共通の操作入口へ集約する。failedで未編集の場合、送信ボタンを「再試行」に替え、Ctrl/Cmd+Enterも同じIDの再試行とする。新規操作として失敗を迂回できない。
3. 送信中は対象入力の編集、送信、再試行を抑止する。チャンネル切替、テーマ、プレビューのリセット/移動は利用できる。
4. 追加は成功を受理したときだけ。重複完了・旧試行の完了・旧世代の完了は無視する。成功したIDを再試行可能なまま残さない。
5. trimは送信可否にだけ使い、前後空白、改行、日本語、HTMLのような文字列を変更しない。メッセージ本文はReactのテキストとして描画する。
6. resetは全チャンネルの会話・下書き・未読・送信状態・表示用カウンター・通知・スクロールを初期化する。send-errorなら初期失敗も再現する。
7. チャンネルを開くと未読0。推奨案では自分の送信は非表示チャンネルで成功しても未読を増やさない。外部からの受信イベントは今回なく、初期未読の消化だけを扱う。

### モックと破棄を一体で作る

モックは`scenario / channel / operationId / attempt / generation / body`を受け、固定600msのタイマーで結果を返す。default / empty / long-contentは成功、send-errorは**各新規操作**のattempt=1で失敗、同じIDのattempt>=2で成功する。初期失敗もattempt=1として同じ再試行経路へ入れる。ランダムな失敗・実時刻・グローバルな「一度失敗した」フラグは使わない。

reducer内でタイマーを作らない。hookは受理されてpendingになった操作だけを開始し、`世代 + channel + 操作ID + attempt`単位の実行表で重複起動を防ぐ。別チャンネルの編集やtheme変更で待機時間を最初から数え直さない。

破棄は二段階にする。まずタイマーをclearし、その実行のcallbackを無効にする。すでに配送された結果にも、受理側で世代とpendingの識別子を照合する。アンマウントしたhookの結果を新しい画面へ配送する共有の処理表は作らない。リセットで表示用カウンターを0へ戻しても、旧世代と新世代のIDが衝突して受理されない構造にする。

StrictModeのeffect再実行でも二重タイマー・二重追加がないことを確認する。cleanupされた実行は無効にし、再セットアップ時には現在のpendingから必要な待機を1件だけ作り直す。単なる「実行済み」フラグで再セットアップを止めてpendingが永久に残る実装を避ける。

## 5. 固定データ

[fixtures.md](../../docs/fixtures.md)の本文を実データとして転記し、JSXから分離する。初期選択はdesign。defaultの会話数はgeneral=2、design=2、release=1、初期未読は2 / 0 / 1。general等へのURL直開きでは、そのチャンネルを開いた時点で当該未読を0にする。

| シナリオ | 初期条件と確認内容 |
|---|---|
| default | 既定の5件、全下書き空、送信idle。A/Bは架空のサンプルと分かる表示。接続もモックの状態と明示 |
| empty | 全チャンネルの会話・未読0、下書き空。空の説明と送信操作は両立 |
| send-error | designに既定会話＋入力領域の失敗。固定操作ID・attempt=1。本文は「この内容を再送します。改行も保持してください。」と`Second line stays intact.`の間に実際の改行を1つ入れる。失敗本文は会話に加えない |
| long-content | general/releaseはdefault。designに日本語8回（2回ごとに改行）、英語6回、長いID、混在文字、script文字列の5素材を追加する案。長いtextarea入力は操作で確認 |

日時は2026-09-01 UTC。designの既定は10:24 / 10:26を維持。未指定分の割当案はgeneral=10:20 / 10:22、release=10:28、長文の5素材=10:27:00から1秒刻み。送信者は「あなた（サンプル）」、IDは固定接頭辞＋操作カウンターを候補とする。新規送信の成功時刻は全チャンネル共通の成功件数を使い、同じ操作順なら同じ結果にする。

fixture原本をreducerから変更しない。resetのたびに独立した初期値を作る。send-errorを編集して送った新規操作は再び初回失敗する点を入力説明・検証手順で明示する。

## 6. 配置・入力・スクロール・フォーカス・通知

### 画面構成

確認用設定をチャットの外に置き、その下にチャットの主領域を配置する。通常幅は左にチャンネル一覧、右にチャンネル見出し・会話・入力の順とする。枠は独立した主領域に必要な分だけ使用し、本文1件ごとや会話と入力の各層をPanelで重ねない。見出しは枠内上部、内部区切りは中立の単線とする。

狭幅は上部のラベル付きネイティブselectへ切り替える。既存の700px境界を初期候補とし、768 / 390 / 320pxと200%拡大で決める。非表示の一覧/selectはTab順と読み上げから外し、両方の選択値は同じchannelを使う。一覧の標準buttonには現在の選択を属性と文字でも示し、独自のtab/矢印キー操作体系は作らない。

送信・再試行は主操作のオレンジ、最新位置への移動やリセットはSecondary、エラーはdanger、フォーカスはfocusを使う。選択の短い下線・太字・文言を併用する。既存の半透明着色、ボタン4/12px、パネル6px、フォーム4px、16/24px内側余白、24pxパネル間隔を使い、新しい色・多重枠・発光・背景素材を追加しない。

本文は`white-space: pre-wrap`と長い英数字の折返しを使い、省略表示にしない。名前・時刻は本文と区別し、時刻にUTCを明示する。グリッド子の最小幅や操作行の折返しを調整し、ページ全体の横スクロールを避ける。textareaの縦リサイズとページの縦スクロールを維持し、固定高さやoverflow:hiddenで本文・操作を切り捨てない。

### 入力

- 明示的なlabelと、Enter / Shift+Enterは改行、Ctrl/Cmd+Enterは送信という説明を付ける。buttonとショートカットはformの同じ送信処理へ入る。
- composition開始/終了の追跡とキーボードイベントの`isComposing`を確認し、変換中は送信しない。Enter単独やShift+Enterを送信側で横取りしない。キーのrepeatでも多重操作を起こさない。
- pendingの対象textareaは既存Fieldのdisabledを使う案とし、「送信中は編集できません」の理由を関連付ける。他チャンネルの入力は利用可能。ネイティブdisabledによるフォーカスの退避は下記の条件付き復帰で扱う。
- 通信失敗は本文の入力間違いではないため、Fieldの`error`によって一律にaria-invalidにするのではなく、入力近傍の失敗説明を`aria-describedby`で関連付ける。失敗文と再試行を色以外でも分かる形にする。

### スクロールとフォーカス

- 会話領域だけを必要に応じて縦スクロール可能にする。高さは可変で上限を設ける案とし、短い画面でも入力・設定へページスクロールで到達できるようにする。スクロール領域には名前とキーボード操作の入口を用意する。
- 初訪問チャンネルは末尾、再訪問はチャンネル別の位置を復元する案。新規追加直前に下端付近だった場合だけ追加後の末尾へ追従する。許容差はfeature内の小さな値として定義し、実画面で確認する。
- 上を読んでいる場合は位置を変えず「最新メッセージへ」の標準buttonを表示する。これを明示的に操作したときだけ末尾へ移動する。スクロールは原則即時で、装飾的なsmooth scrollは追加しない。
- チャンネル選択後は選択操作にフォーカスを残す。theme/シナリオ/リセットの操作も設定コントロールに残す。ブラウザー履歴で消えた要素にフォーカスがあった場合のみ、現在の見出し等の有効な位置へ戻す。
- 送信後は、同じチャンネルに留まり、送信元の入力/ボタンから別の操作へ移っていない場合だけ入力へ戻す。待機中のチャンネル移動・設定操作・会話の閲覧・別要素へのfocus/pointer操作で復帰予約を取り消す。単に「activeElementがbody」だけで復帰を判断しない。
- リセット・シナリオ切替でスクロール記録と復帰予約を破棄する。スキップリンクはURLや世代を変えずmainへ移動する。

### 通知

通常の送信中/成功は短いpolite通知、失敗は入力近傍の説明と短いalert通知を候補とする。常設の通知領域を用意し、操作ID＋attempt＋結果に対応して一度だけ更新する。初期send-errorでも失敗を認識できるようにし、theme変更や無関係な再描画で同じ失敗を連呼させない。

会話全体をライブ領域にせず、通知に長い本文を含めない。非表示チャンネルの結果はチャンネル名を添え、入力へfocusを奪わない。Status自体へ一律role=alertを追加せず、呼び出し元が通知を担当する。実際の読み上げ順・重複・割り込みはX09で確かめる。

## 7. URLとfeatureの状態境界

最終的な公開入口案は`ChatScreen({ scenario, channelId, onChannelChange })`。Appが画面/シナリオ/resetのkeyを管理し、必要な再マウントで新しいfeature世代を作る。themeやchannelはkeyに含めない。keyだけを古い結果の排除手段にせず、第4節のcleanupと結果照合も使う。

| きっかけ | URL・履歴 | featureの扱い |
|---|---|---|
| 有効な直開き/再読み込み | hash=screen、query=theme/scenario/channelを読む。URLを開いただけで保存themeを変更しない | 固定データから開始。指定channelを既読化 |
| チャンネル選択 | 同じscreen/scenarioでchannelをpushState。同じ値なら履歴を増やさない | 再マウントしない。会話・下書き・送信を保持 |
| theme選択/OSテーマ変化 | UI選択は既存のreplaceState＋設定保存。systemだけOSへ追従 | 同じfeatureを保ち、入力・送信待機・通知識別子を維持 |
| 画面選択 | 実装済みcomponents/chatのみ。pushState。移動先はdefault、chatはdesign、componentsではchannelを除く案 | 元画面を破棄。戻っても固定初期値から開始 |
| シナリオ選択 | 同じ画面でpushState。chatはdesignへ戻す案。同じ値なら何もしない | 全チャンネルを新シナリオで初期化 |
| データをリセット | replaceState。現在の実効画面・シナリオ・themeを維持、chatはdesign、componentsはdefaultでchannelなし | URLが同じでもreset世代を1回進め、全データを初期化 |
| 戻る/進む | 各履歴エントリの選択を表示。テーマもそのURLの指定と既存優先順位で解決 | 同一画面/シナリオのchannel移動なら保持。画面/シナリオが変われば作り直す。送信Undoにはしない |
| スキップリンク | hashを変更しない | フォーカス/スクロールだけ。入力・待機処理は保持 |

URLの読み取りは`raw指定 / 実効screen・scenario・channel / 説明`を分ける。P1のraw screen/scenarioをそのまま再マウントkeyへ使う構造は更新する。認識できない指定が同じ実効画面へ落ちるだけなら入力を消さない。

不正値の推奨方針はP1の「指定を確認できる」動作を継承する。直開きでは元URLを保持し、未実装logs/portfolio・不明hashはcomponents、不適合scenarioはその画面のdefault、不明channelはchatのdesignへ説明付きで表示をフォールバックする。componentsのchannelは適用しない。不正themeは保存設定→systemへ戻す。存在しない画面を選択UIに並べない。

正規化は画面/シナリオ/channelの明示操作またはリセット時に行う。無効な現在エントリを正規化する必要があればまずreplaceStateし、実際の新しい選択だけをpushStateする。themeだけの変更は既存どおりthemeだけを置き換える。正規化が新たな初期化や履歴ループを起こさないことを検査する。

`pushState / replaceState`後は既存の専用通知を使って表示を更新する。`hashchange / popstate / 専用通知`それぞれのハンドラーでresetカウンターを加算せず、同一の実効選択を照合する1つの入口で扱う。同じ変化の二重通知で初期化が2回起きないようにする。リセットはURL変更と世代更新を1操作として扱い、中間的な旧シナリオ状態を表示しない。

## 8. 受入確認と自動テスト

以下は**これから行う確認**であり、現時点のP2はすべて未実装。基準は[acceptance.md](../../docs/acceptance.md)のC01–C14と関連X項目。

| ID | 確認方法・期待結果 | 主な回 |
|---|---|---|
| C01 | defaultの初期数を確認。3チャンネルを往復し、会話対応と開いた未読0、他の未読保持を確認。非初期channel直開きも含む | 1・2 |
| C02 | 日本語と英語を送信。600ms待機の送信中・入力抑止、成功1件、元下書きだけ消えることを確認 | 1 |
| C03 | ボタン連打、Ctrl/Cmd+Enter連打、両操作の混在、同じ完了の二重配送を確認。1操作につき1件だけ | 1・2 |
| C04 | Enter、Shift+Enter、Ctrl/Cmd+Enterを区別。改行・前後空白を含む本文が送信後も一致。failedのショートカットは同じIDの再試行 | 1・2 |
| C05 | 実機IMEで変換中・確定時のEnter / Ctrl+Enter、利用可能なMacでCmd+Enter。誤送信せず、確定後の明示操作は1回送信 | 2・実機 |
| C06 | 空、半角/全角空白、改行だけは不可。空白＋有効本文は空白を保ったまま成功 | 1 |
| C07 | send-error直開きのdesignで固定失敗と改行を確認。再試行は同ID/attempt=2、成功1件。新規操作でも初回失敗を確認 | 1 |
| C08 | 初期失敗の本文を編集。失敗・再試行が解除され、別IDで新本文を送信。send-errorではその初回も失敗し、再試行で新本文だけ追加 | 1 |
| C09 | designで送信後600ms以内にgeneralへ移動。generalでも送信し、両方が元チャンネルへ各1件戻る。失敗・再試行でも帰属を確認 | 1・2 |
| C10 | 全チャンネルに別の下書きを入力して往復、dark/light/systemを変更。下書き・失敗・待機を保持し、待機を再開始しない | 1・2 |
| C11 | 送信/再試行直後にreset、componentsへ移動、scenario変更をそれぞれ行う。600ms超待機後と元画面へ戻った後に旧結果なし。同じURLでのresetも確認 | 1（破棄）・2（統合） |
| C12 | emptyの全チャンネルから送信。long-contentと長いtextareaで折返し、select・送信・説明に到達可能。狭幅と拡大は別に確認 | 1・2 |
| C13 | fixtureと入力の`<script>alert('sample')</script>`が文字として見える。ダイアログ・HTMLノード・実行を生まない | 1・2 |
| C14 | 上方閲覧中に追加されても位置を維持し、最新位置へ移動できる。送信後に他の操作へ移るとfocusを奪われない。失敗説明・通知の重複を確認 | 1・2・実機 |

| ID | 確認方法・P1への回帰 |
|---|---|
| X01 | 4シナリオ×有効channelの直開き/再読み込み。channel往復は保持、screen/scenario往復は初期化。UI→戻る/進むと手入力hash、重複通知でも同じ実効状態に一度だけ遷移 |
| X02 | `#unknown`、`#logs`、`#portfolio`、不正scenario/channel/theme、componentsへのchannel指定。説明とフォールバック、正規化後の履歴ループなし。未実装hashで入力後スキップリンクを使いS1回帰確認 |
| X03 | URL theme優先、保存値優先、system追従、UIからの変更、保存失敗でも現在画面に反映。URL直開きで保存値が変わらない。入力・待機は維持 |
| X04 | 各scenarioで会話・下書き・未読・操作カウンター・スクロールを変更してreset。designへ戻り、send-errorは初期失敗も復元。theme維持・旧完了なし。P1の保存中resetも確認 |
| X05 | dark/lightの1440×900、768×1024、390×844、320 CSS pxで通常/失敗を確認。空/長文は特に狭幅。本文と操作、focus、チャンネルselect、P1の24px間隔を比較 |
| X06 | 実ブラウザーUIの200%拡大で両テーマの長文/失敗を確認。幅320pxの代用検査と混同せず、本文や入力を切り捨てず操作へ到達できることを記録 |
| X07 | Tab/Shift+Tab、Enter/Space、標準select、送信/再試行/最新位置/設定/reset/skipの全主要操作。非表示の二重操作要素やトラップなし。状態が文言でも分かる |
| X08 | OS/ブラウザーのreduced motion、forced colorsを実際に切り替え、focus・入力枠・選択・失敗識別・不要な動きの停止を確認 |
| X09 | 利用可能なスクリーンリーダーとブラウザー版を記録。ラベル・説明・送信中・初期/動的失敗・再試行・完了・channel選択を聞き、重複通知や全文読み直しを確認 |

B03/B05/B06とU01–U08の変更範囲も確認する。特にS2のトークン継承、Field拡張時の属性とref、カットとfocus、Buttonのbusy、配置先の合成色はP1の過去のPASSだけでは済ませない。

### 自動化を絞る重要経路

既存Node 24.21.0の標準`node:test` / `node:assert`を第一候補とし、純粋なTypeScriptの遷移とURL関数を小さな`.test.mjs`から検査する。既存TS設定はerasableな構文を採用している。実装時にNodeでの直接読込と型検査対象を確認し、困難なら既存TypeScriptでテスト対象だけを一時出力する。最初からVitest、DOM模倣環境、Playwright等を依存へ加えない。

1. **送信の原子性:** 送信要求連打、空白入力、本文スナップショット、成功重複イベント。1件だけ追加・元の空白保持・成功件数も1だけ増える。
2. **失敗操作の同一性:** 初期失敗と新規初回失敗、同IDでの再試行、失敗後編集での新ID、旧試行結果の棄却。
3. **チャンネル独立性:** 2チャンネルのpendingが異なる順で完了、下書きと帰属、既読化、非表示での自分の送信は未読を増やさない。
4. **世代と破棄:** reset後に古い成功/失敗を配送。表示IDが再利用されても棄却。モックの取消後callback、再試行中の離脱、StrictMode再セットアップの回帰。
5. **URL境界:** 直開きの解釈、不正値、push/replaceの選択、同一channel選択、channel/theme保持とscreen/scenario初期化、同一URLreset、重複したlocation通知。

予定する検査ファイルは`chatState.test.mjs`、`mockSend.test.mjs`、`previewLocation.test.mjs`程度に絞る。第1回で`npm run test:chat`等の実行入口を整備し、第2回でURL境界のケースを追加する。スクリプト名・実際のコマンドは実装時のpackage.jsonと報告に揃える。これらのファイルとスクリプトは今回まだ作成していない。

遷移テストはDOMやReactに依存させない。モックは小さな時計/スケジューラー差し替えで599msでは未完了・600msで結果・取消で無効を確認し、実時間を待つ不安定なテストを増やさない。実際のブラウザーではタイマー処理が遅れる場合があるため、600msのモック設定と送信中表示を別々に確認する。

hookのマウント/cleanup、ネイティブdisabled、キーボード、IME、履歴の実ブラウザーイベント、スクロール/フォーカス/読み上げは純粋関数テストだけで合格にしない。ブラウザーで重点経路を補う。静的ラベル、CSSクラス名、大量の見た目スナップショットを自動テストの目的にしない。

## 9. 判断事項と未確認の引き継ぎ

資料から継承できる事項は本文に反映した。次は実装時に具体化する推奨案で、ユーザーが確定した新要件とは扱わない。

| 曖昧だった点 | 推奨案・理由 | 変更/確定を記録する先 |
|---|---|---|
| 非表示チャンネルへの自分の送信と未読 | 自分の送信では増やさない。受信のないモックで人工的な未読を作らない | interactions / acceptance / decisions |
| failed時の通常送信・ショートカット | 再試行に統一し同じIDを維持。編集したときだけ新しい操作 | interactions / decisions |
| シナリオ切替時のchannel | designへ戻す。初期失敗をすぐ確認でき、resetと一貫する。直開きに有効channelがあればその指定を優先 | preview / decisions |
| 不正URLを自動的に書き換えるか | 直開きでは元指定＋説明を保持。明示操作/resetで正規化。P1の調査しやすさを継承 | preview / decisions |
| 成功時刻カウンターの範囲 | feature全体の成功件数。再試行成功も1件として10:30から進める | fixtures / decisions |
| スクロール初期位置・復帰 | 初訪問末尾、再訪問は保存位置、上を読んでいる間は追従しない。新着ボタンで明示移動 | interactions / decisions |
| pending中の入力とfocus | 既存disabledを使い、送信後の条件付き復帰で補う。実画面/支援環境で問題があれば標準readOnly案を比較し、理由を記録して変更 | components / interactions / decisions |
| テスト手段 | 既存Node標準機能を先に評価。追加ライブラリが必要なら目的・標準機能での代替・保守負担を示す | architecture / package.json / 実施記録 |

**現時点でユーザーの回答が必須な判断事項はない。** 既存方針の中で実装可能な案を示した。後続で実機・ブラウザーの利用可否や別の操作希望が判明した場合は、その検査範囲/希望だけを確認する。正式名称、フォント配布、公開先、実データは今回の開始条件にしない。

P1からの未確認は[文書更新記録](document-update-2026-09-17.md)と[Secondary整理記録](secondary-cleanup-2026-09-17.md)を正とする。

| 未確認 | 再現・確認方法 |
|---|---|
| 実ブラウザー200%拡大 | ブラウザーUI倍率を200%にし、P1部品一覧とP2通常/失敗/長文を両テーマで操作。実倍率を記録 |
| reduced motion / forced colors | 実設定を切り替え、ボタン・入力・選択・focus・スクロールを確認。CSS定義の読解だけでPASSにしない |
| スクリーンリーダー | 利用可能な実環境でラベルと結果通知を確認。環境がなければ未確認理由とX09手順を残す |
| 補助ブラウザー | 主確認Chromium系に加え、利用可能なFirefoxまたはSafariで主要経路を確認。OS/版を記録 |
| 押下を保持した状態 | 両テーマの主/副ボタンを押したままにし、4px輪郭と着色、文字の可読性を確認 |
| テーマ設定の保存失敗 | storageを利用できない条件でUIからtheme変更。現在の画面へ反映され説明が出る。本文・送信待機は保持 |
| OSテーマの動的変更 | system選択時にOSを切替。明示dark/lightではOS変化が上書きしない |
| 日本語IME / Cmdキー | Windowsの実IMEで変換中/確定時/確定後の操作を確認。Mac未使用ならCmd固有の実機確認を分けて未確認とする |

P1の残りの実機確認は第1回から可能なものを補い、第2回の環境確認とまとめる。環境がないことは純粋な状態実装を止める理由にはしないが、受入合格の代わりにもならない。

## 10. 後続の開始・終了時に読むもの

開始時は[AGENTS.md](../../AGENTS.md)と[README](../../README.md)、[source-status](../../docs/source-status.md)、現行のdesign/tokens、[architecture](../../docs/architecture.md)、[plan](../../docs/plan.md)、この計画を読む。仕様は[components](../../docs/components.md)、[interactions](../../docs/interactions.md)、[fixtures](../../docs/fixtures.md)、[preview](../../docs/preview.md)、[acceptance](../../docs/acceptance.md)を実装と照合する。第2回は第1回の実施記録とコミット差分も確認する。

各回の終了時には[実装報告テンプレート](../implementation-report-template.md)に沿って「変更・確認結果・未確認・次の範囲」を記録する。typecheck / lint / build、絞った自動テスト、必要な色検査と実画面は別欄で結果を残す。資料のリンクとFILESの件数も更新する。会話の自動引き継ぎを前提にせず、未確認の手順をファイルに残す。

今回の作成・照合・コマンド結果は[計画作成の記録](p2-planning-2026-09-17.md)に記載する。アプリ実装、実画面/実機検証、後続タスク作成、commit / pushは今回の成果に含めない。
