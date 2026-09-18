# パネル・ボタンの輪郭調整

## 対象

- 日付: 2026-09-17 / アプリv0.1.0 / デザインv0.3の追加指定
- 範囲: 初版コミット、パネル・カードの四隅、枠内タイトル、透明な非対称カットのボタン
- 基準コミット: `06aaec1`。見た目の調整はレビュー用の作業ツリー差分として保持。pushなし
- 環境: Windows 10.0.26200 / x64、fnm管理Node 24.21.0 / npm 12.0.2、Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2
- ブラウザー: Codex内蔵ブラウザー。正確なエンジン版・UI上の拡大率は取得できず。既存の検証環境を使用

## 変更

パネル・カードは四隅6px、ボタンは左上4px・右下12pxの45度カットに変更しました。タイトルは枠内上部に区切り線付きの帯として配置しています。タイトル配置の任意質問を提示し、回答前はこの配置で進めました。

ボタンは透明な面と通常2pxの輪郭へ変更。hoverは3px、押下は4pxを内側へ描き、ボタンの寸法を変えません。主操作オレンジ・副操作中立・危険操作赤の役割は維持。装飾だけを切り抜き、文字・操作領域・青緑の外側focusを切りません。

未使用の状態面トークンを削除し、検査を現在の62組へ更新しました。初版70組のレポート・画像は履歴として保持。仕様・受入条件・判断D26・進捗も更新しました。依存の追加やP2の実装はありません。

## コマンド

| コマンド | 結果 |
|---|---|
| git add / git commit（初版） | 成功。06aaec1。package-lock.jsonも追跡済み |
| npm run typecheck | PASS / exit 0 |
| npm run lint | PASS / exit 0 |
| npm run build | PASS / exit 0。型検査を含む |
| npm run check:contrast -- --report | PASS / exit 0。62/62組合格。[全結果](contrast-outline-2026-09-17.md) |
| npm ci | 今回は再実行なし。依存・lockに変更なし。初版のクリーン展開結果を継承 |

## 受入確認

最終buildを `http://127.0.0.1:4173/?theme=dark#components` とlightで表示。書体スタック・初版の操作検査は [初版記録](implementation-report-2026-09-17.md) を参照してください。

| ID | 操作・確認 | 結果 |
|---|---|---|
| B02 | lockをGitへ登録 | PASS。既存のci成功と合わせて残件を解消 |
| B03/B04 | 型・lint・build、preview表示 | PASS |
| U01/U03 | 四隅、タイトル帯、非対称ボタンを両テーマで目視 | PASS。入力は長方形を維持 |
| U02 | 通常・hoverの透明な内部、役割色、2px/3px枠 | 一部PASS。computed styleでも透明とhover 3pxを確認。押し続けた4px状態は未確認 |
| U04/U06/X07 | Tabで主操作へ、Enter保存、Spaceで副操作、dangerからTab | PASS。2px+offset 2pxのfocusに欠けなし。disabled/busyを飛ばして長いボタンへ移動。保存中→成功も確認 |
| U05 | 枠内タイトルへの変更後の入力・ラベル・説明 | DOM/画面を確認。Fieldの実装・関連付けは変更なし |
| U07 | ページ・基本面・上位面に対する文字と枠 | PASS、62組。通常/hover/押下で前景・背景色は同じ |
| U08 | 装飾、長い日英ラベル | PASS。発光・多重フレーム・背景装飾なし |
| X05 | 1440×900と320×844は両テーマ、768×1024はLight、390×844はDark | PASS。タイトルと長いボタンの折返し、入力欄を確認。横はみ出しなし |
| X06 | 200%ブラウザー拡大 | 未確認。既存の内蔵ブラウザー操作では倍率変更を検証できず。320px検査とは区別 |
| X08/X09 | forced colors / reduced motionの環境切替、読み上げ | 未確認。forced colorsの標準輪郭とfocusは実装済み |
| P2以降 | チャット、ログ、作品表示 | 対象外 |

## 実画面

すべてpreview / 内蔵ブラウザー、明示的なtheme指定。スクロール位置はボタンを中心にしています。

| 画像 | 条件 |
|---|---|
| [Dark desktop](screenshots/outline-dark-desktop.png) | 1440×900 CSS px、パネル・タイトル帯・透明ボタン |
| [Light desktop](screenshots/outline-light-desktop.png) | 1440×900 CSS px、透明ボタン・hover |
| [Dark 320](screenshots/outline-dark-320.png) | 320×844 CSS px、長いラベルとfocus |
| [Light 320](screenshots/outline-light-320.png) | 320×844 CSS px、長いラベルとfocus |

## 未確認と次の範囲

押下状態は通常ブラウザーで各ボタンを押したまま比較します。200%はブラウザーUIで倍率を設定し、タイトル・入力・長いラベルを最下部まで確認します。forced colorsで枠・focusが判別できること、読み上げでタイトルと入力・状態が伝わることも確認が必要です。初版から残る保存失敗・OSテーマの動的切替・補助ブラウザーの検査も引き続き未実施です。

今回の見た目を確認後、次の実装範囲はP2のチャットです。実機IMEと重要な状態遷移をその段階で検査します。
