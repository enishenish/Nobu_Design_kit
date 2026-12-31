# ローカルで起動する手順

アプリ **v0.2.0** / デザイン仕様 **v0.3**。P0–P4、共通括弧UI部品（`07 Controls`）、およびライブラリ配布・スキル管理CLIを実装済みです。既存資料を保持してViteを取り込み、package-lock.jsonを生成しています。通常の起動でテンプレートを生成し直す必要はありません。

## 1. fnmの環境を使う

README.mdとpackage.jsonがあるディレクトリを開き、fnmが有効なターミナルで実行します。Nodeを直接インストールせず、既存のfnmで管理します。

```powershell
fnm use
node --version
npm --version
```

採用値はNode **24.21.0**、npm **12.0.2**です。.node-version、package.jsonのengines / packageManager、package-lock.jsonへ反映しています。

P0実装時はfnm **1.39.0**を使用しました。当時のPowerShellプロファイルに設定された管理先は `%USERPROFILE%\.fnm`、選択されたNodeはその `node-versions\v24.21.0\installation` 配下でした。これはP0時点の環境記録です。P2でもNode 24.21.0を使い、コマンド環境の既定Nodeと異なる場合は既存のfnm管理先を確認して対象の版を明示します。システムのPATHやプロファイルを書き換える必要はありません。

fnmが見つからない場合は、未導入と決めつけて再インストールせず、利用中のシェルと既存のプロファイルを確認してください。対象Nodeが未導入の環境では、fnmを使って.node-versionの版を用意します。

## 2. 依存を再現して起動する

```powershell
npm ci
npm run dev
```

初回の依存取得にはネットワークが必要です。モックアプリ自体は外部API・認証・外部フォントを使いません。npm ciは既存のnode_modulesを置き換えます。通常の再起動のたびに実行する必要はありません。

サーバーは `127.0.0.1` に限定しています。`npm run dev` の既定ポートは `5173`（`http://127.0.0.1:5173/`）ですが、使用中の場合はViteが別ポートへフォールバックします。実際の端末出力のURLを正として、ポート部分を合わせて開いてください。

- 部品一覧: `http://127.0.0.1:5173/?theme=dark#components`
- チャット（通常・ダーク）: `http://127.0.0.1:5173/?theme=dark&scenario=default&channel=design#chat`
- チャット（初期失敗・ライト）: `http://127.0.0.1:5173/?theme=light&scenario=send-error&channel=design#chat`
- ログ・グラフ: `http://127.0.0.1:5173/?theme=dark&scenario=default#logs`
- プロフィール・作品: `http://127.0.0.1:5173/?theme=dark&scenario=default#portfolio`

ビルド版は `npm run build` の後に `npm run preview` を実行し、出力されたURL（既定は `http://127.0.0.1:4173/`、使用中時は別ポート）を使います。

## 3. 検査とビルド

```powershell
npm run typecheck
npm run lint
npm run test:chat
npm run test:logs
npm run test:portfolio
npm run check:contrast
npm run check:design-kit
npm run check:version
npm run test:guardrails
npm run test:skill
npm run test:select
npm run build
npm run build:lib
npm run preview
```

