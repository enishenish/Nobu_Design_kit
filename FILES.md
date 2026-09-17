# 同梱ファイル一覧

Design v0.3 / handoff-01 / 2026-09-17

現在は資料・ソース・設定・検証画像の全61ファイルです。.git、node_modules、dist、.work等の生成物を除きます。初回引き渡しは23ファイル、goal image追加後は24ファイル、実装準備時は26ファイルでした。P0/P1初版で実装・設定と検証記録を追加しています。

## 資料と参考画像

| ファイル | 内容 |
|---|---|
| [AGENTS.md](AGENTS.md) | エージェントの作業規約 |
| [FILES.md](FILES.md) | 全同梱ファイルの一覧 |
| [README.md](README.md) | 入口・読む順序・現在地 |
| [SHA256SUMS](SHA256SUMS) | 引き渡し時点の各ファイルのハッシュ |
| [docs/acceptance.md](docs/acceptance.md) | 45項目の受入条件 |
| [docs/architecture.md](docs/architecture.md) | 配置・依存・責務 |
| [docs/components.md](docs/components.md) | 共通部品の最小契約 |
| [docs/decisions.md](docs/decisions.md) | 判断とその理由 |
| [docs/design.md](docs/design.md) | v0.3のデザイン規則 |
| [docs/fixtures.md](docs/fixtures.md) | 固定データとシナリオ |
| [docs/interactions.md](docs/interactions.md) | チャットと各用途の動作 |
| [docs/local-setup.md](docs/local-setup.md) | ローカル開始・安全な初期化・コマンド |
| [docs/plan.md](docs/plan.md) | 実装順序・進捗・保留事項 |
| [docs/preview.md](docs/preview.md) | 確認用画面・URL・テーマ・リセット |
| [docs/source-status.md](docs/source-status.md) | 原本の有無・継承と提案の区別 |
| [docs/sources.md](docs/sources.md) | 公式資料と参照した要点 |
| [docs/tokens.md](docs/tokens.md) | トークンの意味とP1採用値 |
| [docs/visual-reference.md](docs/visual-reference.md) | 参考画像の用途・観察した差分 |
| [handoff/implementation-report-template.md](handoff/implementation-report-template.md) | 実装後の検査・変更報告の空様式 |
| [handoff/local-codex-first-task.md](handoff/local-codex-first-task.md) | 実施済みのP0/P1初回依頼文の履歴 |
| [handoff/package-check.md](handoff/package-check.md) | 今回の引き渡し検査記録 |
| [handoff/preparation-report-2026-09-17.md](handoff/preparation-report-2026-09-17.md) | 資料・画像・環境・Skillの実装前点検 |
| [handoff/token-preflight-2026-09-17.md](handoff/token-preflight-2026-09-17.md) | 初期色90組の予備計算・基準未達 |
| [references/image-generation-prompt.txt](references/image-generation-prompt.txt) | 新規生成画像のプロンプト全文 |
| [references/images/goal-concept.png](references/images/goal-concept.png) | 最終イメージ画像 |
| [references/images/chat-themes-v0.3-concept.png](references/images/chat-themes-v0.3-concept.png) | 新規生成したライト/ダークの参考画像 |

## P0/P1で追加したファイル

同じ行に並べたTSXとCSS Moduleも、それぞれ1ファイルとして数えています。

| ファイル | 内容 |
|---|---|
| [.gitignore](.gitignore) / [.node-version](.node-version) | 生成物除外、fnmのNode指定 |
| [package.json](package.json) / [package-lock.json](package-lock.json) | スクリプト、依存、再現用ロック |
| [index.html](index.html) | HTML入口 |
| [vite.config.ts](vite.config.ts) / [eslint.config.js](eslint.config.js) | ViteとESLintの設定 |
| [tsconfig.json](tsconfig.json) / [tsconfig.app.json](tsconfig.app.json) / [tsconfig.node.json](tsconfig.node.json) | TypeScript検査対象とコンパイラー設定 |
| [src/main.tsx](src/main.tsx) | React起動と共通CSSの取り込み |
| [App.tsx](src/app/App.tsx) / [App.module.css](src/app/App.module.css) | 画面とテーマ・設定UI |
| [previewState.ts](src/app/previewState.ts) | URL・保存設定・OSテーマの読み取り |
| [tokens.css](src/styles/tokens.css) / [base.css](src/styles/base.css) | 共有トークン、リセット、文字・フォーカス |
| [ComponentGallery.tsx](src/preview/ComponentGallery/ComponentGallery.tsx) / [ComponentGallery.module.css](src/preview/ComponentGallery/ComponentGallery.module.css) | 部品一覧・入力・保存デモ |
| [Button.tsx](src/ui/Button/Button.tsx) / [Button.module.css](src/ui/Button/Button.module.css) | 主・副・危険操作とbusy |
| [Panel.tsx](src/ui/Panel/Panel.tsx) / [Panel.module.css](src/ui/Panel/Panel.module.css) | カット付きの情報面 |
| [Field.tsx](src/ui/Field/Field.tsx) / [Field.module.css](src/ui/Field/Field.module.css) | 標準入力と説明・エラー関連付け |
| [Status.tsx](src/ui/Status/Status.tsx) / [Status.module.css](src/ui/Status/Status.module.css) | 記号・文言を持つ状態表示 |
| [check-contrast.mjs](scripts/check-contrast.mjs) | CSSトークンから70組を検査 |
| [初版の実施記録](handoff/implementation-report-2026-09-17.md) / [色の検査結果](handoff/contrast-p1-2026-09-17.md) | 変更、コマンド、受入結果、未確認と次の範囲 |
| [Dark desktop](handoff/screenshots/p1-dark-desktop.png) / [Light desktop](handoff/screenshots/p1-light-desktop.png) | 1440×900 CSS pxの初版 |
| [Dark components](handoff/screenshots/p1-dark-components.png) / [Dark 768](handoff/screenshots/p1-dark-768-buttons.png) | ボタン・入力・パネルとフォーカス |
| [Dark 320](handoff/screenshots/p1-dark-320-top.png) / [Light 320](handoff/screenshots/p1-light-320-buttons.png) | 幅320 CSS pxの初版 |

SHA256SUMSは初回引き渡し時点の22ファイルを対象とする履歴で、今回更新しません。goal imageとその後のレポート・実装は対象外です。初回ZIPはdesign-kit-dev/から始まる相対パスで構成されていました。現在の作業フォルダーについてZIPの再作成・再検査はしていません。テキストの文字コードはUTF-8です。
