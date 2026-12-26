# 実装準備レポート

## 対象

- 日付: 2026-09-17
- 依頼範囲: 全資料の読解、goal imageとの整合点検、実装準備、Skill候補の確認。アプリ実装とSkillのインストールは含めない。
- デザイン版: v0.3 / handoff-01に、今回確認した見た目の優先順位を追記。
- 開始時Git commit: `194b78d`（initial commit）。開始時に未コミット変更なし。
- OS / CPU: Windows、OS報告値 `Microsoft Windows 10.0.26200` / X64。
- Node / npm: fnm配下の既存環境は24.21.0 / 11.19.0。現在のPATH上のNodeは24.19.0。Vite / React / TypeScriptは未導入。
- ブラウザー: アプリ未実装のため、今回の動作確認には未使用。

## 全体像

3用途で同じデザイン規則を使う、単一のVite + React + TypeScriptアプリです。P0で開発基盤とトークン、P1でButton / Panel / Field / Statusと部品一覧、P2でチャット、P3でログ・小規模SVGグラフ、P4でプロフィール・作品へ展開します。

実行時の直接依存はreact / react-dom、スタイルはCSS Modules。app / previewがfeatureを組み立て、featureがuiを使います。共有値は実装後のtokens.cssへ集約します。各用途に同一の画面枠を強制せず、データはfeature内の固定値と再現可能なモックで扱います。外部API・認証・AI返信・メッセージの永続化は初期対象外です。

チャットの二重送信防止、失敗時の本文保持、同じ操作IDでの再試行、チャンネル単位の状態、リセット後の古い完了の無効化は、文書間で概ね整合しています。URLの画面・テーマ・シナリオ・チャンネルと、テーマ変更時に入力を保持する方針も揃っています。P2の主要な状態遷移は受入ID C01–C14へ対応しており、P0/P1から順に実装できる構成です。

## 変更内容・点検結果

| 点検項目 | 見つかった差・意味 | 対応・現在地 |
|---|---|---|
| 見た目の目標 | AGENTSとvisual-referenceはgoal imageを目標とする一方、README・初回タスクは控えめなチャット比較と文書優先だけを案内 | ユーザーに確認し、goal imageの配色・ボタンのハイライトを目標に統一 |
| 主操作 | goal imageはオレンジの輪郭と面が特徴。文書は通常輪郭型と中立hover面が起点 | design / components / tokens / U02へ、オレンジ系の面のハイライトを反映。HEXはP1で決定 |
| 装飾・フォーカス | goal imageには発光、縦レール、多重枠、都市、複数角のカット、オレンジの入力フォーカスがある | 採用範囲を明示。過剰な装飾を省き、4/8px右下カット、長方形入力、青緑フォーカスを維持 |
| 画像内の機能 | 添付、Agents、スライダー等が見えるが、文書の実装対象には含まれない | 画像を根拠にP0–P4の範囲を増やさないと明記 |
| 画像の出所 | goal imageが存在するのに、「旧画像はない」だけの説明が残る | 追加済みgoal image、今回生成されたチャット比較、未入手の旧原本を区別 |
| 色の初期値 | 90候補中、Darkのdanger文字／pressed-neutralだけが4.5:1未達 | 3.9069:1を記録。この組み合わせを採用せず、P1で代替を検証する条件を追加 |
| ファイル一覧 | 実ファイル24件に対して23件と記載。decisionsへのリンクに`:w`が混入 | リンク修正。今回のレポート2件を含む26件へ更新 |
| 引き渡し検査 | SHA256SUMSはgoal image追加前の22件が対象 | 履歴として維持。過去のZIP・検査結果と今回の再点検を区別 |
| 開発環境 | fnm配下のNode/npmは実行できるが、現在のターミナルのPATHでは別のNodeが優先される | P0の最初にfnm・PATHを揃える。Nodeの追加インストールやグローバル設定変更は実施せず |

判断変更は [D17–D19](../../docs/decisions.md) に記録しました。今回の見た目の選択はユーザー回答に基づきます。新しいHEXや最終レイアウトまで確定したという意味ではありません。

