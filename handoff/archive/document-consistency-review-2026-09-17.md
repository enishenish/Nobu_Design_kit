# 実装を基準にした文書整合性の点検

後続の依頼でT1–T3の文書を更新しました。[更新の実施記録](document-update-2026-09-17.md) を参照してください。以下は更新前の点検記録で、行番号・未実施の記述は点検時点のものです。

## 対象

- 日付: 2026-09-17 / アプリv0.1.0 / design v0.3 / P0・P1
- 基準: 現在のsrc、package.json、設定、色検査スクリプト。未コミットの調整も含む
- 照合先: README、AGENTS、FILES、docsの現行仕様・計画・判断記録。handoffの過去の検査結果は履歴として扱う
- Git: 初版06aaec1以降の作業ツリー。今回commit / pushなし
- 環境: Windows x64、Node 24.21.0 / npm 12.0.2 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2

## 変更と結論

今回は照合と記録のみです。実装・設定・既存の仕様本文は変更せず、この記録と進捗・索引を更新しました。

現在の色・形・ボタン状態・フォーム・部品構成・依存は、文書の主要な指定と一致しています。更新が必要なのは主に、実装前の説明と、現在の実装・将来案・過去の記録の区別です。

## 文書側の指摘

### T1: 固定データ仕様に「ソースコードを含まない」と残っている

[fixtures.md](../../docs/fixtures.md) の3行は、引き継ぎ一式にソースコードを含めないと説明しています。現在はP0/P1が実装済みで、[galleryContent.ts](../../src/preview/ComponentGallery/galleryContent.ts) に初期入力・配色・結果表示・状態見本があります。

この文書はP2–P4で使う固定データの計画と明示し、P1のデータ配置を案内するのが実装に合います。「実在ユーザーのデータを含めない」という方針はそのまま維持できます。

### T2: リセットの説明で、現在の実装と将来案の適用範囲が曖昧

[interactions.md](../../docs/interactions.md) の「保存とリセット」は、現在の画面・シナリオを維持すると説明しています。現行P1の [App.tsx](../../src/app/App.tsx) はリセット時にreplacePreviewUrl(preference, true)を呼び、[previewState.ts](../../src/app/previewState.ts) は#components / scenario=defaultへ正規化し、channelを除去します。themeは維持します。

通常のcomponents / defaultでは差は見えませんが、例えば `/?theme=dark&scenario=empty&channel=design#chat` からリセットすると、元の画面・シナリオは維持されません。[preview.md](../../docs/preview.md) の「P0/P1で確定した境界」は、この実装と一致しています。

interactions.mdの同一シナリオ維持をP2以降の計画として区切り、現在のP1はpreview.mdの正規化動作と明示すれば、両方を矛盾なく残せます。preview.mdのchat / logs / portfolioのシナリオ表も、未実装の計画と表の近くに明示すると読み違いを減らせます。将来仕様を現行実装に合わせて削除する必要はありません。

### T3: 古い検査・画像を「最新」「現在」と案内する箇所がある

- [source-status.md](../../docs/source-status.md) の45・47行は、188組のSecondary整理と、それ以前の182組のフォーム整理の両方を「最新記録」と案内しています。49行ではさらに古い透明ボタンの画像を「現在の検査と画像」としています。
- [visual-reference.md](../../docs/visual-reference.md) の70行は、半透明着色・フォームカット・Secondary整理より前のoutline画像を「最新の形状調整」としています。現行画面の配色見本は [secondary-dark-desktop.png](../screenshots/secondary-dark-desktop.png) / [secondary-light-desktop.png](../screenshots/secondary-light-desktop.png) にあります。
- README、plan、acceptanceにも時点を限定しない「最新」の表現が複数あります。数値の履歴自体は誤りではありませんが、現在の基準画像・検査を選ぶ入口として曖昧です。

現在の実装・検査への入口を先に示し、それ以前は「フォーム変更時」「輪郭変更時」「初版」と呼ぶのが適切です。過去の70 / 62 / 176 / 182組や旧HEXを、現在の188組へ書き換えるべきではありません。

## 一致を確認したもの

| 対象 | 実装を基準にした確認 |
|---|---|
| 色 | tokens.mdの22トークン×2テーマ、44項目をCSSの参照先まで解決して照合。一致44、不一致0 |
| Secondary | 面・輪郭・文字の役割、Neutralとの区別、palette表示、Buttonの参照が一致 |
| 形 | ボタン左上4px・右下12px、Panel四隅6px、フォーム四隅4px。外側focusと内容を切り抜かない構造が一致 |
| ボタン状態 | 通常 / hover・focus / 押下の輪郭2 / 3 / 4px。主・副の着色8 / 16 / 22%、danger 4 / 8 / 12%、disabled 3%が一致 |
| Field | 中立色の変更不可面、実線、鍵付きバッジ、ラベル・説明・エラー関連付けが一致。破線なし |
| 配置 | パネル間隔--space-6、本文余白compact 16px / comfortable 24pxが一致 |
| 保存デモ | 600ms、重複開始防止、リセット時のタイマー破棄、結果IDと表示データの分離が一致 |
| テーマ | URL > 保存設定 > OS、UI操作で保存、入力保持、保存失敗時も現在の設定を反映するコードが説明と一致 |
| 構成・依存 | app / preview / ui / styles、ReactとReact DOMのみの実行時依存、CSS Modulesが一致。featuresは未作成 |
| 検査コマンド | package.jsonの各スクリプト、明示した新規パスへ保存する--report、既存ファイルの上書き拒否が現在の手順と一致 |
| 受入条件・索引 | 受入IDは45件。P2–P4は未実装の条件であり、現行の合格項目とは扱わない |

## コマンド・確認結果

| 検査 | 結果 |
|---|---|
| 色の仕様表とCSSの照合 | PASS / exit 0、44項目。一時スクリプト.work/audit-doc-tokens.mjsを使用 |
| npm run typecheck | PASS / exit 0 |
| npm run lint | PASS / exit 0、警告0 |
| npm run build | PASS / exit 0 |
| npm run check:contrast | PASS / exit 0、188/188組 |
| 文書リンク・同梱一覧 | PASS。37文書のローカルリンク263件にリンク切れなし。96ファイルすべてを一覧に記載 |
| git diff --check | PASS / exit 0 |
| npm ci | 未実施。依存変更なし |
| dev / preview・実画面 | 今回は新規検証なし。ソース・文書・既存記録の照合 |

## 未確認・次の範囲

T1–T3の文書本文の修正は未実施です。次は現行P1・P2以降の計画・過去の記録を区切り、参照先を整理する範囲です。

前回の [構造点検](structure-review-2026-09-17.md) で確認したスキップリンクによる入力消失とLightの重複定義は未修正のままです。「実装を基準にする」ことを理由に、入力消失を意図した仕様へ書き換えてはいません。

200%拡大、支援設定、スクリーンリーダー、補助ブラウザー、IME等の実機確認は今回行っていません。元v0.3 CSS / JSON原本、外部リンク先の最新性、生成画像とのピクセル一致も検査対象外です。履歴の検査結果を今回の実行結果として再認定していません。設計判断自体の変更はありません。
