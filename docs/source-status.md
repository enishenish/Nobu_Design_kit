# 引き継ぎ状況と資料の出所

基準日: 2026-09-17 / 更新日: 2026-12-28 / アプリ v0.2.0 / design v0.3 / handoff-01

## この一式が成立する根拠

本資料は、この会話に提示されたv0.3の説明と、その後のVite構成案から整理しました。抜けている過去の会話や過去のファイルを読んだものではありません。

| 資料・事項 | 利用できたもの | この一式での扱い |
|---|---|---|
| v0.3の色の役割・10個のHEX | 会話内の表 | 継承。役割は決定済み、HEXは初期値 |
| カット量・装飾制限・余白系列 | 会話内の説明 | 継承。寸法は初期仕様 |
| Vite / React / TS / CSS Modules、少ない依存 | ユーザーの指定と構成案 | 技術方針の基準 |
| v0.3 Markdown原本 | 原本未入手 | 会話から再整理。原本の完全複製とは呼ばない |
| v0.3 CSS / JSON | 原本未入手 | 同梱しない。未確認の値を元データとして捏造しない |
| 84件のコントラスト検査、7.85:1 / 6.09:1 | 過去の報告文だけ | 過去の報告としてのみ記録。再検証の根拠には使わない |
| 以前の比較画像、v0.2 | 原本未入手 | このフォルダーにはない |
| 今回の比較画像 | 新しく生成したPNG | 参考資料。実装結果・測定資料ではない |
| goal-concept.png | ローカル資料に追加済みのPNG | 配色・ボタンのハイライトの目標。作成元・日付・旧画像との同一性は未確認 |
| 2026-09-17の見た目の優先順位 | 今回のユーザー回答 | goal imageに近づけ、過剰な縦線・多重枠・都市背景を省く |
| 本文サイズ・背景値・URL詳細・失敗の再現方法 | 前案には未指定の部分あり | handoff-01の初期提案として明記 |

## 決定済みと調整可能の区別

- **継承**: 主操作オレンジ、状態色の役割、中立の直線、限定カット、両テーマ、3用途、最小依存。
- **今回確認済み**: goal imageの配色・ボタンのハイライトを目標にする。控えめなチャット比較は本文・配置の補助資料とする。既存の発光禁止等は維持する。
- **継承した初期値**: HEX、4/8/12pxカット、余白系列。実画面で理由を付けて調整できる。
- **今回の初期提案**: 中立色、文字サイズ、状態の詳細、URL書式、固定データ。実装を進めるための出発点であり、新しいユーザーの確定指定とは扱わない。
- **保留**: 正式な名前・ロゴ、配布フォント、作品・プロフィール実データ、原本との一致、将来のAPI、公開先。

## 原本を持っている場合

ローカルにある原本は references/originals/ へ元の名前で追加し、取得日と出所を記録します。このフォルダーは原本を追加するときだけ作成してください。

1. 特に中立色、状態面、文字、カット量を本資料と比較する。
2. 差分と採用理由を decisions.md に記録する。ユーザーの最新指定を優先し、原本または新資料へ無条件に合わせない。
3. 元CSS・JSONの値を採用する場合も、実装上の共有トークンはCSSに集約する。
4. 検査レポートは対象色・背景・計算方法が分かるか確認する。現在の値と異なるなら再計算する。
5. 画像の採用範囲は最新のユーザー指定とvisual-reference.mdで判断する。goal imageに発光・色付きレール・多重フレームがあっても、そのまま持ち込まない。

原本未入手はP0/P1全体の停止理由にしません。初期提案で試作し、未確定を明示して調整できます。

## 実装・検査の現在地

P0（開発基盤）、P1（両テーマ・共通UI・部品一覧）、P2（チャット）、P3（ログ・SVGグラフ）、P4（自己紹介・作品表示）、およびD40の共通括弧UI部品（`07 Controls`・`SeriesChart` 統合）まで実装とOrca内蔵ブラウザー検証を完了しています。副操作はSecondary専用の面・輪郭・文字トークンを使い、ボタンは半透明、カットは4 / 6 / 12px、フォームは四隅4px、変更不可は中立面と実線、パネル間隔は24pxです。元のv0.3 CSS / JSONを復元したものではありません。

現在の自動検査は、`typecheck`、`lint`、`build`、`build:lib`、`check:design-kit`（78ファイル）、`check:version`、`test:chat`（25件）、`test:logs`（11件）、`test:portfolio`（6件）、`test:select`（4件）、`test:guardrails`（12件）、`test:skill`（13件〔Windows サンドボックスではシンボリックリンク検証1件スキップ〕）、`check:contrast`（240組）のすべてに合格しています。詳細は [括弧UIの記録](../handoff/controls-bracket-2026-12-26.md) / [P4の記録](../handoff/p4-portfolio-2026-12-25.md) / [P3の記録](../handoff/p3-logs-2026-12-25.md) / [P2第2回の記録](../handoff/p2-round2-2026-12-24.md) / [構造整理の記録](../handoff/refactoring-conventions-2026-12-24.md) を参照し、実機残件は [plan.md](plan.md) と [acceptance.md](acceptance.md) を確認してください。