## コマンド・静的検査

| コマンド・検査 | 結果 | 補足 |
|---|---|---|
| `git status --short` | 開始時は差分なし | 今回の差分は資料のみ |
| `node --version` | v24.19.0、終了0 | Codex同梱ランタイムを参照 |
| fnm配下の`node.exe --version` | v24.21.0、終了0 | 既存インストールを絶対パスで実行 |
| 同ディレクトリの`npm.cmd --version` | 11.19.0、終了0 | npm自体の起動確認のみ |
| `Get-Command fnm,npm,npx`相当の存在確認 | 現在のPATHでは未解決 | 未インストールとは断定しない |
| `python --version` / `git --version` | 3.12.10 / 2.54.0.windows.1 | 資料点検に使用 |
| skill-installerの`list-skills.py --format json` | 終了0、公式curated一覧取得 | 候補を調査。インストールなし |
| 相対リンク・受入ID・ファイル一覧 | 最終点検結果は下記 | Python標準ライブラリで確認 |
| 初期色の予備計算 | 90組中89組が基準を満たし、1組が未達 | [計算対象・値・方法](token-preflight-2026-09-17.md) |
| `npm ci` | 未実施・今回対象外 | package.json / lock未作成 |
| `npm run typecheck` / `lint` / `build` | 未実施・今回対象外 | 準備のみの依頼。検査を通すためだけにアプリ基盤を先行作成しない |
| `npm run dev` / `preview` | 未実施・今回対象外 | アプリ未実装、実URLなし |

fnm配下の検出先は `%APPDATA%\fnm\node-versions\v24.21.0\installation`。PATH上のNodeは `%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe` でした。fnm実行ファイルの所在・シェル初期化は未確定です。

