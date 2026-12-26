# Design Kit — Component Library

アプリ: **v0.1.0** / デザイン仕様: **v0.3** / 更新日: 2026-12-25

Vite + React + TypeScript + CSS Modulesによるデザインキットです。P0の開発基盤、P1の両テーマ・共通部品・部品一覧、P2（チャット）、P3（ログ・グラフ）、P4（自己紹介・作品表示）の実装と内蔵ブラウザー検証を完了しています。実機IME・200%拡大・支援環境等の実機受入確認は残っています。

## 起動方法

fnm管理のNode **24.21.0**、npm **12.0.2**を使用します。Nodeの直接インストールは行いません。fnmが有効なターミナルで、このREADMEのあるディレクトリから実行してください。

```powershell
fnm use
npm ci
npm run dev
```

表示されたURLを開きます。P2第1回の開発サーバーは5173が使用中のため5174です。[チャット・ダーク](http://127.0.0.1:5174/?theme=dark&scenario=default&channel=design#chat)、[初期失敗・ライト](http://127.0.0.1:5174/?theme=light&scenario=send-error&channel=design#chat)、[部品一覧](http://127.0.0.1:5174/?theme=dark#components)を開けます。ポートは毎回の起動出力を正とします。

```powershell
npm run typecheck
npm run lint
npm run test:chat
npm run test:logs
npm run test:portfolio
npm run check:contrast
npm run build
npm run preview
```

buildは型検査を含みます。Vite **8.3.0**、React / React DOM **19.2.8**、TypeScript **6.0.2**、ESLint **10.10.0**を採用し、package-lock.jsonで固定しています。詳細は [ローカル開始手順](docs/local-setup.md) と [初版の実施記録](handoff/implementation-report-2026-09-17.md) を参照してください。

## 初版でできること

- テーマをdark / light / systemで選択。URL指定を優先し、UI操作による設定を保存します。
- 日英の入力、エラー表示、保存の600msデモ、disabled / busy、Tab・Enter・Spaceの操作を確認できます。
- テーマ変更では入力を保持し、リセットで入力・デモ結果を初期化します。
- 配色と文字組み、四隅6pxのパネル、左上4px・右下12pxの半透明ボタン、四隅4pxのフォーム、16px / 24pxのパネル内余白を比較できます。パネル間隔は24pxです。
- チャットの3チャンネルを切り替え、下書き・未読・送信状態をチャンネル別に扱えます。固定600msの送信、失敗、同じ操作の再試行、失敗後編集を操作できます。
- ログの検索（大小文字非区別・前後空白トリム）・状態フィルター（AND）と、3系列のSVG折れ線グラフ（色・線種・マーカー固定、チェックボックス切替、テキスト要約、同じ値の数表）をdefault / empty / long-contentで確認できます。
- 自己紹介と作品一覧（`#portfolio`）で、ツール画面より広い余白、四隅6pxの作品カード、作品一覧への主要リンク、タグ絞り込み、インライン詳細展開、リンク準備中表示をdefault / empty / long-contentで確認できます。
- 部品一覧（`#components`）の `07 Controls` で、括弧と光のラインによる Checkbox（`indeterminate` 含む）/ Radio / Switch / Slider / Progress を両テーマで確認できます（[実施記録](handoff/controls-bracket-2026-12-26.md)）。

初版は `06aaec1` にコミット済みです。その後、タイトル帯・太枠ボタン・半透明着色・背景・Lightの主操作色を調整しました。最新の追加指定では4 / 6 / 12pxのカットを維持し、フォーム四隅4pxを追加。変更不可は破線を外して中立色の面と実線へ整理し、狭幅を含むパネル間隔を24pxに揃えました。[フォームと間隔の変更記録](handoff/form-spacing-revision-2026-09-17.md)

資料・画像の整合点検は [実装準備レポート](handoff/preparation-report-2026-09-17.md) に履歴として残しています。

品質レビューを受け、Secondaryの面・輪郭・文字を定義し、状態処理と表示データをUIから分離しました。重複CSS・未使用属性・JSX・検査レポートの保存先も整理済みです。[Secondary整理時の実施記録](handoff/secondary-cleanup-2026-09-17.md)。[コード品質レビュー](handoff/code-quality-review-2026-09-17.md) は変更前の評価です。

## 目標と制約

- チャット、ログ・小規模グラフ、自己紹介・作品表示の3用途で共通のデザイン規則を使う。
- 主アクセントはオレンジ。黄色は注意、赤はエラー・危険、ミント系は成功・接続、青緑はフォーカス・補助情報。
- 中立色の直線、浅い四隅カットと非対称なボタンカット、日英の読みやすい文字組み。常時発光・多重フレーム・色付き装飾レールは使わない。
- 単一のViteアプリ。実行時依存は初期段階で react / react-dom。CSS Modules、React標準機能、標準HTML要素を基本にする。
- UIライブラリ、CSSフレームワーク、ルーター、状態管理、グラフライブラリ、Storybookは初期導入しない。
- 実際の通信・認証・メッセージの永続化は対象外。固定データと再現可能なモック処理を使う。

## 読む順序

| 順序 | 資料 | 分かること |
|---|---|---|
| 1 | [AGENTS.md](AGENTS.md) | エージェントの作業規約と参照先 |
| 2 | [引き継ぎ状況](docs/source-status.md) | 原資料の有無、確定と未確定、今回の検証範囲 |
| 3 | [デザイン](docs/design.md)・[トークン](docs/tokens.md) | 守る見た目と初期値 |
| 4 | [構成](docs/architecture.md)・[部品](docs/components.md) | 責務、依存方向、最小の部品契約 |
| 5 | [操作](docs/interactions.md)・[固定データ](docs/fixtures.md)・[確認用画面](docs/preview.md) | 動作、状態、URL、リセット |
| 6 | [受入条件](docs/acceptance.md)・[計画](docs/plan.md) | 完了条件と順序 |
| 随時 | [判断記録](docs/decisions.md)・[公式資料](docs/sources.md) | 判断理由と技術的根拠 |
| 随時 | [参考画像の扱い](docs/visual-reference.md) | 画像から採用する点・採用しない点 |

## 画像について

[goal image](references/images/goal-concept.png) を全体の配色とボタンのハイライトの目標にします。2026-09-17のユーザー確認により、過剰な縦線・多重枠・都市背景は省く方針です。発光や仮称NEXUSなどの既存の禁止事項も維持します。

[ライト／ダーク比較](references/images/chat-themes-v0.3-concept.png) は本文の読みやすさと両テーマの配置を確認する補助資料です。旧仕様から生成した参考画像であり、goal image のハイライトを弱める基準にはしません。どちらも動作するモックのスクリーンショットではありません。画像から採用する範囲と、寸法・HEX・操作仕様の関係は [参考画像の扱い](docs/visual-reference.md) に記録しています。

## 検証状況と残件

[実装と文書の照合](handoff/document-consistency-review-2026-09-17.md) で確認したT1–T3に対応しました。P1の固定データ配置、現在と将来のリセット動作、現行資料と履歴の区別を更新しています。[文書更新と検査の記録](handoff/document-update-2026-09-17.md)

P2第1回で、[構造再点検](handoff/structure-review-2026-09-17.md) のS1（スキップリンクによる入力初期化）とS2（Lightの同値トークン2件）を修正し（[S1・S2修正記録](handoff/structure-fixes-2026-12-24.md)）、さらに共通UI/CSS規約の明文化・`typescript-eslint` `strictTypeChecked` の導入・`check-contrast.mjs` の整理（[構造整理の実施記録](handoff/refactoring-conventions-2026-12-24.md)）も統合しました。P2第2回では履歴遷移時のフォーカス回復を追加し、状態・モック17件とURLの6件（計23件）を`npm run test:chat`で検査したほか、URL履歴・不正URL回復・保存失敗・OSテーマ動的切替・`reduced-motion`・ボタン押下状態（`U02`）・4幅×両テーマ・同時送信・連打・リセット競合を内蔵ブラウザーで確認しています。さらにP3ではログ・グラフ（`#logs`）を実装し、`npm run test:logs`（8件）・`npm run test:chat`（24件）・色218組・`L01`–`L05`・4幅×両テーマ・`reduced-motion` を確認しました。さらにP4では自己紹介・作品表示（`#portfolio`）を実装し、`npm run test:portfolio`（6件）・`npm run test:chat`（25件）・色218組・`P01`–`P03`・4幅×両テーマ・`reduced-motion` を確認しました。最新の変更・検査・未確認は [P4の記録](handoff/p4-portfolio-2026-12-25.md)（P3は [P3の記録](handoff/p3-logs-2026-12-25.md)、P2は [P2第2回の記録](handoff/p2-round2-2026-12-24.md)）を参照してください。実機IME・200%拡大・Windows `forced-colors`・スクリーンリーダー等の実機確認を完了扱いにしません。

第1回後の追加調整で、選択チャンネルの輪郭・区切り・未読バッジを追加し、色の検査を200組へ拡張しました。[チャンネル表示の変更と検査](handoff/channel-revision-2026-09-17.md)

区切り線はPanelの外枠までつなぎ、本文の余白を保持しています。[区切り線の確認](handoff/panel-dividers-2026-09-19.md)。コミット前の一覧・リンク整合性と再検査は[2026-09-20の記録](handoff/precommit-check-2026-09-20.md)を参照してください。

以下はP1時点の検査履歴です。P2の再検査結果は上記の記録と区別します。

- 型検査・lint・build、別の空ディレクトリでのnpm ciとbuildが成功しました。
- P1時点の実装色188組は、Secondaryの専用トークン、半透明着色と配置先の合成色、変更不可フィールドも含めて基準を満たしています。[当時の色の実施記録](handoff/contrast-secondary-cleanup-2026-09-17.md)
- 内蔵ブラウザーで両テーマ、キーボード、1440 / 768 / 390 / 320 CSS pxの表示と主要操作を確認しました。
- 200%ブラウザー拡大、forced colors / reduced motionの環境切り替え、スクリーンリーダー、補助ブラウザー、押し続けた状態の視覚確認は残っています。P2の実機IMEも未実施です。再現手順は実施記録にあります。

過去のv0.3 Markdown / CSS / JSON / 検査結果の原本は、この一式には含まれていません。goal image は追加されていますが、旧v0.3比較画像との同一性や作成元は未確認です。原本を持っている場合の取り込み手順も [引き継ぎ状況](docs/source-status.md)にあります。初版は現在の規則を基に実装しています。

全ファイルは [同梱一覧](FILES.md)に、引き渡し時点の検査は [引き渡し検査](handoff/package-check.md)に記載しています。SHA256SUMSは引き渡し時点のスナップショットです。開発で編集した後の一致は要求しません。
