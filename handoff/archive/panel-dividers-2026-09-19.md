# チャット内部の区切り線を外枠へ接続

## 対象

- 日付: 2026-09-19 / design v0.3。依頼は追加した区切り線を枠までつなぎ、通常Panelと揃えること。
- Git基点: `4f4d7de`と既存の未コミット変更を保持。commit / pushなし。
- 環境: Windows / AMD64。Node 24.21.0 / npm 12.0.2 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2。
- ブラウザー: Codex内蔵Chromium系、版番号未取得。CSS書体はSegoe UI / Yu Gothic UI等、文字別fallbackは未取得。

## 変更内容

- [ChatScreenの配置](../../src/features/chat/ChatScreen/ChatScreen.module.css)をPanelの内側全面へ広げ、本文の余白は列側に保持。縦区切りを外枠まで延ばした。
- [ChannelList](../../src/features/chat/ChannelList/ChannelList.module.css)と本文見出しの下線を左右の枠・区切りまで延ばした。狭幅の上下区切りも同じ扱い。
- 既存の共有トークン`--panel-padding`を参照。Panel共通実装、色、未読・送信の状態処理は変更なし。

## コマンド

| コマンド | 結果 / exit code | 補足 |
|---|---|---|
| npm ci | 未実施 | 依存変更なし |
| npm run typecheck | PASS / 0 | |
| npm run lint | PASS / 0 | |
| npm run build | PASS / 0 | |
| npm run preview -- --port 4174 | 起動確認 | http://127.0.0.1:4174/ |
| npm run dev | 未実施 | previewで検査 |
| 状態テスト・色検査 | 今回再実施なし | CSS配置のみ。以前の結果は前回記録を参照 |

## 受入確認

確認URL: `http://127.0.0.1:4174/?theme=dark&scenario=default&channel=design#chat`。テーマは設定から切替。

| 受入ID | 操作・環境 | 結果 | 証拠・限定 |
|---|---|---|---|
| U03 | Dark / Light、1280×720と320×900 | 変更範囲PASS | 左右見出し・列間の区切りが枠へ接続。本文の余白を維持 |
| U04 / X07 | generalからTabでdesign、狭幅selectからTabで会話領域 | 変更範囲PASS | 外側focusの欠けなし。主要操作全経路の再検査ではない |
| X05 | 上記2幅、両テーマ | 変更範囲PASS | 狭幅で上下区切りに切替。DOM測定で1280/320とも横overflowなし。全指定幅の再検査ではない |
| X06 / X08 / X09 | 200%拡大・支援環境 | 未確認 | 今回はviewport変更のみ、倍率変更の代用としない |

## 実画面

| 画像 | テーマ・シナリオ | viewport・倍率 | ブラウザー・書体 |
|---|---|---|---|
| [Dark](../screenshots/panel-dividers-dark-2026-09-19.png) | Dark / 標準 | 1280×720、倍率未操作 | 上記環境 |
| [Light](../screenshots/panel-dividers-light-2026-09-19.png) | Light / 標準、focus | 1280×720、倍率未操作 | 上記環境 |
| [狭幅](../screenshots/panel-dividers-mobile-2026-09-19.png) | Light / 標準、会話focus | 320×900、倍率未操作 | 上記環境 |

## 判断と残件

- D34: 内部の線はPanelの外枠へつなぐ。内容の余白と装飾線の範囲を分離。
- 200%はブラウザー倍率を200%にして操作・欠けを確認する。実機IME・スクリーンリーダー・他ブラウザーは今回未使用で未確認。
- 次はP2第2回の統合・実機受入。具体的な残件と手順は[第1回記録](p2-core-2026-09-17.md)を継続する。
