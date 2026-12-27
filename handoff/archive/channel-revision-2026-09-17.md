# チャンネルの選択・区切り・未読表示の調整

## 対象

- 日付: 2026-09-17 / design v0.3
- 依頼: 選択チャンネルをボタン風に囲む、チャンネルと本文を分ける、左見出しの下線、未読表示の強調。
- 通知の範囲: ユーザーの確認回答に従い「未読ありの見た目」に限定。受信イベント・デモボタンは追加しない。
- Git基点: `4f4d7de`にP2第1回の未コミット変更を保持した作業ツリー。今回もcommit / pushなし。
- OS / CPU: Windows NT 10.0.26200.0 / AMD64。
- Node / npm / Vite / React / TypeScript: 24.21.0 / 12.0.2 / 8.3.0 / 19.2.8 / 6.0.2。
- ブラウザー: Codex内蔵Chromium系。製品版番号は未取得。CSS書体はSegoe UI / Yu Gothic UI等、実際の文字単位のfallbackは未取得。

## 変更

- [ChannelList](../../src/features/chat/ChannelList/ChannelList.tsx)は共通Buttonを使い、選択中をprimaryのカット付き枠に変更。左上4px・右下12px、通常2px、半透明面と独立したfocusを共用する。選択切替でbuttonを置き換えずfocusを保つ。
- [Button](../../src/ui/Button/Button.tsx)にappearance=quietを追加。未選択の通常時は輪郭・面を隠し、hover・focus・押下で既存のSecondary表現を出す。既存のButtonはoutlinedのまま。
- 左の「チャンネル」見出しへ中立色の下線、本文との間へ中立色の単線を追加。狭幅では上下の区切りに変える。[ChannelListのCSS](../../src/features/chat/ChannelList/ChannelList.module.css) / [配置](../../src/features/chat/ChatScreen/ChatScreen.module.css)
- 未読は `› 未読 2 ‹` のバッジ、件数は太字の等幅数字。背景と記号はSecondary基調、文字は本文色。色だけでなく文言・形・数字で示し、括弧記号だけを読み上げから外す。
- 狭幅の標準selectは維持し、その上に合計未読数を表示する。開いたチャンネルの未読は0になり、全件読んだらバッジを消す。バッジの消去で行が縮まない最小高さを確保。
- [tokens.css](../../src/styles/tokens.css)へunreadの面・記号・文字という3つの参照トークンを追加。新しいHEXなし。面は既存の16%着色を使用する。
- [色検査](../../scripts/check-contrast.mjs)にバッジ文字と選択項目の補助文字12組を追加。未選択項目のhover/pressed着色に重なるバッジ面も合成して検査する。

## 確認結果

| コマンド | 結果 | 補足 |
|---|---|---|
| npm ci | 今回未実施 | 依存・lock変更なし |
| npm run typecheck | PASS / 0 | |
| npm run lint | PASS / 0 | 警告0 |
| npm run test:chat | PASS / 0 | 既存20/20。表示変更だけのテスト追加なし |
| npm run check:contrast -- --report handoff/contrast-channel-revision-2026-09-17.md | PASS / 0 | [200/200組](contrast-channel-revision-2026-09-17.md)。既存188＋追加12。装飾記号・区切りは対象外 |
| npm run build | PASS / 0 | |
| dev / preview | 表示確認 | `http://127.0.0.1:5174/` / `http://127.0.0.1:4174/` |
| 文書と索引、git diff --check | PASS / 0 | 同梱132ファイルと相対リンク |

| 受入ID | URL・操作・環境 | 結果・根拠 |
|---|---|---|
| U01–U04 / U08 | `?theme=dark&scenario=default&channel=design#chat`、Lightへ変更 | PASS（今回の変更範囲）。選択枠・角・下線・縦区切りを両テーマで確認。focusが外側へ見える |
| U07 | 実CSSから合成色を再計算 | PASS、200組。通常・hover/focus・pressedのバッジ文字と選択項目の補助文字を追加 |
| C01 | generalの未読2→Enterで選択、releaseも選択 | PASS。選択枠が移り、各バッジが消える。mobile合計は3→1→非表示 |
| C10 | designに下書き→generalへ移動→テーマ変更→designへ戻る | PASS。下書きを維持 |
| X04 | reset | PASS。chatのままdesignを選択し、general=2 / release=1に戻る |
| X05 | 1440×1000、768×1024、320×844 CSS px | PASS（今回の表示）。両テーマ、通常/失敗、狭幅selectを確認。幅320でページscrollWidth=305、横はみ出しなし。1440×900・390×844の今回再検査は未実施 |
| X07 | generalへEnter→Tabでdesign→Enter。狭幅select→Tabで会話 | PASS。選択でfocusを失わず、未選択にも明瞭なfocus。名前から装飾記号を除き、未読件数は残る |
| X06 | ブラウザー200%拡大 | 未確認。内蔵環境の拡大ショートカットで倍率変更を確認できなかった。幅320を200%の代わりにしない |
| C05 / X08 / X09 | 実機IME、reduced motion / forced colors、スクリーンリーダー | 今回未確認。自動操作・AXの検査を実機合格へ置き換えない |

## 実画面

すべて上記ブラウザー・書体、通常表示、200%未確認。viewport撮影。以前のP2画像は上書きせず保持した。

| 画像 | テーマ・シナリオ | viewport |
|---|---|---|
| [Dark](../screenshots/channel-revision-dark.png) | default / design選択、general未読2・release未読1 | 1440×1000 |
| [Light](../screenshots/channel-revision-light.png) | default / design選択とキーボードfocus | 1440×1000 |
| [Light 768](../screenshots/channel-revision-light-768.png) | send-error / design選択、未読あり | 768×1024 |
| [Dark 320](../screenshots/channel-revision-dark-320.png) | default / 合計未読3、会話focus | 320×844 |

## 未確認・次の範囲

判断をD33として[decisions.md](../../docs/decisions.md)へ記録した。P2第2回のURL・履歴全経路と実機確認は引き続き残る。[第1回の残件と手順](p2-core-2026-09-17.md)を参照。

今回の形状変更は、実ブラウザー200%で両テーマの選択枠・未読・selectを確認し、OSのforced colorsで選択/未読/focusの識別を、読み上げでチャンネル名と件数を確認する。必要な環境が使える時点で結果を追記する。
