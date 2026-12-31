# 同梱ファイル一覧

アプリ v0.2.0 / Design v0.3 / handoff-01 / 2026-12-28

P0–P4および括弧UI部品（`07 Controls`・`SeriesChart` 統合）の実装・検証ファイルを反映し、現行仕様（`docs/`）・現行マイルストーン記録（`handoff/`）・過去の履歴アーカイブ（`handoff/archive/`）を整理しました。`.git`、`node_modules`、`dist`、`dist-lib`、`.work` 等の生成物を除きます。P1–P4および括弧UI拡張はすべて内蔵ブラウザー検証まで完了（実機受入残あり）です。

## 現行の仕様・案内資料と参考画像

| ファイル | 内容 |
|---|---|
| [AGENTS.md](AGENTS.md) | エージェントの作業規約 |
| [FILES.md](FILES.md) | 全同梱ファイルの一覧 |
| [README.md](README.md) | 入口・読む順序・現在地 |
| [CHANGELOG.md](CHANGELOG.md) | 変更履歴（Keep a Changelog / SemVer `v0.1.0`〜`v0.2.0`） |
| [SHA256SUMS](SHA256SUMS) | 引き渡し時点の各ファイルのハッシュ |
| [docs/acceptance.md](docs/acceptance.md) | 45項目の受入条件 |
| [docs/architecture.md](docs/architecture.md) | 配置・依存・責務・共通UI/CSS規約 |
| [docs/components.md](docs/components.md) | 共通部品の最小契約 |
| [docs/decisions.md](docs/decisions.md) | 判断とその理由（D01–D46） |
| [docs/design.md](docs/design.md) | v0.3のデザイン規則 |
| [docs/fixtures.md](docs/fixtures.md) | 固定データとシナリオ |
| [docs/interactions.md](docs/interactions.md) | チャット・各用途・括弧UI部品の動作 |
| [docs/local-setup.md](docs/local-setup.md) | ローカル開始・安全な初期化・コマンド |
| [docs/plan.md](docs/plan.md) | 実装順序・進捗・保留事項 |
| [docs/preview.md](docs/preview.md) | 確認用画面・URL・テーマ・リセット |
| [docs/source-status.md](docs/source-status.md) | 原本の有無・継承と提案の区別・公式資料一覧 |
| [docs/tokens.md](docs/tokens.md) | トークンの意味と採用値 |
| [docs/visual-reference.md](docs/visual-reference.md) | 参考画像の用途・観察した差分 |
| [references/image-generation-prompt.txt](references/image-generation-prompt.txt) | 新規生成画像のプロンプト全文 |
| [references/images/goal-concept.png](references/images/goal-concept.png) | 最終イメージ画像 |
| [references/images/chat-themes-v0.3-concept.png](references/images/chat-themes-v0.3-concept.png) | 新規生成したライト/ダークの参考画像 |

## P0/P1で追加したファイル

同じ行に並べたTSXとCSS Moduleも、それぞれ1ファイルとして数えています。

