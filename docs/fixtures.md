# 固定データ仕様

P1の部品一覧は実装済みです。初期入力、配色見本、操作結果の文言、状態見本は [galleryContent.ts](../src/preview/ComponentGallery/galleryContent.ts)、保存デモは [useGalleryDemo.ts](../src/preview/ComponentGallery/useGalleryDemo.ts) にあります。`07 Controls` のサウンド設定見本（ビットレート候補・波形サンプル・書き出し進捗デモの初期値）は [ControlLab.tsx](../src/preview/ControlLab/ControlLab.tsx) 内に保持しています。実在ユーザーのデータは含めません。

チャットの固定データはP2第1回で[chatFixtures.ts](../src/features/chat/chatFixtures.ts)へ、ログ・グラフの固定データはP3で[logsFixtures.ts](../src/features/logs/logsFixtures.ts)へ、自己紹介・作品の固定データはP4で[portfolioFixtures.ts](../src/features/portfolio/portfolioFixtures.ts)へ実装しました。初期化ごとに独立した配列・オブジェクトを作り、操作で原本を書き換えません。

## チャット共通（P2第1回実装）

| チャンネル | 初期未読 | defaultのメッセージ |
|---|---|---|
| general | 2 | A:「共有事項はこちらにまとめます。」/ B:「確認しました。」 |
| design | 0 | A:「配色の役割を揃えました。」/ B:「余白と輪郭を確認します。」 |
| release | 1 | A:「次の確認項目を整理しています。」 |

初期選択はdesign。有効なURLのchannelがあればそちらを開き、そのチャンネルの未読を0にします。時刻は2026-09-01のUTCで、generalは10:20 / 10:22、designは10:24 / 10:26、releaseは10:28。時刻表記は画面でUTCと明示します。表示名A/Bは架空のサンプルです。メッセージIDはgeneral-01等、チャンネルごとの固定文字列です。

送信者は「あなた（サンプル）」です。送信成功の表示時刻は全チャンネル共通の成功件数を使い、最初が10:30、次が10:31と1分ずつ進みます。失敗・再試行開始では時刻を進めません。操作IDはchat-operation-1からの連番、送信メッセージIDはchat-message-に操作IDを付けます。実際の現在時刻やランダム値を使わず、同じ操作順なら同じ結果にします。リセット世代のSymbolは内部照合用で、表示IDや時刻と分離します。

## チャットのシナリオ（P2第1回実装）

| 名前 | 初期条件 | 再現したいこと |
|---|---|---|
| default | 上記の会話、空の下書き、正常接続 | 基本レイアウトと送信成功 |
| empty | 全チャンネルの会話・未読0、空の下書き | 空状態から送信できる |
| send-error | designに上記の会話＋失敗状態。下書きは「この内容を再送します。改行も保持してください。\nSecond line stays intact.」 | 初期表示の失敗、本文保持、再試行成功 |
| long-content | general/releaseはdefault、designに下記長文を追加 | 日英、改行、長いID、複数行入力、折返し |

send-errorの失敗メッセージは会話一覧へ追加せず、入力領域で失敗として表示します。初期の失敗操作IDはchat-initial-design-failure、試行回数は1。表中の \n は実装で1つの改行になっています。再試行は同じIDのattempt=2で成功し、失敗後に本文を編集して送ると新しい操作のattempt=1として再び失敗します。

long-contentの追加素材:

- 日本語: 「これは表示確認用の長い文章です。句読点と改行を含む本文が、狭い画面でも操作を押し出さずに読めることを確認します。」を8回繰り返し、2回ごとに改行。
- 英語: “This sample checks readable wrapping, timestamps, and controls in a narrow layout.” を6回繰り返す。
- ID: DK_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789
- 文字: 日本語 / English / 1234567890 / () [] <> & / 🙂
- 表示本文に `<script>alert('sample')</script>` を含め、実行されずテキストとして見えることを確認。

上記5素材をdesignへ5件追加します。IDはdesign-long-1〜5、時刻は10:27:00から1秒刻み、表示名はA/Bを交互に使います。長いtextareaの入力は固定下書きにせず、操作で確認します。本文が安全にテキスト表示されることと、折返し・操作位置の実画面確認は別に記録します。

## ログ・グラフの初期データ（P3実装）

`default` はログ36行（`LOG-20260901-001`〜`036`、UTC 09:00〜14:50、`success` 20 / `warning` 9 / `danger` 7）で、検索語「接続」「送信」「timeout」（`timeout` と `Timeout`）を含みます。`long-content` は長いID・日英長文・`<script>alert('log-sample')</script>`（テキスト表示確認）の3行を加えた計39行です。`empty` は0行・グラフデータ0点です。

グラフは3系列（`series-a` / `series-b` / `series-c`、表示名「系列A / B / C」、単位「件」、X軸は `2026-09-01 UTC` の `06:00`〜`23:30` の30分刻み36点、表示期間プリセット `8点` / `12点` / `全期間`、初期表示は `12点`）で、Y軸は0起点です。`long-content` では長い系列ラベルを使い、凡例・要約・数表・グラフ直接ラベルでの折返し・非重なりを確認します。ログと時系列値は独立した固定サンプルであり、画面上で実測の集計ではない旨を明記しています。

## 自己紹介の初期データ（P4実装）

名前は「サンプルプロフィール」、説明に「ここに自己紹介を配置します。」を含み、サンプルである旨を画面上で明記しています。`default` は「サンプル作品 01 / 02 / 03」（各概要・詳細・担当・期間・タグを持ち、外部リンクは `null` で「リンク準備中（サンプル）」表示）、`empty` は作品 0 件、`long-content` は長文タイトル・長いタグ・`<script>alert('portfolio-sample')</script>`（テキスト表示確認）を含む 5 件です。

個人情報、実際のチャット履歴、架空の受賞歴、第三者のロゴや作品を初期データへ入れません。
