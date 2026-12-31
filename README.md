# Design Kit — Component Library

アプリ: **v0.3.0** / デザイン仕様: **v0.3** / 更新日: 2026-12-30

Vite + React + TypeScript + CSS Modulesによるデザインキットです。P0（開発基盤）、P1（両テーマ・共通部品・部品一覧）、P2（チャット）、P3（ログ・グラフ）、P4（自己紹介・作品表示）、および共通括弧UI部品（`07 Controls`・`SeriesChart` 統合）の実装と内蔵ブラウザー検証を完了しています。実機IME・200%拡大・支援環境等の実機受入確認は残っています。

## 起動方法

fnm管理のNode **24.21.0**、npm **12.0.2**を使用します。Nodeの直接インストールは行いません。fnmが有効なターミナルで、このREADMEのあるディレクトリから実行してください。

```powershell
fnm use
npm ci
npm run dev
```

Viteの既定は `http://127.0.0.1:5173/`（`npm run preview` は `http://127.0.0.1:4173/`）です。使用中の場合は別ポートへフォールバックするため、実際の端末出力のURLを正とします。ポート部分を端末出力に合わせて、[部品一覧](http://127.0.0.1:5173/?theme=dark#components)、[チャット・ダーク](http://127.0.0.1:5173/?theme=dark&scenario=default&channel=design#chat)、[初期失敗・ライト](http://127.0.0.1:5173/?theme=light&scenario=send-error&channel=design#chat)、[ログ・グラフ](http://127.0.0.1:5173/?theme=dark&scenario=default#logs)、[プロフィール・作品](http://127.0.0.1:5173/?theme=dark&scenario=default#portfolio) を開けます。

```powershell
npm run typecheck
npm run lint
npm run test:chat
npm run test:logs
npm run test:portfolio
npm run check:contrast
npm run check:design-kit
npm run check:version
npm run test:guardrails
npm run test:skill
npm run test:select
npm run build
npm run build:lib
npm run preview
```

スキル管理コマンド（`design-kit-skill` CLI）:

- `npm run skill:install` : `nobu-design-kit` スキルを配置（`-- --global` で `~/.gemini/config/skills/nobu-design-kit`、既定は `./.agents/skills/nobu-design-kit`）
- `npm run skill:update` : 配置済みスキルを最新に更新
- `npm run skill:status` : 配置先・モード・バージョン同期状態を確認
- `npm run skill:uninstall` : マニフェスト管理下の配置済みスキルを安全に削除

`build` は型検査を含みます。Vite **8.3.0**、React / React DOM **19.2.8**、TypeScript **6.0.2**、ESLint **10.10.0**を採用し、`package-lock.json` で固定しています。詳しい起動手順やトラブルシュートは [ローカル開始手順](docs/local-setup.md) を参照してください。

## 現在の実装内容

- テーマを `dark` / `light` / `system` で選択。URL指定を優先し、UI操作による設定を `localStorage` に保存します。テーマ変更では入力を保持し、リセットで入力・デモ状態を初期化します。
- 部品一覧（`#components`）で配色と文字組み、四隅6pxのパネル、左上4px・右下12pxの外縁リム半透明仕上げボタン、四隅4pxのフォーム、16px / 24pxのパネル内余白、24pxのパネル間隔を比較できます。日英の入力、エラー表示、保存の600msデモ、`disabled` / `busy`、Tab・Enter・Spaceの操作を確認できます。
- 部品一覧の `07 Controls` で、括弧と光のラインによる `Checkbox`（`indeterminate` 含む）/ `Radio` / `Switch` / `Slider` / `Progress` を両テーマで確認できます（[実施記録](handoff/controls-bracket-2026-12-26.md)）。
- チャット（`#chat`）で3チャンネルを切り替え、下書き・未読・送信状態をチャンネル別に扱えます。固定600msの送信、失敗、同じ操作の再試行、失敗後編集を `default` / `empty` / `send-error` / `long-content` で確認できます。
- ログ・グラフ（`#logs`）でログ検索（大小文字非区別・前後空白トリム）・状態フィルター（AND）・縦スクロール一覧（sticky header・ジャンプ操作）と、3系列のSVG折れ線グラフ（色・線種・マーカー固定、共通 `Checkbox` による系列切替、36点の時間軸スライド［プリセット・`Slider`・ドラッグ・ホイール・矢印キー］、テキスト要約、同じ値の数表）を `default` / `empty` / `long-content` で確認できます。
- 自己紹介と作品一覧（`#portfolio`）で、ツール画面より広い余白、四隅6pxの作品カード、作品一覧への主要リンク、タグ絞り込み、インライン詳細展開、リンク準備中表示を `default` / `empty` / `long-content` で確認できます。

## 目標と制約

- チャット、ログ・小規模グラフ、自己紹介・作品表示の3用途で共通のデザイン規則を使う。
- 主アクセントはオレンジ。黄色は注意、赤はエラー・危険、ミント系は成功・接続、青緑はフォーカス・補助情報。
- 中立色の直線、浅い四隅カットと非対称なボタンカット、日英の読みやすい文字組み。パネルやボタンの常時発光・多重フレーム・色付き装飾レールは使わない（括弧UI小部品の選択・現在値インジケーターの光彩は [デザイン仕様](docs/design.md) / D40を参照）。
- 単一のViteアプリ。実行時依存は `react` / `react-dom` のみ（ライブラリ配布では `peerDependencies`）。CSS Modules、React標準機能、標準HTML要素を基本にする。
- UIライブラリ、CSSフレームワーク、ルーター、状態管理、グラフライブラリ、Storybookは初期導入しない。
- 実際の通信・認証・メッセージの永続化は対象外。固定データと再現可能なモック処理を使う。

## 読む順序

| 順序 | 資料 | 分かること |
|---|---|---|
| 1 | [AGENTS.md](AGENTS.md) | エージェントの作業規約と参照先 |
| 2 | [引き継ぎ状況・参照資料](docs/source-status.md) | 原資料の有無、確定と未確定、公式資料の根拠、検査履歴 |
| 3 | [デザイン](docs/design.md)・[トークン](docs/tokens.md) | 守る見た目と採用値 |
| 4 | [構成](docs/architecture.md)・[部品](docs/components.md) | 責務、依存方向、最小の部品契約 |
| 5 | [操作](docs/interactions.md)・[固定データ](docs/fixtures.md)・[確認用画面](docs/preview.md) | 動作、状態、URL、リセット |
| 6 | [受入条件](docs/acceptance.md)・[計画](docs/plan.md) | 完了条件、進捗、未確認項目 |
| 随時 | [判断記録](docs/decisions.md)・[参考画像の扱い](docs/visual-reference.md) | 判断理由、画像から採用する点・採用しない点 |
| 履歴 | [アーカイブ索引](handoff/archive/README.md) | 過去のP0/P1/P2中間記録および過去コントラスト検査表 |

## 画像について

[goal image](references/images/goal-concept.png) を全体の配色とボタンのハイライトの目標にします。2026-09-17のユーザー確認により、過剰な縦線・多重枠・都市背景は省く方針です。仮称NEXUSなどの既存の禁止事項も維持します。

[ライト／ダーク比較](references/images/chat-themes-v0.3-concept.png) は本文の読みやすさと両テーマの配置を確認する補助資料です。旧仕様から生成した参考画像であり、goal image のハイライトを弱める基準にはしません。どちらも動作するモックのスクリーンショットではありません。画像から採用する範囲と、寸法・HEX・操作仕様の関係は [参考画像の扱い](docs/visual-reference.md) に記録しています。

## 検証状況と残件

現在の自動検査はすべて合格しています（`typecheck`、`lint` [`strictTypeChecked` / 境界ルール]、`build`、`build:lib`、`check:design-kit` 78ファイル、`check:version`、`test:chat` 25件、`test:logs` 11件、`test:portfolio` 6件、`test:guardrails` 12件、`test:skill` 13件〔Windows サンドボックス環境ではシンボリックリンク検証1件スキップ〕、`test:select` 4件、`check:contrast` 240組）。主要なマイルストーン記録は以下を参照してください。

- 文書整合性監査・履歴アーカイブ整理・Button外縁リム仕上げ（`2a78cba`）同期: [文書監査の記録](handoff/docs-audit-2026-12-26.md)（D41・D42）
- 括弧UI部品・`07 Controls`・`SeriesChart` 統合: [括弧UI実装記録](handoff/controls-bracket-2026-12-26.md) / [240組コントラスト検査](handoff/contrast-controls-2026-12-26.md)
- P4 自己紹介・作品表示: [P4の記録](handoff/p4-portfolio-2026-12-25.md)
- P3 ログ・グラフ（リファクタリング監査反映含む）: [P3の記録](handoff/p3-logs-2026-12-25.md)
- P2第2回 統合検証・URL履歴・フォーカス回復: [P2第2回の記録](handoff/p2-round2-2026-12-24.md)
- 構造整理・共通UI/CSS規約・`strictTypeChecked`: [構造整理の実施記録](handoff/refactoring-conventions-2026-12-24.md)
- 過去のP0/P1/P2中間記録・旧コントラスト表: [アーカイブ索引](handoff/archive/README.md)

実機IME（`C05`）・Mac `Cmd+Enter`・200%拡大（`X06`）・Windows `forced-colors`（`X08`）・スクリーンリーダー（`X09`）・Firefox/Safari等の実機確認は未実施であり、完了扱いにしません。再現手順は各実施記録および [受入条件](docs/acceptance.md) に残しています。

- 履歴やアーカイブを含む全ファイルは [同梱一覧](FILES.md) を参照してください。他プロジェクトから利用する際は `npm run build:lib` で生成した `dist-lib/` と [nobu-design-kit スキル](skills/nobu-design-kit/SKILL.md)（導入・更新は `design-kit-skill`、機械的検査は `design-kit-check`）を使用します。