| コマンド | 責務 |
|---|---|
| npm run dev | Vite開発サーバー |
| npm run typecheck | `tsc -b && tsc -p tsconfig.lib.json --noEmit` でアプリ・Vite設定・ライブラリ型定義を検査 |
| npm run lint | ESLint（`typescript-eslint` `strictTypeChecked`・依存境界ルール含む）。警告も失敗扱い |
| npm run test:chat | Node標準 `node:test` でチャット状態・モック17件とURL境界8件（計25件）を検査。追加ライブラリ不要 |
| npm run test:logs | Node標準 `node:test` でログ検索・絞り込み・グラフ状態11件を検査 |
| npm run test:portfolio | Node標準 `node:test` でタグ絞り込み・詳細開閉・安全リンク解決6件を検査 |
| npm run test:guardrails | Node標準 `node:test` で `design-kit-check` CLI・利用先E2E・`dist-lib` SSR スモーク・ガードレール回帰テスト12件を検査（`npm run build:lib` および `node_modules` が必要） |
| npm run check:contrast | CSSから色・参照トークン・opacityを読み、Secondary・合成色・変更不可フィールド・未読バッジ・P3グラフ3系列・D40括弧UIを含む現在の240組を検査 |
| npm run check:contrast -- --report handoff/contrast-new.md | 上記の検査と指定した新規ファイルへの保存。既存ファイルは上書きせず失敗する。引数なしではファイルを生成しない |
| npm run check:design-kit | `design-kit-check` CLIを `--self` モードで本リポジトリ `src/` に実行 |
| npm run check:version | `package.json`・`package-lock.json`・`check-design-kit.mjs`（`TOOL_VERSION`）・`SKILL.md`・`CHANGELOG.md`・`README.md` のバージョン整合を検査 |
| npm run test:skill | `manage-skill` CLI（install / update / status / uninstall）のライフサイクル・安全性テスト13件を検査 |
| npm run test:select | `Select` 部品の選択・キーボード探索・タイプアヘッド・上下反転配置テスト4件を検査 |
| npm run skill:install / skill:update / skill:status / skill:uninstall | `nobu-design-kit` スキルの配置・更新・状態確認・安全削除（`-- --agent <agy|claude|codex|all>` / `-- --global` / `-- --project <dir>` / `-- --target <dir>` / `-- --copy` / `-- --link` / `-- --force` / `-- --json` / `-- --version` / `-- --help`、`$DESIGN_KIT_SKILL_HOME` 対応） |
| npm run build | typecheck成功後にViteでdistを生成 |
| npm run build:lib | Viteライブラリビルド・`.d.ts`生成・`dist-lib/styles.css` 等を生成 |
| npm run prepare | パッケージ化・Git URL 導入時に `npm run build:lib` を自動実行 |
| npm run preview | distのローカル確認用サーバー |

P0/P1初版時に別の空ディレクトリへソースと設定をコピーし、ロックと取得済みキャッシュから `npm ci --offline --no-audit --no-fund`、続いてbuildが成功しました。これは当時の依存展開の確認で、P2での再実施結果ではありません。[初版の記録](../handoff/archive/implementation-report-2026-09-17.md) と [P2第1回の記録](../handoff/archive/p2-core-2026-09-17.md) を区別してください。

## 4. 初期取り込みの履歴

公式react-tsテンプレートを空の `.work/vite-seed` に生成して比較しました。既存のREADME / AGENTS / docs / 参考画像をテンプレートで置き換えていません。生成時のテンプレートはOxlintを使用していましたが、本プロジェクトの指定に合わせてESLintを構成しました。変更理由と版は [判断記録](decisions.md) にあります。

.gitignoreはnode_modules、dist、dist-lib、.work、ローカル環境ファイル等を除外します。package-lock.json、設定、ソース、資料、検証画像は追跡対象です。初版は06aaec1にコミット済みです。リモートへpushはしていません。SHA256SUMSは初回資料の履歴として保持しています。

## うまく起動できない場合

| 状況 | 確認すること |
|---|---|
| package.jsonがない | 実装前の資料を開いていないか、現在の作業ディレクトリを確認 |
| npm / fnmが見つからない | シェルの初期化とfnmの選択先を確認。別のNodeを追加インストールしない |
| npm ciが失敗する | lockとpackage.jsonの整合、Node/npm、ネットワーク・キャッシュ。lockを安易に削除しない |
| 画面が開かない | dev / previewが稼働中か、出力されたポートか。previewの前にbuildを実行 |
| 指定した画面のURLで部品一覧が表示される | 有効なハッシュは `#components` / `#chat` / `#logs` / `#portfolio`。未知のハッシュは説明付きで `#components` へフォールバックする |
| 色やフォントが参考画像と違う | visual-referenceの採用範囲、OS書体、テーマURL、tokensを確認 |
| 方針が引き継がれない | AGENTS.md、README、docs/plan.md、最新の実施記録を読む |