| ファイル | 内容 |
|---|---|
| [.gitignore](.gitignore) / [.gitattributes](.gitattributes) / [.node-version](.node-version) | 生成物除外、`.mjs` LF固定、fnmのNode指定 |
| [package.json](package.json) / [package-lock.json](package-lock.json) | スクリプト、依存、再現用ロック |
| [index.html](index.html) | HTML入口 |
| [vite.config.ts](vite.config.ts) / [eslint.config.js](eslint.config.js) / [src/vite-env.d.ts](src/vite-env.d.ts) | Vite（`__APP_VERSION__`注入）・ESLint設定・型定義 |
| [tsconfig.json](tsconfig.json) / [tsconfig.app.json](tsconfig.app.json) / [tsconfig.node.json](tsconfig.node.json) | TypeScript検査対象とコンパイラー設定 |
| [src/main.tsx](src/main.tsx) | React起動と共通CSSの取り込み |
| [App.tsx](src/app/App.tsx) / [App.module.css](src/app/App.module.css) | 画面とテーマ・設定UI |
| [previewState.ts](src/app/previewState.ts) | URL・保存設定・OSテーマの読み取り |
| [tokens.css](src/styles/tokens.css) / [base.css](src/styles/base.css) | 共有トークン、リセット、文字・フォーカス |
| [ComponentGallery.tsx](src/preview/ComponentGallery/ComponentGallery.tsx) / [ComponentGallery.module.css](src/preview/ComponentGallery/ComponentGallery.module.css) | 部品一覧・入力・保存デモ |
| [useGalleryDemo.ts](src/preview/ComponentGallery/useGalleryDemo.ts) / [galleryContent.ts](src/preview/ComponentGallery/galleryContent.ts) | 保存処理・結果IDと、表示文言・配色・固定データの分離 |
| [Button.tsx](src/ui/Button/Button.tsx) / [Button.module.css](src/ui/Button/Button.module.css) | 主・副・危険操作とbusy（外縁リム半透明仕上げ） |
| [Panel.tsx](src/ui/Panel/Panel.tsx) / [Panel.module.css](src/ui/Panel/Panel.module.css) | カット付きの情報面 |
| [Field.tsx](src/ui/Field/Field.tsx) / [Field.module.css](src/ui/Field/Field.module.css) | 標準入力と説明・エラー関連付け |
| [ControlFrame.tsx](src/ui/ControlFrame/ControlFrame.tsx) / [ControlFrame.module.css](src/ui/ControlFrame/ControlFrame.module.css) | ネイティブフォームの四隅カット・状態面・実線枠 |
| [Status.tsx](src/ui/Status/Status.tsx) / [Status.module.css](src/ui/Status/Status.module.css) | 記号・文言を持つ状態表示 |
| [check-contrast.mjs](scripts/check-contrast.mjs) | CSSトークンから現在の240組を検査 |
| [Dark desktop](handoff/screenshots/p1-dark-desktop.png) / [Light desktop](handoff/screenshots/p1-light-desktop.png) | 1440×900 CSS pxの初版 |
| [Dark components](handoff/screenshots/p1-dark-components.png) / [Dark 768](handoff/screenshots/p1-dark-768-buttons.png) | ボタン・入力・パネルとフォーカス |
| [Dark 320](handoff/screenshots/p1-dark-320-top.png) / [Light 320](handoff/screenshots/p1-light-320-buttons.png) | 幅320 CSS pxの初版 |
| [調整後Dark](handoff/screenshots/outline-dark-desktop.png) / [調整後Light](handoff/screenshots/outline-light-desktop.png) | 透明な太枠ボタンと四隅カット |
| [調整後Dark 320](handoff/screenshots/outline-dark-320.png) / [調整後Light 320](handoff/screenshots/outline-light-320.png) | 狭幅の折返し・focus |
| [着色Dark通常](handoff/screenshots/tint-dark-default.png) / [着色Dark focus](handoff/screenshots/tint-dark-focus.png) | 通常の薄い色とハイライト |
| [着色Light focus](handoff/screenshots/tint-light-focus.png) / [着色Dark 320](handoff/screenshots/tint-dark-320.png) | Lightと狭幅での着色・focus |
| [Light改善](handoff/screenshots/light-clarity-desktop.png) / [Dark確認](handoff/screenshots/light-clarity-dark.png) | 両テーマ1440×900 CSS pxの比較 |
| [Light改善320](handoff/screenshots/light-clarity-320.png) | 幅320 CSS pxの変更不可表示・折返し |
| [フォームLight390](handoff/screenshots/form-light-390.png) / [フォームDark](handoff/screenshots/form-dark-desktop.png) | フォームのカット・focus・変更不可 |
| [パネル間隔320](handoff/screenshots/form-gaps-320.png) | 縦並びでも24pxのパネル間隔 |
| [Secondary Dark](handoff/screenshots/secondary-dark-desktop.png) / [Secondary Light](handoff/screenshots/secondary-light-desktop.png) | 両テーマの配色見本とボタン |
| [Secondary Dark 320](handoff/screenshots/secondary-dark-320.png) / [Secondary Light 320](handoff/screenshots/secondary-light-320.png) | 狭幅のパレット・副操作focus |

## P2（チャット）で追加したファイル