## 変更時点ごとの検査履歴

| 時点 | 色の検査件数 | 記録 |
|---|---|---|
| 実装前の候補 | 90組（1組未達） | [準備レポート](../handoff/archive/preparation-report-2026-09-17.md) |
| P0/P1初版・06aaec1 | 70組 | [初版](../handoff/archive/implementation-report-2026-09-17.md) |
| 透明な輪郭ボタン | 62組 | [輪郭調整](../handoff/archive/outline-revision-2026-09-17.md) |
| 半透明着色・Dark背景 | 176組 | [着色調整](../handoff/archive/tint-revision-2026-09-17.md) |
| Light主操作色・変更不可識別 | 182組 | [Light改善](../handoff/archive/light-clarity-review-2026-09-17.md) |
| フォーム四隅4px・実線化・間隔 | 182組 | [フォームと間隔](../handoff/archive/form-spacing-revision-2026-09-17.md) |
| Secondaryの役割定義 | 188組 | [Secondary整理](../handoff/archive/secondary-cleanup-2026-09-17.md) |
| チャンネル選択・未読表示 | 200組 | [追加調整](../handoff/archive/channel-revision-2026-09-17.md) / [コミット前の再検査](../handoff/archive/precommit-check-2026-09-20.md) |
| 構造整理・規約統一・P2第2回統合検証 | 200組 | [構造整理](../handoff/refactoring-conventions-2026-12-24.md) / [P2第2回](../handoff/p2-round2-2026-12-24.md) |
| P3 ログ・SVGグラフ実装（3系列追加） | 218組 | [P3](../handoff/p3-logs-2026-12-25.md) / [218組](../handoff/archive/contrast-p3-2026-12-25.md) |
| P4 自己紹介・作品表示実装 | 218組 | [P4](../handoff/p4-portfolio-2026-12-25.md) |
| 括弧UI部品追加・`07 Controls`・`SeriesChart` 統合 | 240組 | [括弧UI](../handoff/controls-bracket-2026-12-26.md) / [240組](../handoff/contrast-controls-2026-12-26.md) |

件数は対象の組合せが異なるため、同じ検査の増減として比較しません。初版では型・lint・build、別の空ディレクトリでのnpm ciとbuild、両テーマ・主要操作・狭幅を確認しました。画像・コマンド・未確認事項は各時点の記録を正とします。

初回引き渡し時点の検査は [package-check.md](../handoff/archive/package-check.md) を参照してください。そこに記載されたファイル数・ハッシュは移行時の記録で、現在のリポジトリの再検査結果とは区別します。

デザインの非類似性や、画面全体のWCAG適合を保証する資料ではありません。既存画面と比較する場合は、形・配置・色の役割・文字組み・素材と変更理由を記録します。

## 参照した公式資料

確認日: 2026-09-17（旧 `docs/sources.md` から統合）。実装や依存更新時には互換性や必要な版を再確認してください。公式資料は技術上の判断を支えるもので、今回の配色・形・余白を公式推奨だと示すものではありません。

| 対象 | 公式資料 | この資料へ反映した要点 |
|---|---|---|
| Viteの開始 | [Getting Started](https://vite.dev/guide/) | react-ts、テンプレート生成、Nodeの必要条件の確認 |
| CSS Modules / TypeScript | [Vite Features](https://vite.dev/guide/features) | CSS Modulesを標準で扱い、型検査を別に行う |
| Reactのstate | [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure) | 重複・矛盾する状態を減らす |
| Codexの作業規約 | [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) | プロジェクトの指示と参照先を明示する |
| Codexへの依頼 | [Prompting](https://learn.chatgpt.com/docs/prompting) | CLIの開始、ファイル指定、画像と制約を併せて伝える |
| npmの再現 | [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/) | ロックファイルから依存を再現する |
| カット処理 | [MDN clip-path](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/clip-path) | クリップ領域外への影響を考慮する |
| 状態の伝達 | [W3C Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) | 色以外の文言や記号を併用する |
| 本文の可読性 | [W3C Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | 背景との文字のコントラストを検査する |
| 操作の識別 | [W3C Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) | 機能上必要な輪郭等と隣接色を確認する |
| 狭い画面 | [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) | 狭幅で本文・操作が利用できるよう確認する |

この表とは別に、デザインの一次資料は本会話に提示されたv0.3の説明です。