Vite公式の開始条件を確認し、Node 24系を候補にできます。ただし、採用するVite・react-tsテンプレートの実際の依存とenginesの検査はP0で行います。[Vite Getting Started](https://vite.dev/guide/)

開始時の資料検査は24ファイル、相対リンク58件中1件切れ、受入ID45件・重複0。SHA256SUMSの22件中18件が一致し、AGENTS.md / FILES.md / docs/local-setup.md / docs/visual-reference.mdは開始時点ですでに移行時ハッシュと異なりました。開始時Git差分はないため、今回の編集による差ではありません。現在の資料と元スナップショットの相違として記録し、破損とは断定しません。

最終点検: 相対リンク71件・参照先欠落0、FILES.mdと実ファイルの26件が一致、受入ID45件・重複0、UTF-8読取とコードフェンス対応を確認。`git diff --check`は終了0でした。Gitの改行変換予告は出ましたが、空白エラーはありませんでした。

## 受入確認

| 受入ID | 結果 | 理由・次の検査 |
|---|---|---|
| B01–B06 | 今回対象外、P0は未完了 | 環境の予備調査のみ。依存確定、npm ci、起動、検査は未実施 |
| U01–U08 | 今回対象外、P1は未完了 | 仕様の整合と色の予備計算のみ。U07の実画面合格とは扱わない |
| C01–C14 / L01–L05 / P01–P03 | 今回対象外 | 後続段階の仕様照合のみ |
| X01–X09 | 今回対象外 | 動作するアプリがなく、URL・表示・支援技術の検査は未実施 |

## 画像の確認

| 画像 | 確認した内容 | 限界 |
|---|---|---|
| [goal image](../../references/images/goal-concept.png)、1448×1086 | 両テーマと3用途、配色、ボタン、装飾、カット、文字組み | 参考PNG。実装のスクリーンショットではない |
| [チャット比較](../../references/images/chat-themes-v0.3-concept.png)、1774×887 | 本文の枠・余白、テーマの配置、入力と主操作 | ラベル、フォーカス、hover、狭幅、失敗状態は検査できない |

画像自体と生成時のプロンプトは変更していません。実装の比較画像はP1で別名保存し、URL・テーマ・viewport・倍率・ブラウザー版・フォントを記録します。

## Skillの候補

追加Skillは開始の必須条件ではありません。現在のセッションにはブラウザー操作ツール、imagegen、skill-creator、skill-installer、OpenAI Docs等が利用可能です。Skillは作業手順であり、アプリの実行時依存とは別です。[公式のSkill説明](https://learn.chatgpt.com/docs/build-skills)

公式 `openai/skills` のcurated一覧を取得し、次の候補のSKILL.md本文を確認しました。installerのinstalled表示は個人Skillディレクトリの検出なので、このセッションに提供済みのOpenAI Docs / PDF等を「使えない」とは判断しません。

| 候補 | 推奨時点 | このプロジェクトでの用途・導入条件 |
|---|---|---|
| [playwright](https://github.com/openai/skills/blob/main/skills/.curated/playwright/SKILL.md) | 追加候補の第一位。P1の反復検証時 | ブラウザー実操作、テーマ・狭幅・URL遷移、スクリーンショットの反復確認。npxと同梱Bashラッパーの実行経路、ブラウザー準備を先に確認。アプリの実行時依存へ混ぜない |
| [screenshot](https://github.com/openai/skills/blob/main/skills/.curated/screenshot/SKILL.md) | 必要になったとき | Windows用PowerShellヘルパーがある。ブラウザー外の表示やOS側の証拠が必要なときの補助。スクリーンショットだけでIMEやスクリーンリーダーを検証済みにはできない |
| [gh-fix-ci](https://github.com/openai/skills/blob/main/skills/.curated/gh-fix-ci/SKILL.md) / [gh-address-comments](https://github.com/openai/skills/blob/main/skills/.curated/gh-address-comments/SKILL.md) | GitHub Actions・PR運用を始めた後 | CI失敗調査・レビュー対応。ghの認証等が前提で、現在のローカル準備には不要 |
| [playwright-interactive](https://github.com/openai/skills/blob/main/skills/.curated/playwright-interactive/SKILL.md) | 現環境では保留 | 専用js_repl等を要求し、現版にはsandbox無効化を前提とする記述もある。今の環境にそのまま合うとは判断せず、既存ブラウザー操作かCLI版を先に使う |

imagegenは新しい作品サンプル等が必要になったときに使えますが、今回の参照画像を作り直す必要はありません。専用の「Design Kit確認Skill」はP1の検証手順が安定してから、既存docsを参照する短い手順として検討できます。現段階でデザイン規則をSkillへ複製すると二重管理になるため作成していません。

Figmaの原本、Notion仕様、公開先等を使う前提はないため、それらの連携・デプロイSkillは今は追加しません。今回SkillのインストールやCodex設定変更は行っていません。

## 未確認・残件と次の範囲

1. P0の最初に既存fnmの所在・シェル初期化を確認し、node/npmの実行経路を揃える。採用版・engines・ロックファイルを記録する。
2. 別の空ディレクトリでreact-tsを生成・比較し、必要なファイルだけを取り込む。既存資料を保持して型検査・lint・build・dev・previewを整備する。
3. P0/P1で、不正theme値のfallbackと部品一覧の入力リセット範囲を明文化する。既存のURL優先順位・テーマ変更時の状態保持を維持する。
4. P1で両テーマのprimaryの通常・hover・押下面と文字、danger押下色を決める。goal imageと比較し、全状態のコントラストを確認する。
5. 部品一覧を1440×900 / 768×1024 / 390×844 / 幅320 CSS pxで確認し、別途200%拡大、キーボード、reduced motion、forced colors、利用可能なスクリーンリーダーを確認する。ブラウザー差分も未確認。
6. P2のIMEはWindowsの実際の日本語IMEで変換確定・変換中Ctrl/Cmd+Enterを確認する。自動イベント発火を合格の代用にしない。

次の実装範囲はP0/P1です。見た目の大きな優先順位は確認済みで、旧CSS/JSON原本や追加Skillがなくても着手できる資料に整理しました。P2以降、正式名称、配布書体、実プロフィール、外部API、公開は後続範囲です。
