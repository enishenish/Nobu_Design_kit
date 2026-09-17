# 同梱ファイル一覧

Design v0.3 / handoff-01 / 2026-09-17

全23ファイル。将来のソース配置はdocs/architecture.mdの計画であり、この一覧とは区別します。

| ファイル | 内容 |
|---|---|
| [AGENTS.md](AGENTS.md) | エージェントの作業規約 |
| [FILES.md](FILES.md) | 全同梱ファイルの一覧 |
| [README.md](README.md) | 入口・読む順序・現在地 |
| [SHA256SUMS](SHA256SUMS) | 引き渡し時点の各ファイルのハッシュ |
| [docs/acceptance.md](docs/acceptance.md) | 45項目の受入条件 |
| [docs/architecture.md](docs/architecture.md) | 配置・依存・責務 |
| [docs/components.md](docs/components.md) | 共通部品の最小契約 |
| [docs/decisions.md](docs/decisions:w.md) | 判断とその理由 |
| [docs/design.md](docs/design.md) | v0.3のデザイン規則 |
| [docs/fixtures.md](docs/fixtures.md) | 固定データとシナリオ |
| [docs/interactions.md](docs/interactions.md) | チャットと各用途の動作 |
| [docs/local-setup.md](docs/local-setup.md) | ローカル開始・安全な初期化・コマンド |
| [docs/plan.md](docs/plan.md) | 実装順序・進捗・保留事項 |
| [docs/preview.md](docs/preview.md) | 確認用画面・URL・テーマ・リセット |
| [docs/source-status.md](docs/source-status.md) | 原本の有無・継承と提案の区別 |
| [docs/sources.md](docs/sources.md) | 公式資料と参照した要点 |
| [docs/tokens.md](docs/tokens.md) | 継承した値と未検証の初期提案 |
| [docs/visual-reference.md](docs/visual-reference.md) | 参考画像の用途・観察した差分 |
| [handoff/implementation-report-template.md](handoff/implementation-report-template.md) | 実装後の検査・変更報告の空様式 |
| [handoff/local-codex-first-task.md](handoff/local-codex-first-task.md) | 初回に貼り付けるP0/P1の依頼文 |
| [handoff/package-check.md](handoff/package-check.md) | 今回の引き渡し検査記録 |
| [references/image-generation-prompt.txt](references/image-generation-prompt.txt) | 新規生成画像のプロンプト全文 |
| [references/images/goal-concept.png](references/images/goal-concept.png) | 最終イメージ画像 |
| [references/images/chat-themes-v0.3-concept.png](references/images/chat-themes-v0.3-concept.png) | 新規生成したライト/ダークの参考画像 |

SHA256SUMSは自身を除く22ファイルを対象とします。ZIPはdesign-kit-dev/から始まる相対パスで構成し、外部の作業パスに依存しません。ファイルの文字コードはUTF-8です。
