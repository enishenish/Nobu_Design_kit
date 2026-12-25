# ローカルで起動する手順

P0/P1とP2第1回のチャット基本画面を実装済みです。既存資料を保持してViteを取り込み、package-lock.jsonを生成しています。通常の起動でテンプレートを生成し直す必要はありません。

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

サーバーは127.0.0.1に限定しています。P2第1回の開発サーバーは5173が使用中のため5174です。使用中のポートによって変わるため、実際の端末出力を正とします。

- 開発版チャット: `http://127.0.0.1:5174/?theme=dark&scenario=default&channel=design#chat`
- 初期失敗・ライト: `http://127.0.0.1:5174/?theme=light&scenario=send-error&channel=design#chat`
- 部品一覧: `http://127.0.0.1:5174/?theme=dark#components`

ビルド版は`npm run build`の後に`npm run preview`を実行し、その出力URLを使います。P2第1回は4173が使用中のため`http://127.0.0.1:4174/`で表示と送信を確認しました。P0/P1で確認した5173 / 4173は当時の履歴です。

## 3. 検査とビルド

```powershell
npm run typecheck
npm run lint
npm run test:chat
npm run check:contrast
npm run build
npm run preview
```

| コマンド | 責務 |
|---|---|
| npm run dev | Vite開発サーバー |
| npm run typecheck | tsc -bでアプリ・Vite設定を検査 |
| npm run lint | ESLint（typescript-eslint strictTypeChecked 含む）。警告も失敗扱い |
| npm run test:chat | Node標準node:testで状態・モック17件とURL6件を検査。TypeScriptを直接読み、追加ライブラリは不要 |
| npm run check:contrast | CSSから色・参照トークン・opacityを読み、Secondary・合成色・変更不可フィールド・未読バッジを含む現在の200組を検査 |
| npm run check:contrast -- --report handoff/contrast-new.md | 上記の検査と指定した新規ファイルへの保存。既存ファイルは上書きせず失敗する。引数なしではファイルを生成しない |
| npm run build | typecheck成功後にViteでdistを生成 |
| npm run preview | distのローカル確認用サーバー |

P0/P1初版時に別の空ディレクトリへソースと設定をコピーし、ロックと取得済みキャッシュから `npm ci --offline --no-audit --no-fund`、続いてbuildが成功しました。これは当時の依存展開の確認で、P2での再実施結果ではありません。[初版の記録](../handoff/implementation-report-2026-09-17.md) と [P2第1回の記録](../handoff/p2-core-2026-09-17.md) を区別してください。

## 4. 初期取り込みの履歴

公式react-tsテンプレートを空の `.work/vite-seed` に生成して比較しました。既存のREADME / AGENTS / docs / 参考画像をテンプレートで置き換えていません。生成時のテンプレートはOxlintを使用していましたが、本プロジェクトの指定に合わせてESLintを構成しました。変更理由と版は [判断記録](decisions.md) にあります。

.gitignoreはnode_modules、dist、.work、ローカル環境ファイル等を除外します。package-lock.json、設定、ソース、資料、検証画像は追跡対象です。初版は06aaec1にコミット済みです。リモートへpushはしていません。SHA256SUMSは初回資料の履歴として保持しています。

## うまく起動できない場合

| 状況 | 確認すること |
|---|---|
| package.jsonがない | 実装前の資料を開いていないか、現在の作業ディレクトリを確認 |
| npm / fnmが見つからない | シェルの初期化とfnmの選択先を確認。別のNodeを追加インストールしない |
| npm ciが失敗する | lockとpackage.jsonの整合、Node/npm、ネットワーク・キャッシュ。lockを安易に削除しない |
| 画面が開かない | dev / previewが稼働中か、出力されたポートか。previewの前にbuildを実行 |
| chatのURLで部品一覧が表示される | P2第1回を含むソース・起動先か、ハッシュが#chatかを確認。logs / portfolioは未実装のため説明付きで部品一覧を表示 |
| 色やフォントが参考画像と違う | visual-referenceの採用範囲、OS書体、テーマURL、tokensを確認 |
| 方針が引き継がれない | AGENTS.md、README、docs/plan.md、最新の実施記録を読む |
