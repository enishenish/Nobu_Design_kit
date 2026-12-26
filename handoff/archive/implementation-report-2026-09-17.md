# P0/P1 初版の実施記録

## 対象

- 日付: 2026-09-17
- 依頼範囲: 資料点検で合意した変更の取り込み、P0（開発基盤）・P1（共通UI / 部品一覧）の初版構成
- アプリ: v0.1.0 / デザイン仕様: v0.3
- Git: 作業ツリーに変更を作成。ステージング・commit・pushは未実施
- OS / CPU: Windows、OSビルド10.0.26200 / x64
- 環境: fnm 1.39.0 / Node 24.21.0 / npm 12.0.2 / Vite 8.3.0 / React・React DOM 19.2.8 / TypeScript 6.0.2 / ESLint 10.10.0
- ブラウザー: Codex内蔵ブラウザー。エンジンの正確な版は操作APIから取得できず未記録。補助ブラウザーは未実施

## 変更内容

公式react-tsテンプレートを別の空ディレクトリへ生成して比較し、既存資料を保持してVite / React / TypeScript / ESLint / CSS Modulesを構成しました。実行時の直接依存はreactとreact-domだけです。lock、fnmのバージョン指定、起動・検査コマンドを追加しました。

Button / Panel / Field / Statusと部品一覧を実装。goal imageに近い青系の暗い面、オレンジの主操作、長方形の入力、小さな右下カットを使用しています。色・余白・書体はsrc/styles/tokens.cssに集約しました。primary面と文字、danger状態面を分離し、コントラストの問題を修正しています。

標準selectでテーマを切り替え、URL・保存設定・OS設定の順に適用します。入力中のテーマ変更では内容を保持。リセットは入力・600msの保存デモ・保留タイマーを初期化します。未実装画面や不正URLは説明付きで部品一覧へフォールバックします。P2以降の機能は実装していません。

ブラウザー検査で幅390pxのテーマラベル折返しと、入力エラー解消後の縦位置を修正しました。README、計画、トークン、判断記録、開始手順へ結果を反映しています。

## コマンド

| コマンド | 結果 / exit code | 補足 |
|---|---|---|
| npm install | PASS / 0 | 初回lock生成。160 packages、監査結果0 vulnerabilities |
| npm ci --offline --no-audit --no-fund | PASS / 0 | 別の空ディレクトリ `.work/clean-install` にソース・設定・lockをコピー。取得済み `.work/npm-cache` を使用。コピー先のbuildも成功 |
| npm run typecheck | PASS / 0 | アプリとVite設定をtsc -bで検査 |
| npm run lint | PASS / 0 | 最終コードで再実行。警告0 |
| npm run check:contrast | PASS / 0 | CSSから読む70組すべて合格 |
| npm run check:contrast -- --report | PASS / 0 | [色の全結果](contrast-p1-2026-09-17.md) を生成 |
| npm run build | PASS / 0 | 型検査とVite。29 modules、CSS 16.50kB / JS 206.59kB（gzip 3.65 / 65.49kB） |
| npm run dev -- --port 5173 --strictPort | 起動・表示PASS | `http://127.0.0.1:5173/?theme=dark#components` |
| npm run preview -- --port 4173 --strictPort | 起動・表示PASS | `http://127.0.0.1:4173/?theme=dark#components`。最終buildを表示 |
| npm ls --depth=0 | PASS / 0 | 採用依存と版を確認 |
| 資料リンク・差分検査 | PASS / 0 | ローカルリンク128件にリンク切れなし。管理対象61ファイル、git diff --check成功。参考画像とSHA256SUMSに変更なし |

別コピーのnpm ciはネットワークなしの依存再現確認です。新しいマシンでネットワークから全依存を取得する検査とは区別します。通常の作業ディレクトリでは初回installに続いて不要なciを繰り返していません。

## 受入確認

