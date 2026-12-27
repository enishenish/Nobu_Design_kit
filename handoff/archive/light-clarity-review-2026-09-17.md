# カット整合点検・Lightの識別改善

## 対象

- 日付: 2026-09-17 / アプリv0.1.0 / design v0.3の追加指定
- 範囲: 切り欠きの種類と仕様整合の点検、Lightの主操作色、変更不可フィールドの識別改善
- Git: 初版06aaec1以降の調整差分。今回commit / pushなし
- 環境: Windows 10.0.26200 x64、Node 24.21.0 / npm 12.0.2 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2
- ブラウザー: Codex内蔵ブラウザー。正確なエンジン版・ブラウザーUIの拡大率は未取得

## 変更と点検結果

外形の切り欠きは次の3種類です。src/styles/tokens.css、Button / PanelのCSS、AGENTS.md、design.md、tokens.md、components.md、acceptance.mdを照合しました。

| 対象 | カット量 | 整合 |
|---|---|---|
| ボタン左上 | 4px | 文書・実装一致 |
| パネル・カード四隅 | 6px | 文書・実装一致。独立カード機能はP4で未実装 |
| ボタン右下 | 12px | 文書・実装一致 |
| 入力・select・textarea | なし | 文書・実装一致 |

4 / 6 / 12pxは、ユーザーの定性的な形状指定を実装時に具体化した値です。旧仕様の8pxは現在使わず、以前提案したフォーム用2〜3pxも未実装です。内側の線幅補正は別の外形バリエーションではありません。統一感の懸念を受け、2〜3pxの提案は取り下げ、小4px・大12pxの2段階への整理を推奨します。この点検ではカット量を変更していません。

LightでColor systemの面色 #FF9B4Fに対し、主ボタンの文字・輪郭が #96500Bで茶色に見える問題を修正しました。輪郭を #C76312、文字を本文色 #202A35へ分離し、面の元色・透過率は維持します。Color systemに面・輪郭・文字の見本を併記しました。Darkの主ボタンの配色は維持しています。

Fieldはdisabled属性に応じて、専用の中立面、破線、ラベル内の鍵付き「変更不可」を表示します。部品一覧には「システムが設定するIDです。この画面では変更できません。」という説明を加え、aria-describedbyで接続しました。ネイティブdisabledの操作抑止は維持しています。

変更先はtokens.css、Button.module.css、Field.tsx / Field.module.css、ComponentGallery.tsx / ComponentGallery.module.css、check-contrast.mjsと関連文書です。新しい依存やカット寸法は追加していません。判断はD28に記録しました。

## コマンド・確認結果

| コマンド | 結果 |
|---|---|
| npm run typecheck（build内） | PASS / exit 0 |
| npm run lint | PASS / exit 0 |
| npm run build | PASS / exit 0 |
| npm run check:contrast -- --report | PASS / exit 0。合成色・変更不可フィールドを含む182組。[全結果](contrast-light-clarity-2026-09-17.md) |
| npm ci | 今回再実行なし。依存・lockに変更なし |
| npm run preview | 既存のビルド配信を使用。http://127.0.0.1:4173/ |

資料・ソース・画像78ファイル、Markdownのローカルリンク189件を検査してリンク切れ0件。git diff --checkも成功しました。検証タブのwarn / errorログは0件で、表示用プレビューはLightで再読み込みしました。

通常文字4.5:1、必要な輪郭3:1を検査しています。Lightの輪郭は最も濃い押下面との組み合わせでも3.085:1、変更不可の値は専用面上で4.901:1です。無効な部品はWCAGのコントラスト要件で例外ですが、このフィールドにはプロジェクトの読みやすさの目標を適用しました。[文字の基準](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)、[非テキストの基準](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

## 受入確認

| 受入ID | URL・操作・環境 | 結果 | 証拠・理由 |
|---|---|---|---|
| B03 | typecheck / lint / build | PASS | 上記コマンド成功 |
| U01 / U02 | ?theme=light#components と ?theme=dark#components、1440×900 | 変更範囲PASS | 主ボタンと用途別見本が一致。focusで着色が8%から16%へ変化。押し続けた視覚検査は未確認 |
| U03 | tokens.cssとButton / Panelを文書に照合 | PASS | 4 / 6 / 12px一致。今回寸法を変えていない |
| U04 / X07 | LightでリセットからTab、メッセージからTab | 変更範囲PASS | 主ボタンの2px青緑focusが欠けずに表示。変更不可入力を飛ばしてパネル内の操作へ移動 |
| U05 / U06 | 変更不可入力の表示・DOM・Tab移動 | PASS | disabled=true、関連ラベルに変更不可、hint接続、専用面と破線を確認 |
| U07 | 両テーマ、配置先3面、各着色状態 | PASS | 182組合格。無効フィールドはプロジェクト基準 |
| X05 | 両テーマ1440×900 / 320×900 | 変更範囲PASS | 狭幅でも鍵付き表示・説明・入力が欠けない。文書幅と表示幅一致、ページ横あふれなし。今回768/390は再実行なし |
| X06 | 200%ブラウザー拡大 | 未確認 | 下記の実機手順で確認が必要 |
| X08 / X09 | 支援設定・スクリーンリーダー | 未確認 | 下記参照 |

## 実画面

| 画像 | テーマ・状態 | viewport | ブラウザー・書体 |
|---|---|---|---|
| [Light改善](../screenshots/light-clarity-desktop.png) | Light、通常の主ボタンと変更不可入力 | 1440×900 CSS px | Codex内蔵、OS標準sans-serif |
| [Dark確認](../screenshots/light-clarity-dark.png) | Dark、変更不可入力 | 1440×900 CSS px | 同上 |
| [Light狭幅](../screenshots/light-clarity-320.png) | Light、メッセージのfocusと変更不可表示 | 320×900 CSS px | 同上 |

ブラウザーUIの倍率は取得できていません。上記はviewport寸法の検証であり、200%拡大の代替ではありません。Dark狭幅も実画面で確認しましたが、追加画像は保存していません。

## 未確認・次の範囲

- 200%拡大: ブラウザーUIから倍率を200%に設定し、両テーマで用途別色見本・主ボタン・変更不可バッジ・説明の欠けや重なりがないことを確認します。利用可能なUIから倍率を確認できず、今回合格にしていません。
- 押し続けた実画面: 主ボタンをポインターで押したまま22%の面と4px枠を比較します。数値検査と通常のクリックだけで視覚検査合格にはしていません。
- forced colors / reduced motion: 実機設定で有効にし、入力識別・バッジ・focusが残ること、着色遷移が止まることを確認します。
- スクリーンリーダー: 変更不可の入力名・状態・説明を読み上げ、鍵アイコンが重複して読まれないことを実機で確認します。
- 補助ブラウザー、保存失敗、OSテーマ切替、P2の実機IMEなどは従来の残件を維持します。[初版の実施記録](implementation-report-2026-09-17.md)
- 次はカットを小4px・大12pxへ整理するかを検討し、P1の実機確認を補います。P2以降は別の依頼範囲です。