| ファイル | 内容 |
|---|---|
| [previewLocation.ts](src/app/previewLocation.ts) / [previewLocation.test.mjs](src/app/previewLocation.test.mjs) | 純粋なURL解釈・生成と8テスト |
| [chatTypes.ts](src/features/chat/chatTypes.ts) / [chatFixtures.ts](src/features/chat/chatFixtures.ts) / [chatContent.ts](src/features/chat/chatContent.ts) | 型・固定データ・表示文言 |
| [chatState.ts](src/features/chat/chatState.ts) / [chatState.test.mjs](src/features/chat/chatState.test.mjs) | 純粋な状態遷移と重要経路テスト |
| [mockSend.ts](src/features/chat/mockSend.ts) / [mockSend.test.mjs](src/features/chat/mockSend.test.mjs) / [useChat.ts](src/features/chat/useChat.ts) | 600msモック・取消・reducerとの接続 |
| [ChatScreen.tsx](src/features/chat/ChatScreen/ChatScreen.tsx) / [ChatScreen.module.css](src/features/chat/ChatScreen/ChatScreen.module.css) | 状態・基本配置・通知の組み立て |
| [ChannelList.tsx](src/features/chat/ChannelList/ChannelList.tsx) / [ChannelList.module.css](src/features/chat/ChannelList/ChannelList.module.css) | チャンネル・未読・狭幅select |
| [MessageList.tsx](src/features/chat/MessageList/MessageList.tsx) / [MessageList.module.css](src/features/chat/MessageList/MessageList.module.css) | 本文・UTC時刻・スクロール位置 |
| [MessageComposer.tsx](src/features/chat/MessageComposer/MessageComposer.tsx) / [MessageComposer.module.css](src/features/chat/MessageComposer/MessageComposer.module.css) | 入力・送信・失敗・再試行・フォーカス |
| [通常Dark](handoff/screenshots/p2-core-dark-default.png) / [通常Light](handoff/screenshots/p2-core-light-default.png) | 1440×900の通常画面 |
| [失敗Dark](handoff/screenshots/p2-core-dark-error.png) / [失敗Light](handoff/screenshots/p2-core-light-error.png) | 1440×900の初期失敗・本文保持・再試行 |
| [狭幅Dark](handoff/screenshots/p2-core-dark-320.png) / [狭幅失敗Light](handoff/screenshots/p2-core-light-error-320.png) | 幅320pxの設定・select・入力 |
| [長文Light390](handoff/screenshots/p2-core-light-long-390.png) / [長文Dark768](handoff/screenshots/p2-core-dark-long-768.png) | 長文の折返しと会話領域のfocus |
| [選択枠Dark](handoff/screenshots/channel-revision-dark.png) / [選択枠Light](handoff/screenshots/channel-revision-light.png) | 選択枠・未読バッジ・focus |
| [選択枠Light 768](handoff/screenshots/channel-revision-light-768.png) / [選択枠Dark 320](handoff/screenshots/channel-revision-dark-320.png) | 中間幅の失敗状態と狭幅の合計未読 |
| [区切り線Dark](handoff/screenshots/panel-dividers-dark-2026-09-19.png) / [区切り線Light](handoff/screenshots/panel-dividers-light-2026-09-19.png) / [区切り線狭幅](handoff/screenshots/panel-dividers-mobile-2026-09-19.png) | 接続部分とfocusの確認 |

## P2第2回・構造整理で追加したファイル

| ファイル | 内容 |
|---|---|
| [構造整理・実画面再確認の実施記録](handoff/refactoring-conventions-2026-12-24.md) | 共通UI/CSS規約の明文化、`strictTypeChecked` 導入、実画面再確認の記録 |
| [整理後Dark](handoff/screenshots/refactor-dark-desktop.png) / [整理後Light](handoff/screenshots/refactor-light-desktop.png) / [Dark focus](handoff/screenshots/refactor-dark-focus.png) / [Dark 320](handoff/screenshots/refactor-dark-320.png) | 構造整理時の両テーマ・Tabフォーカス・狭幅の実画面確認 |
| [P2第2回の実施記録](handoff/p2-round2-2026-12-24.md) | フォーカス回復、URL境界テスト追加、統合経路検証の結果と残件 |
| [押下Dark](handoff/screenshots/p2-active-dark-2026-12-24.png) / [押下Light](handoff/screenshots/p2-active-light-2026-12-24.png) | 1440×900のPrimaryボタン押下継続状態（4px輪郭・22%着色） |

## P3（ログ・グラフ）で追加したファイル

