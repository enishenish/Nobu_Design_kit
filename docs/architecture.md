# アーキテクチャ案

単一Viteプロジェクトに共通UI、用途別モック、確認用画面を置きます。P0/P1のapp / styles / ui / preview、P2のfeatures/chat、P3のfeatures/logs、P4のfeatures/portfolio、およびD40の括弧UI部品・`ControlLab`を実装済みです。public/fontsは未作成です。

## 技術と依存

| 項目 | 方針 |
|---|---|
| 実行時の直接依存 | react / react-dom（ライブラリ配布では peerDependencies、本リポジトリの devDependencies に固定） |
| 開発用 | Vite 8.3.0、公式Reactプラグイン6.1.1、TypeScript 6.0.2、React型、ESLint 10.10.0。実バージョンはpackage-lock.json |
| 初期テンプレート | react-ts。React Compiler等の追加構成は初期対象外 |
| スタイル | .module.cssとCSSカスタムプロパティ |
| 状態 | useState、関連した遷移にuseReducer、必要な共通設定だけContext |
| アイコン | 少数のインラインSVG。装飾は読み上げ対象外、操作には名前を付ける |
| グラフ | 小規模SVG。数表とテキストの要約も用意 |
| 検査 | 型検査、lint、build、build:lib、Node標準の状態・モック・URL・ガードレール・スキル・バージョン整合テスト、変更範囲の実画面確認 |