以下のURLは特記がなければdevの `/?theme=dark#components` と `/?theme=light#components`。最後にpreviewでも表示・操作を確認しました。「未確認（一部PASS）」は項目全体の完了を意味しません。

| 受入ID | URL・操作順・環境 | 結果 | 証拠・理由 |
|---|---|---|---|
| B01 | fnmの選択先・版・README・起動手順 | PASS | 上記の版を実コマンドで取得し固定 |
| B02 | 別の空ディレクトリでnpm ci → build | 未確認（一部PASS） | lock作成とクリーン展開はPASS。lockはgitignore対象外だが、Gitへの登録は未実施 |
| B03 | typecheck / lint / build | PASS | いずれもexit 0 |
| B04 | 5173 dev / 4173 previewを開く | PASS | 両方で部品一覧表示、previewで保存デモ。console warn / errorなし |
| B05 | package.json、ソース、CSSを確認 | PASS | 実行時直接依存react/react-dom。外部フォント・API呼出しなし |
| B06 | テンプレートを別ディレクトリへ生成、差分確認 | PASS | README / AGENTS / docsと参考画像を保持。SHA256SUMSは履歴のまま |
| U01 | 全6セクションを両テーマで表示・スクロール | PASS | Button / Panel / Field / Statusを表示 |
| U02 | 両テーマの通常、クリック後のhover、600ms保存 | 未確認（一部PASS） | 主操作オレンジ・副操作中立・状態の文言を確認。primary hover #FFAC70、danger hoverはDark #382632 / Light #FFF0F2。押し続けた実画面は未確認 |
| U03 | ボタン4px / パネル8px、入力欄、斜辺を目視 | PASS | 1px輪郭。装飾だけをカットし、入力は長方形 |
| U04 | Tabで設定 → ボタン → 入力 → パネル内操作 | PASS | disabled / busyを飛ばす。外側2px・offset 2pxの青緑フォーカスに欠けなし |
| U05 | 表示名・プロジェクト名・メッセージのラベル、DOM確認 | PASS | label / id、hint / errorとaria-describedby、aria-invalidを確認。プロジェクト名入力でエラー解除 |
| U06 | 保存クリック、Tab巡回、disabled / busyの状態 | PASS | ネイティブdisabled、処理中aria-busy、600ms後に成功表示。静的busy例も操作対象外 |
| U07 | npm run check:contrast | PASS | primary通常/hover/押下文字、danger状態面、必要な輪郭・focusを含む70組。[全結果](contrast-p1-2026-09-17.md) |
| U08 | 両テーマと日英・長いラベルを目視 | PASS | 中立の単線、発光・縦レール・多重枠・都市背景なし。本文に装飾的な字間なし |
| X01 | URL直開き → reload → 別URL → back / forward | PASS（P1範囲） | テーマと説明表示がURLに対応。画面は部品一覧、シナリオは標準のみ |
| X02 | `/?theme=invalid&scenario=long-content&channel=design#chat` | PASS | 4種類の説明を表示。リセットでtheme維持、#components・scenario=default・channel除去 |
| X03 | UIでLight保存 → URLでDark → themeなしURL、入力してテーマ変更 | 未確認（一部PASS） | URL優先、URL直開きが保存設定を上書きしないこと、入力保持を確認。保存失敗の実行・OSの動的テーマ変更は未確認 |
| X04 | 日英入力後リセット、保存処理中にリセット | PASS | 固定初期値へ戻りtheme維持。後から古い成功文言が出ない |
| X05 | 1440×900 / 768×1024 / 390×844 / 320×844 CSS px | PASS | 1440/768/320は両テーマ、390はDark。長いボタン・日英テキスト・入力を確認。documentの横幅は画面内、はみ出す要素なし |
| X06 | 200%ブラウザー拡大 | 未確認 | 内蔵ブラウザーのCtrl+plus試行でviewport等に変化なし。倍率を確認できず、320pxの検査で代用しない |
| X07 | Tab、Enter、Space、native selectと入力 | PASS（P1範囲） | 副操作をSpace、長いボタンをEnterで操作。状態は記号・文言でも表示 |
| X08 | reduced motion / forced colors | 未確認 | CSSの対応あり。現在の操作APIでは環境切替を実施できず、実画面未確認 |
| X09 | スクリーンリーダー | 未確認 | DOM/AXのラベル・状態は確認したが、実際の読み上げを実施していない |
| C01–C14 / L01–L05 / P01–P03 | P2以降 | 対象外 | チャット・ログ・作品表示は未実装。実機IMEも未実施 |