| ファイル | 内容 |
|---|---|
| [logsTypes.ts](src/features/logs/logsTypes.ts) / [logsContent.ts](src/features/logs/logsContent.ts) / [logsFixtures.ts](src/features/logs/logsFixtures.ts) | P3の型・表示文言・固定サンプルデータ（default / empty / long-content） |
| [logsState.ts](src/features/logs/logsState.ts) / [logsState.test.mjs](src/features/logs/logsState.test.mjs) | 検索・状態AND絞り込み・系列選択・Y軸スケール・要約・窓スライド・終端ラベル配置ロジックと11テスト |
| [SeriesChart.tsx](src/features/logs/SeriesChart/SeriesChart.tsx) / [SeriesChart.module.css](src/features/logs/SeriesChart/SeriesChart.module.css) | 3系列チェックボックス・SVG折れ線グラフ・要約・数表 |
| [LogFilter.tsx](src/features/logs/LogFilter/LogFilter.tsx) / [LogFilter.module.css](src/features/logs/LogFilter/LogFilter.module.css) | ログ検索・状態フィルター・条件リセット・件数内訳バー |
| [LogTable.tsx](src/features/logs/LogTable/LogTable.tsx) / [LogTable.module.css](src/features/logs/LogTable/LogTable.module.css) | ログ一覧表と空データ / 0件時の区別表示 |
| [LogsScreen.tsx](src/features/logs/LogsScreen/LogsScreen.tsx) / [LogsScreen.module.css](src/features/logs/LogsScreen/LogsScreen.module.css) | グラフパネルとログパネルの画面構成 |
| [P3の実施記録](handoff/p3-logs-2026-12-25.md) | P3実装・検証およびリファクタリング取り込み後の再検証記録 |
| [Dark default](handoff/screenshots/p3-logs-dark-default-2026-12-25.png) / [Light default](handoff/screenshots/p3-logs-light-default-2026-12-25.png) | 1440×900のDark通常・Light検索中 |
| [Dark empty](handoff/screenshots/p3-logs-dark-empty-2026-12-25.png) / [Dark long 320px](handoff/screenshots/p3-logs-dark-long-320-2026-12-25.png) | empty表示と幅320px長文折返し確認 |

## P4（自己紹介・作品表示）で追加したファイル

| ファイル | 内容 |
|---|---|
| [portfolioTypes.ts](src/features/portfolio/portfolioTypes.ts) / [portfolioContent.ts](src/features/portfolio/portfolioContent.ts) / [portfolioFixtures.ts](src/features/portfolio/portfolioFixtures.ts) | P4の型・表示文言・固定サンプルデータ（default / empty / long-content） |
| [portfolioState.ts](src/features/portfolio/portfolioState.ts) / [portfolioState.test.mjs](src/features/portfolio/portfolioState.test.mjs) | タグ収集・絞り込み・詳細開閉・安全なリンク解決と6テスト |
| [ProfileHero.tsx](src/features/portfolio/ProfileHero/ProfileHero.tsx) / [ProfileHero.module.css](src/features/portfolio/ProfileHero/ProfileHero.module.css) | 広い余白の紹介帯・主要リンク・活動サマリー |
| [WorkCard.tsx](src/features/portfolio/WorkCard/WorkCard.tsx) / [WorkCard.module.css](src/features/portfolio/WorkCard/WorkCard.module.css) | 四隅6pxの作品カード・インライン詳細・リンク準備中表示 |
| [WorksSection.tsx](src/features/portfolio/WorksSection/WorksSection.tsx) / [WorksSection.module.css](src/features/portfolio/WorksSection/WorksSection.module.css) | タグ絞り込み・空状態/0件表示・作品グリッド |
| [PortfolioScreen.tsx](src/features/portfolio/PortfolioScreen/PortfolioScreen.tsx) / [PortfolioScreen.module.css](src/features/portfolio/PortfolioScreen/PortfolioScreen.module.css) | 自己紹介と作品一覧の画面構成 |
| [P4の実施記録](handoff/p4-portfolio-2026-12-25.md) | P4実装・検証記録 |
| [Dark default](handoff/screenshots/p4-portfolio-dark-default-2026-12-25.png) / [Light default](handoff/screenshots/p4-portfolio-light-default-2026-12-25.png) | 1440×900のDark通常・Light絞り込み＆詳細展開 |
| [Dark empty](handoff/screenshots/p4-portfolio-dark-empty-2026-12-25.png) / [Dark long 320px](handoff/screenshots/p4-portfolio-dark-long-320-2026-12-25.png) | empty表示と幅320px長文折返し確認 |

## 括弧と光のライン（共通UI拡張）で追加したファイル

