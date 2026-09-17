# ローカルで開始する手順

この資料を受け取った時点ではアプリ未実装です。以下のコマンドは、ローカルで実装を開始するときの手順です。この引き継ぎ作業では実行していません。

## 1. 作業フォルダーを準備する

ZIPを展開し、README.mdとAGENTS.mdが直下にあるdesign-kit-devを作業フォルダーにします。フォルダー名は変更してもかまいません。既存リポジトリへ移す場合は、既存のAGENTS.mdやREADMEを置換せず、内容を確認して統合します。

ローカルのCodexでそのフォルダーを作業対象として開きます。Codex CLIをすでに使っている場合は、ターミナルでそのフォルダーへ移動してcodexを起動できます。依頼文でファイル名を明示する方法は [公式のCodex作業例](https://learn.chatgpt.com/docs/prompting) を参照してください。未導入の場合は利用するCLI/IDEの公式セットアップを先に済ませます。

ローカルでも上位フォルダーや個人設定のAGENTS指示が適用されることがあります。プロジェクト直下のこの資料だけを読む前提で衝突を無視しないでください。[OpenAI: AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)

## 2. 環境確認（P0）

ローカルのCodexへ [初回タスク](../handoff/local-codex-first-task.md) を渡してから、次を確認します。

```sh
node --version
npm --version
git --version
```

採用時点で保守されているNode.jsのLTSを起点に、Viteとreact-tsテンプレートの必要条件を公式資料で照合してください。本資料では未確認のパッチ版を固定しません。決定した実バージョンをREADMEへ記録し、必要に応じて.node-version等とpackage.jsonのenginesへ反映します。OS/CPUも記録します。[Vite Getting Started](https://vite.dev/guide/)

初回のnpm取得にはネットワークが必要です。インストール済みの依存とローカルデータで動かすモック自体は、外部APIを必要としません。
nodeのバージョン管理にはfnmを使用します。nodeを直接インストールするような行為は実施しないでください。

## 3. 資料を壊さずViteを導入する（P0）

このフォルダーは空ではありません。既存資料のあるディレクトリでテンプレートの削除・上書きオプションを選ばないでください。

安全な初期案は、親フォルダーに移り、存在しない一時名でreact-tsテンプレートを生成する方法です。次は名前の例であり、同名フォルダーが存在する場合は別名にします。

```sh
npm create vite@latest design-kit-vite-staging -- --template react-ts
```

生成したファイルを比較し、必要なVite/React/TypeScript/ESLintの設定と起動ファイルをdesign-kit-devへ取り込みます。生成物のREADMEでこのREADMEを置き換えません。一時フォルダーの.gitやnode_modulesはコピーしません。react-tsの依存・設定が将来変わっていたら、不要な追加機能をそのまま持ち込まず理由を記録します。

`.gitignore`はP0で用意し、node_modules、dist、検査用一時物、ローカル環境ファイルを除外します。package-lock.jsonは追跡対象です。仕様、画像、必要なソースは追跡します。

初回のみpackage.jsonを確定してからnpm installを実行し、package-lock.jsonを作成・記録します。以後の再現にはnpm ciを使います。npm ciはロックファイルを必要とし、package.jsonとの不一致を自動で書き換えて解決するコマンドではありません。[npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/)

## 4. 用意するスクリプト

| コマンド | 定義する責務 |
|---|---|
| npm run dev | Vite開発サーバー |
| npm run typecheck | アプリと設定を含むTypeScript検査。設定に合うtsc -b等 |
| npm run lint | ESLint |
| npm run build | 型検査を含む構成かを明示し、Viteの本番ビルドを生成 |
| npm run preview | ビルドした内容をローカル確認 |

型検査の対象を把握し、Viteが変換できたことだけを型検査の成功としません。追加のtestスクリプトは有効なテストを導入したときに用意します。

## 5. 起動と確認（P0/P1実装後）

```sh
npm ci
npm run typecheck
npm run lint
npm run build
npm run dev
```

表示されたローカルURLをブラウザーで開き、`/?theme=dark#components` と `/?theme=light#components` を確認します。ポートは端末出力を正とし、5173だと決めつけません。devサーバーはローカル利用を起点にし、公開用の設定は追加しません。

初回インストール直後はnpm ciを毎回重ねて実行する必要はありません。B02の再現確認はクリーンな作業コピー等で行い、実施条件を記録します。

P2でチャットを実装した後は、`/?theme=dark&scenario=send-error&channel=design#chat` 等で状態を確認できます。今すぐ開ける完成アプリのURLではありません。

## 6. Gitで継続する

新規フォルダーならローカルでGit管理を開始し、引き継ぎ資料と各段階の実装を小さく区切って記録します。外部のGitリポジトリは必須ではありません。

初回は「handoff資料」、次に「P0基盤」「P1部品一覧」のように差分を分けると、設計と実装の変更を追いやすくなります。リモート作成やpushは、この資料を用意しただけで実施されたものではありません。

## うまく開始できない場合

| 状況 | 確認すること |
|---|---|
| package.jsonがない | この一式は実装前の資料。P0で基盤を作る |
| npm ciが失敗する | ロックファイルの有無・整合、Node/npm版。まず原因を確認し、lockを安易に削除しない |
| 色やフォントが画像と違う | 画像は参考。tokens/designの仕様、OS書体、テーマURLを先に確認 |
| ローカルCodexが方針を知らない | 作業フォルダーとAGENTS.mdの位置、上位指示、初回タスクの読み込みを確認 |
| 前のCSS/画像が見つからない | source-status.mdの初期提案で開始。原本との同一性は主張しない |