## 実画面

参考画像は上書きせず、実装のスクリーンショットをhandoff/screenshotsへ保存しました。内蔵ブラウザーの標準表示で撮影し、ブラウザーUI上の倍率数値は取得できていません。DPRは1.5を観測しています。viewportはCSS pxで、PNGの画素数と同一とは限りません。

CSSの書体スタックはSegoe UI / Yu Gothic UI / Hiragino Kaku Gothic ProN / Meiryo / sans-serif、等幅はCascadia Code / Consolas / SFMono-Regular / monospaceです。グリフごとの実際のfallback書体までは計測していません。

| 画像 | テーマ・状態 | viewport | URL・ブラウザー |
|---|---|---|---|
| [Dark desktop](../screenshots/p1-dark-desktop.png) | Dark・標準・上部 | 1440×900 | preview / 内蔵ブラウザー |
| [Light desktop](../screenshots/p1-light-desktop.png) | Light・標準・上部 | 1440×900 | preview / 内蔵ブラウザー |
| [Dark components](../screenshots/p1-dark-components.png) | Dark・ボタン/入力/パネル/状態 | 1440×900 | preview / 内蔵ブラウザー |
| [Dark 768](../screenshots/p1-dark-768-buttons.png) | Dark・キーボードフォーカス | 768×1024 | dev / 内蔵ブラウザー |
| [Dark 320](../screenshots/p1-dark-320-top.png) | Dark・狭幅の上部 | 320×844 | dev / 内蔵ブラウザー |
| [Light 320](../screenshots/p1-light-320-buttons.png) | Light・狭幅のボタン | 320×844 | dev / 内蔵ブラウザー |

## 判断と残件

判断は [D20–D25](../../docs/decisions.md) に記録しました。初版を確認するためのSkill追加は不要でした。将来、反復するブラウザー検証が増えた時点でPlaywrightを再検討します。

未確認項目を補う際はpreviewを起動して次を実施します。

1. 通常ブラウザーで両テーマを開き、主・副・dangerボタンを押し続け、通常/hover/押下を比較する。キーボードフォーカスも欠けないことを確認する。
2. ブラウザーUIで200%を明示的に設定し、最上部から最下部まで移動する。入力・長いラベル・設定欄に重なりや切り捨てがなく、操作できることを確認する。
3. reduced motionとforced colorsをOSまたは開発者ツールで有効にし、色変化が停止すること、枠・入力・focusが識別できることを確認する。設定は確認後に戻す。
4. 保存を禁止したブラウザー環境でテーマ選択し、保存失敗の説明が出ても選択したテーマと操作が維持されることを確認する。system選択でOSテーマを切り替え、画面が追従することを確認する。
5. 利用可能なスクリーンリーダーで、ラベル・入力エラー・保存中/成功・リセット通知を確認する。別エンジンのブラウザーでも主要操作とレイアウトを確認し、版を記録する。
6. Gitへ成果物を登録する時点でpackage-lock.jsonも含める。現在は作業ツリーのみで、commitやリモート公開はしていない。

次の実装範囲はP2です。固定チャンネル・メッセージ・未読、下書き、Enter改行 / Ctrl・Cmd+Enter送信、600ms送信と失敗・再試行、チャンネル間の状態保持、リセット時の遅延結果破棄を実装します。実機IMEを含むC01–C14の検査を実施し、壊れると困る状態遷移に絞って自動テストを検討します。