| ファイル | 内容 |
|---|---|
| [Bracket.tsx](src/ui/Bracket/Bracket.tsx) / [Bracket.module.css](src/ui/Bracket/Bracket.module.css) | 左右括弧の共通装飾部品 |
| [index.ts](src/ui/index.ts) | ライブラリ公開用エクスポート入口（12部品＋Props/Variant型） |
| [vite.lib.config.ts](vite.lib.config.ts) / [tsconfig.lib.json](tsconfig.lib.json) | ライブラリビルド・型定義出力設定（`dist-lib/`） |
| [finalize-lib-css.mjs](scripts/finalize-lib-css.mjs) | `tokens.css` / `base.css` / `components.css` の結合・配布CSS生成 |
| [check-design-kit.mjs](skills/nobu-design-kit/scripts/check-design-kit.mjs) / [check-design-kit.test.mjs](scripts/check-design-kit.test.mjs) | 外部依存ゼロのデザインガードレール機械検査CLI（`design-kit-check`）と単体テスト（12件） |
| [check-version.mjs](scripts/check-version.mjs) | パッケージ・スキル・ドキュメントのバージョン整合検査 |
| [manage-skill.mjs](scripts/manage-skill.mjs) / [manage-skill.test.mjs](scripts/manage-skill.test.mjs) | `nobu-design-kit` スキルの導入・更新・確認・削除CLI（`design-kit-skill`）とテスト（13件） |
| [nobu-design-kit SKILL.md](skills/nobu-design-kit/SKILL.md) / [components-api.md](skills/nobu-design-kit/references/components-api.md) / [tokens-cheatsheet.md](skills/nobu-design-kit/references/tokens-cheatsheet.md) / [consumer-agents-snippet.md](skills/nobu-design-kit/references/consumer-agents-snippet.md) | 他プロジェクト・AIハーネス向け利用スキルとAPI/トークン/導入ガイド |
| [Checkbox.tsx](src/ui/Checkbox/Checkbox.tsx) / [Checkbox.module.css](src/ui/Checkbox/Checkbox.module.css) | チェックボックス（`indeterminate`・`disabled` 対応） |
| [Radio.tsx](src/ui/Radio/Radio.tsx) / [Radio.module.css](src/ui/Radio/Radio.module.css) | ラジオボタン（行＋補助値の括弧囲み） |
| [Switch.tsx](src/ui/Switch/Switch.tsx) / [Switch.module.css](src/ui/Switch/Switch.module.css) | トグルスイッチ（`role="switch"`・`locked` 対応） |
| [Slider.tsx](src/ui/Slider/Slider.tsx) / [Slider.module.css](src/ui/Slider/Slider.module.css) | スライダー（5%刻み目盛り・縦線つまみ） |
| [Progress.tsx](src/ui/Progress/Progress.tsx) / [Progress.module.css](src/ui/Progress/Progress.module.css) | 進捗バー（先端ハイライト・完了状態対応） |
| [Select.tsx](src/ui/Select/Select.tsx) / [Select.module.css](src/ui/Select/Select.module.css) / [selectState.ts](src/ui/Select/selectState.ts) / [selectState.test.mjs](src/ui/Select/selectState.test.mjs) | 単一選択専用の軽量リストボックス部品（ポータル・上下反転・キーボード対応）とテスト（4件） |
| [ControlLab.tsx](src/preview/ControlLab/ControlLab.tsx) / [ControlLab.module.css](src/preview/ControlLab/ControlLab.module.css) | 部品一覧 `07 Controls` サウンド設定見本 |
| [実装記録](handoff/controls-bracket-2026-12-26.md) / [色の検査](handoff/contrast-controls-2026-12-26.md) | 実装・検証記録と240組のコントラスト検査結果 |
| [Dark](handoff/screenshots/controls-dark-2026-12-26.png) / [Light](handoff/screenshots/controls-light-2026-12-26.png) | 1440×900のDark・Light `07 Controls` |
| [Dark 320px](handoff/screenshots/controls-dark-320-2026-12-26.png) / [Logs Checkbox](handoff/screenshots/controls-logs-checkbox-2026-12-26.png) | 幅320px確認とP3 `SeriesChart` 適用確認 |

## テンプレート・文書監査・履歴アーカイブ（handoff）