ViteはCSS Modulesを標準で扱います。TypeScriptの変換と型検査は別なので、型検査スクリプトを用意します。[Vite Features](https://vite.dev/guide/features)

UIライブラリ、Tailwind等のCSSフレームワーク、Sass、CSS-in-JS、外部ルーター、状態管理、フォームライブラリ、グラフライブラリ、Storybookは初期導入しません。専用エージェントSDK・MCPサーバーも必要ありません。ブラウザー検証用ツールの導入とアプリの実行時依存は分けて検討します。

## 配置

| 配置 | 責務 |
|---|---|
| src/main.tsx | 起動とグローバルスタイルの取り込み |
| src/app/ | 画面選択、限定的なURL解釈、テーマの適用 |
| src/styles/ | tokens.css、最小リセット、基本文字組み |
| src/ui/Button/等 | TSXとCSS Moduleを隣接。機能データを持たない共通部品（Button / Panel / Field / ControlFrame / Status / Bracket / Checkbox / Radio / Switch / Slider / Progress）とライブラリ公開入口 `src/ui/index.ts` |
| skills/nobu-design-kit/ | 他プロジェクトからAIハーネスで利用するためのスキル定義・リファレンス・機械的ガードレール検査CLI（`design-kit-check`） |
| scripts/ | コントラスト検査（`check-contrast`）、バージョン整合検査（`check-version`）、スキル管理CLI（`manage-skill`）、ライブラリCSS結合（`finalize-lib-css`）とCLIテスト |
| src/features/chat/ | ChatScreen、専用部品、状態、固定データ、モック処理 |
| src/features/logs/ | ログ・グラフ、検索、絞り込み、固定データ（`SeriesChart` は共通 `Checkbox` / `Slider` を利用） |
| src/features/portfolio/ | 自己紹介、作品、用途固有レイアウト |
| src/preview/ | ComponentGallery、`ControlLab`（`07 Controls`）、シナリオ選択、確認用の操作 |
| public/fonts/ | 採用したときだけフォントとライセンスを置く |
| docs/ | 現行の規則、構成、受入条件、計画、判断記録 |
| handoff/ | 現行マイルストーンの実施記録・コントラスト結果・テンプレート（`handoff/archive/` は過去の履歴保管先） |

未着手featureの空ディレクトリや大量のbarrelファイルを先に作りません。共通化は同じ責務が複数箇所に現れてから行います。

## 依存方向

appはfeatureの公開画面とpreviewを組み立てます。previewはuiとfeatureの公開されたシナリオ入口を使います。featureはuiを利用します。uiはfeature、app、previewを参照しません。feature同士は互いの内部部品・状態を直接参照しません。この依存方向は `eslint.config.js` の `no-restricted-imports` でも検査しています。

プレビュー操作はfeatureの内部stateを直接書き換えず、scenarioやreset key等の小さな入口で制御します。外部公開用の汎用プラグイン機構は作りません。また、URL解析では要求された画面（`requestedScreen`）とフォールバック解決済みの描画画面（`activeScreen`）を分離し、再マウント用 `key` には `activeScreen` を使用します。

## スタイルの境界

グローバルCSSはリセット・トークン・基本文字組みに限定します。共通部品の見た目はそのCSS Module内、画面の配置はfeatureのCSS Module内です。画面から共通部品の内部セレクターを強制上書きしません。余白やグリッドは親のレイアウトで調整し、見た目の自由指定propsを増やしません。

チャットとログに似た枠を用いることはできますが、自己紹介サイトは独自のヘッダーと余白を持てます。共通Shellの多機能化で全用途を統一しません。

### 共通UIとCSSの記述規約

P2以降の画面・部品展開で記述の揺れやレイアウト干渉を防ぐため、以下を統一規則とします。

- **className の付与先**: `src/ui/` の共通部品が受け取る `className` は、必ずその部品の**ルート要素**へ `[styles.xxx, ..., className].filter(Boolean).join(' ')` で付与します（テンプレートリテラルで末尾空白を残さない）。
- **親レイアウト非依存**: `src/ui/` の CSS Module 内に親コンテナーの都合（`flex: 1` 等）を直書きしません。伸縮やグリッド配置は、呼び出し元の親 CSS から渡す `className` で制御します。
- **要素タグセレクターの禁止**: 親の CSS Module から `.panelSamples button` や `.settingsControls > button` のように子部品のHTMLタグへ直接スタイルを当てません。対象部品へ明示的なクラス（例: `className={styles.panelAction}`）を渡します。
- **疑似要素 `clip-path` の重複排除**: `::before` と `::after` で同じ多角形 `clip-path` 式を使う場合、`.block::before, .block::after` に1回だけ定義し、カット量はローカルカスタムプロパティ `--cut` で切り替えます。
- **フォントと行高の明示**: `font:` ショートハンドによる `line-height` / `font-weight` の暗黙リセットを避け、`font-family`・`font-size`・`line-height` を明示します。ウェイトは非バリアブル書体での丸め差を避けるため `400 / 500 / 600 / 700` を基準にします。
- **ブレークポイントと整形**: レスポンシブ分岐は `1080px`（タブレット）と `720px`（モバイル）を基準とし、極小幅の例外は `360px` とします。CSS Module は差分比較しやすいよう1宣言1行の複数行フォーマットに揃えます。

## 状態と通信境界

単純な局所入力はuseState、P2の下書きと送信・失敗・再試行は同じuseReducerで管理します。フィルター結果や件数など導出できる値を独立stateへ複製しません。[React: 状態構造](https://react.dev/learn/choosing-the-state-structure)

固定データはJSXから分離。モック送信はfeature内の小さな関数またはフックへまとめます。将来のAPI接続はその境界で差し替えます。初期から汎用APIクライアント、WebSocket、疑似サーバー、MSWを作りません。

P1の部品一覧では、useGalleryDemo.tsが保存待機・完了・操作結果ID・タイマー破棄を担当します。galleryContent.tsは初期入力・配色見本・結果IDに対応する表示文言とtoneを保持し、ComponentGallery.tsxは配置と入力を組み立てます。表示文言を状態判定に使いません。単純な入力値は画面のuseStateに置き、共通uiへデモ処理を持ち込みません。

送信の結果には安定した操作IDとリセット世代を持たせ、画面のリセット後へ遅延完了が混入しないようにします。モックIDと時刻は固定開始値とカウンターで作り、Math.randomや実時刻に依存したスクリーンショットを避けます。

P2では[chatState.ts](../src/features/chat/chatState.ts)が純粋な遷移、[chatFixtures.ts](../src/features/chat/chatFixtures.ts)が初期会話と固定時刻、[mockSend.ts](../src/features/chat/mockSend.ts)が取消可能な600ms待機、[useChat.ts](../src/features/chat/useChat.ts)が実行表とcleanupを担当します。操作の照合は世代・チャンネル・操作ID・試行回数で行います。タイマー取消に加えてcallbackも無効化し、reducer側でも古い完了を排除します。StrictModeのcleanup後は現在のpendingから待機を再作成します。

Appは[ChatScreen](../src/features/chat/ChatScreen/ChatScreen.tsx)へscenario / channelId / onChannelChangeを渡し、画面・シナリオ・reset keyでfeatureの寿命を管理します。themeとchannelでは再マウントしません。URLの純粋な読取・生成は[previewLocation.ts](../src/app/previewLocation.ts)、ブラウザー購読・履歴書込・テーマ保存は[previewState.ts](../src/app/previewState.ts)へ分離しています。featureはURLを読み書きしません。

Node 24の標準 `node:test` でTypeScriptを直接読み、追加のテストライブラリ・実行時依存なしで `npm run test:chat`（25件：状態・モック17件 + URL境界8件）、`npm run test:logs`（11件）、`npm run test:portfolio`（6件）、`npm run test:select`（4件）、`npm run test:guardrails`（12件）、`npm run test:skill`（13件）を検査し、`npm run check:design-kit`（78ファイル）、`npm run check:version`、`npm run check:contrast`（240組）を実行します。hookの実際のマウント、フォーカス、実機IME、通知の読み上げは純粋関数テストだけでは合格にせず、各マイルストーンの実施記録（[括弧UIの記録](../handoff/controls-bracket-2026-12-26.md) / [P4の記録](../handoff/p4-portfolio-2026-12-25.md) / [P3の記録](../handoff/p3-logs-2026-12-25.md) / [P2第2回の記録](../handoff/p2-round2-2026-12-24.md)）の未確認項目へ記録します。

## ブラウザーと端末

初期の主確認環境はローカルの現行Chromium系、補助で使用可能なFirefoxまたはSafari。実際のOS・ブラウザー版を実施記録に残します。特定ブラウザーだけで「全環境検証済み」としません。

チャットは720px以下でチャンネル一覧を上部の標準selectへ切り替えます。独自モーダルやフォーカストラップは使いません。部品一覧、チャット、ログ・グラフ（2次元表は局所スクロール）、自己紹介・作品はページ全体の横スクロールを避けます。200%拡大や支援設定等の未確認は実施記録に残します。
