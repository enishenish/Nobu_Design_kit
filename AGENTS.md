# Agent instructions

このプロジェクトはP0–P4および共通括弧UI部品（Bracket / Checkbox / Radio / Switch / Slider / Progress）を実装済みです。現在地と未確認項目はdocs/plan.mdを参照し、作業依頼の範囲を実装してください。会話が自動で引き継がれることを前提にしません。

## 最初に読む

1. README.md と docs/source-status.md
2. docs/design.md と docs/tokens.md
3. docs/architecture.md と docs/plan.md
4. 変更する範囲の docs/components.md / docs/interactions.md / docs/preview.md / docs/acceptance.md

最新のユーザー指示を優先します。デザイン規則は docs/design.md、値は docs/tokens.md、動作は docs/interactions.md / docs/preview.md を参照します。references/images/goal-concept.png の配色・ボタンのハイライトに近づけ、過剰な縦線・多重枠・都市背景は省きます。画像から採用する範囲は docs/visual-reference.md を参照します。
判断を変えたら docs/decisions.md に理由と影響を記録してください。

## 実装の原則

- Vite + React + TypeScript。スタイルはCSS Modules。実行時の直接依存は原則 react / react-dom（ライブラリ配布では peerDependencies）。
- React標準機能とHTML標準要素で実現する。独自の複雑なコンボボックスや汎用ルーターを作らない。
- 外部ライブラリが必要な場合は、目的、標準機能での代替、保守負担を示す。追加が既存の依頼範囲を超える場合だけユーザーと相談する。
- TSXと.module.cssは同じ部品フォルダーへ。グローバルCSSはリセット・トークン・基本文字組み。
- app/preview → features → ui の依存方向を守る。uiからfeaturesを参照しない。features同士の内部を直接参照しない。
- 共通UI部品は `className` をルート要素へ `[..., className].filter(Boolean).join(' ')` で付与し、`src/ui/` 内に親レイアウト前提（`flex: 1` 等）を持たせない。標準HTML属性・`ref` は React 19 の `ComponentProps<...>` で受け、variant/tone 等のユニオン型と Props 型を部品からエクスポートする（詳細は docs/components.md）。
- CSSは `::before` / `::after` 間で繰り返す `clip-path` 式をローカル変数 `--cut` で共通化し、親から子部品へのスタイル指定は要素タグセレクターではなく明示的な `className` を使う。`font:` ショートハンドによる `line-height` リセットを避け、標準ウェイト（400/500/600/700）・共通ブレークポイント（1080px / 720px、狭幅例外 360px）・複数行フォーマットに揃える。URLの要求画面と描画画面（`requestedScreen` / `activeScreen`）を分離する（詳細は docs/architecture.md）。
- コード中のコメント等はすべて英語を使用する。コメントには日本語を使用しない。
- 共通のデザイン値を部品に重複定義しない。実装後の共有トークンの管理元は src/styles/tokens.css。JSONの手動二重管理をしない。
- 主操作はオレンジ。副操作は中立色。成功、注意、エラー、フォーカス、グラフ系列の意味を分離する。
- パネル・カードは四隅6px、ボタンは左上4px・右下12px、フォームは四隅4pxの45度カット。ボタンは半透明の着色と通常2pxの輪郭。パネル見出しは枠内上部に収める。変更不可は中立色の面と実線で示し、破線は使わない。内部区切りは直線。
- フォーカスが欠けるclip-pathの適用を避け、内容と装飾を分ける。機能するフォーカスを最優先する。
- パネルやボタンの常時発光、凹凸の縦線、色付き装飾レール、多重フレーム、都市背景、仮称NEXUSを追加しない（括弧UI部品の選択・現在値インジケーターの光彩はD40・docs/design.mdを参照）。
- 日英を実データで確認する。Enterは改行、Ctrl/Cmd+Enterは送信。IME変換中は送信しない。
- 固定データとモック処理はfeature内へ分離。本文はテキストとして表示する。外部API・認証・AI返信を追加しない。
- 既存ファイルを調べてから編集し、資料やユーザーの変更を上書き・削除しない。テンプレートは別の空ディレクトリで生成して比較する。

## 完了条件

- P0で定義する npm run typecheck / npm run lint / npm run test:chat / npm run test:logs / npm run test:portfolio / npm run check:contrast / npm run build に加え、ライブラリ・配布検査（npm run check:design-kit / npm run check:version / npm run test:guardrails / npm run test:skill / npm run build:lib）を実行する。スクリプトが未整備なら先に整備し、実行していない検査を合格にしない。
- 変更範囲に関係する docs/acceptance.md の項目を確認する。見た目は両テーマ、キーボード、狭幅、200%拡大を実画面で確認する。
- 日本語IMEなど実機が必要な項目を自動操作だけで合格にしない。未確認は理由と再現手順を残す。
- 自動テストは壊れると困る状態遷移などに限定し、形だけのテストや不要な依存を増やさない。
- docs/plan.md の進捗と、handoff/implementation-report-template.md に沿った実施記録を更新する。
- 報告は「変更・確認結果・未確認・次の範囲」。ファイル作成、型検査、視覚検査の完了を混同しない。

このAGENTS.mdは作業の入口です。詳細仕様をここへ複製して肥大化させないでください。