| ファイル | 内容 |
|---|---|
| [handoff/implementation-report-template.md](handoff/implementation-report-template.md) | 実装後の検査・変更報告の空様式 |
| [handoff/docs-audit-2026-12-26.md](handoff/docs-audit-2026-12-26.md) | 文書整合性監査・履歴アーカイブ整理・`2a78cba` Button仕上げ同期の実施記録 |
| [アーカイブ索引](handoff/archive/README.md) | `handoff/archive/` 内の過去計画・中間記録・旧コントラスト表（29件）の一覧 |
| [handoff/archive/p2-plan.md](handoff/archive/p2-plan.md) | 完了済みのP2チャット実装前計画 |
| [handoff/archive/package-check.md](handoff/archive/package-check.md) / [handoff/archive/local-codex-first-task.md](handoff/archive/local-codex-first-task.md) | 初回引き渡し検査・初回タスク履歴 |
| [handoff/archive/preparation-report-2026-09-17.md](handoff/archive/preparation-report-2026-09-17.md) / [handoff/archive/token-preflight-2026-09-17.md](handoff/archive/token-preflight-2026-09-17.md) | 実装前点検・初期色90組の予備計算 |
| [handoff/archive/implementation-report-2026-09-17.md](handoff/archive/implementation-report-2026-09-17.md) / [handoff/archive/outline-revision-2026-09-17.md](handoff/archive/outline-revision-2026-09-17.md) / [handoff/archive/tint-revision-2026-09-17.md](handoff/archive/tint-revision-2026-09-17.md) | P0/P1初版・輪郭調整・半透明着色調整の履歴 |
| [handoff/archive/light-clarity-review-2026-09-17.md](handoff/archive/light-clarity-review-2026-09-17.md) / [handoff/archive/form-spacing-revision-2026-09-17.md](handoff/archive/form-spacing-revision-2026-09-17.md) | Light改善・フォーム四隅4px・間隔調整の履歴 |
| [handoff/archive/code-quality-review-2026-09-17.md](handoff/archive/code-quality-review-2026-09-17.md) / [handoff/archive/secondary-cleanup-2026-09-17.md](handoff/archive/secondary-cleanup-2026-09-17.md) | 品質レビュー・Secondary整理の履歴 |
| [handoff/archive/structure-review-2026-09-17.md](handoff/archive/structure-review-2026-09-17.md) / [handoff/archive/document-consistency-review-2026-09-17.md](handoff/archive/document-consistency-review-2026-09-17.md) / [handoff/archive/document-update-2026-09-17.md](handoff/archive/document-update-2026-09-17.md) | 構造再点検・文書整合性点検・T1–T3更新記録 |
| [handoff/archive/p2-planning-2026-09-17.md](handoff/archive/p2-planning-2026-09-17.md) / [handoff/archive/p2-core-2026-09-17.md](handoff/archive/p2-core-2026-09-17.md) / [handoff/archive/channel-revision-2026-09-17.md](handoff/archive/channel-revision-2026-09-17.md) | P2計画・P2第1回・チャンネル表示調整の履歴 |
| [handoff/archive/panel-dividers-2026-09-19.md](handoff/archive/panel-dividers-2026-09-19.md) / [handoff/archive/precommit-check-2026-09-20.md](handoff/archive/precommit-check-2026-09-20.md) / [handoff/archive/structure-fixes-2026-12-24.md](handoff/archive/structure-fixes-2026-12-24.md) | 区切り線接続・コミット前点検・S1/S2修正記録 |
| [handoff/archive/contrast-p1-2026-09-17.md](handoff/archive/contrast-p1-2026-09-17.md) / [handoff/archive/contrast-outline-2026-09-17.md](handoff/archive/contrast-outline-2026-09-17.md) / [handoff/archive/contrast-tint-2026-09-17.md](handoff/archive/contrast-tint-2026-09-17.md) / [handoff/archive/contrast-light-clarity-2026-09-17.md](handoff/archive/contrast-light-clarity-2026-09-17.md) | 過去コントラスト検査（70組 / 62組 / 176組 / 182組） |
| [handoff/archive/contrast-form-spacing-2026-09-17.md](handoff/archive/contrast-form-spacing-2026-09-17.md) / [handoff/archive/contrast-secondary-cleanup-2026-09-17.md](handoff/archive/contrast-secondary-cleanup-2026-09-17.md) / [handoff/archive/contrast-channel-revision-2026-09-17.md](handoff/archive/contrast-channel-revision-2026-09-17.md) / [handoff/archive/contrast-p3-2026-12-25.md](handoff/archive/contrast-p3-2026-12-25.md) | 過去コントラスト検査（182組 / 188組 / 200組 / 218組） |

SHA256SUMSは初回引き渡し時点の22ファイルを対象とする履歴で、今回更新しません。goal imageとその後のレポート・実装は対象外です。初回ZIPはdesign-kit-dev/から始まる相対パスで構成されていました。現在の作業フォルダーについてZIPの再作成・再検査はしていません。テキストの文字コードはUTF-8です。
