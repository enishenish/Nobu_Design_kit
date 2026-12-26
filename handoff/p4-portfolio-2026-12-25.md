# P4：自己紹介・作品表示実装と検証の実施記録

## 対象

- 日付: 2026-12-25
- 実装段階 / 依頼範囲: P4（自己紹介・作品表示 `#portfolio`、URL/確認用設定統合、単体テスト、実画面検証）
- デザイン版: design v0.3 / アプリ v0.1.0
- Git commit（管理している場合）: `90c312d` 上の作業ツリー（未コミット）
- OS / CPU: Windows
- Node / npm / Vite / React / TypeScript: Node v24.24.0 / npm 11.21.3 / Vite 8.3.0 / React 19.2.8 / TypeScript 6.0.2（`.node-version` は 24.21.0）
- ブラウザー / 版: Orca 内蔵ブラウザー（headless / desktop embedded）

## 変更内容

- `src/features/portfolio/`:
  - [portfolioTypes.ts](../src/features/portfolio/portfolioTypes.ts) / [portfolioContent.ts](../src/features/portfolio/portfolioContent.ts) / [portfolioFixtures.ts](../src/features/portfolio/portfolioFixtures.ts): `default`（サンプルプロフィール・サンプル作品 01/02/03・外部リンク未設定）、`empty`（作品 0 件）、`long-content`（長文タイトル・長いタグ・`<script>` テキスト表示確認）を実装。
  - [portfolioState.ts](../src/features/portfolio/portfolioState.ts) / [portfolioState.test.mjs](../src/features/portfolio/portfolioState.test.mjs): タグ収集・タグ絞り込み・詳細開閉切替・安全なリンク解決（`null`/空文字/不正スキームは「リンク準備中（サンプル）」扱い）を実装し、6 件の単体テストを追加（`npm run test:portfolio`）。
  - [ProfileHero.tsx](../src/features/portfolio/ProfileHero/ProfileHero.tsx) / [WorkCard.tsx](../src/features/portfolio/WorkCard/WorkCard.tsx) / [WorksSection.tsx](../src/features/portfolio/WorksSection/WorksSection.tsx) / [PortfolioScreen.tsx](../src/features/portfolio/PortfolioScreen/PortfolioScreen.tsx) および各 `.module.css`: ツール画面より広い余白を持つ紹介帯、「作品一覧を見る」主要リンク（ハッシュを維持したまま作品一覧セクションへスクロール＋フォーカス移動）、四隅 6px パネルの作品カード、タグ絞り込み、インライン詳細展開、リンク準備中テキスト表示を実装。
- [previewLocation.ts](../src/app/previewLocation.ts) / [App.tsx](../src/app/App.tsx) / [previewLocation.test.mjs](../src/app/previewLocation.test.mjs) / [eslint.config.js](../eslint.config.js) / [package.json](../package.json): `#portfolio` 画面を画面選択・シナリオ選択・URL 解釈/生成へ統合し、`previewLocation.test.mjs` に `#portfolio` 境界テストを追加（`npm run test:chat` 計 25 件）。

## コマンド

| コマンド | 結果 / exit code | 補足 |
|---|---|---|
| npm run typecheck | PASS / exit 0 | `tsc -b` |
| npm run lint | PASS / exit 0 | `eslint . --max-warnings 0`（`strictTypeChecked` + 境界ルール、警告 0） |
| npm run test:chat | PASS / exit 0 | 25/25 pass（`previewLocation.test.mjs` 8 件、チャット状態/モック 17 件） |
| npm run test:logs | PASS / exit 0 | 8/8 pass |
| npm run test:portfolio | PASS / exit 0 | 6/6 pass（`portfolioState.test.mjs` 6 件） |
| npm run check:contrast | PASS / exit 0 | `Contrast: 218/218 pairs pass. Source: src/styles/tokens.css` |
| npm run build | PASS / exit 0 | `dist/` 出力（1.12s） |
| npm run preview -- --port 4175 | PASS | `http://127.0.0.1:4175/` で実画面検証（ユーザー確認用に継続起動） |

## 受入確認

| 受入ID | URL・操作順・環境 | PASS / FAIL / 未確認 / 対象外 | 証拠・理由 |
|---|---|---|---|
| B03 / B05 | ローカル CLI | PASS | `typecheck` / `lint` / `build` すべて exit 0、実行時依存は `react` / `react-dom` のみ |
| P01 | `/?theme=dark&scenario=default#portfolio` | PASS | ツール画面より広い余白・大見出し・四隅 6px 作品カード・共通トークン配色を確認（発光・都市背景なし） |
| P02 | `/?theme=dark&scenario=default#portfolio` | PASS | 「作品一覧を見る（3件）」で `location.hash === '#portfolio'` を維持したまま `#portfolio-works` へ移動、タグ「UI設計」で 2 件絞り込み、「詳細を見る」でインライン展開、外部 `<a>` が 0 件（「リンク準備中（サンプル）」表示）を確認 |
| P03 | `default` / `empty` / `long-content#portfolio` | PASS | サンプル明記、作品 0 件（`empty`）の案内表示、長いタイトル・長いタグ・`<script>alert('portfolio-sample')</script>` のテキスト表示を確認 |
| X01 / X02 / X04 | `/?theme=bad&scenario=send-error&channel=general#portfolio` | PASS | 警告 3 件表示、リセットで `?theme=light&scenario=default#portfolio`（`channel` 除去・警告 0 件）へ正規化、`Back` 履歴遷移を確認 |
| X03 | `/?theme=dark&scenario=default#portfolio` | PASS | タグ絞り込み＋詳細展開状態で `light` へ切替後も選択・展開状態を保持（`light\|2\|true`） |
| X05 | `long-content#portfolio`（`dark` / `light` × 1440 / 768 / 390 / 320） | PASS | 8 パターンすべて `scrollWidth <= innerWidth`（`true`）、コンソールエラー・警告 0 件 |
| X07 / X08（`reduced-motion`） | `long-content#portfolio` | PASS（エミュレーション） | Tab キー移動、`orca set media --reduced-motion reduce` で `--motion-short: 0s` を確認 |
| X06 / X08（`forced-colors`） / X09 | 200% 拡大 / Windows ハイコントラスト / スクリーンリーダー / 補助ブラウザー | 未確認 | 実ブラウザー UI 倍率 200%、Windows `forced-colors` 実切替、スクリーンリーダー実読み上げ、Firefox / Safari 確認が未実施 |

## 実画面

| 画像 | テーマ・シナリオ | viewport・倍率 | ブラウザー・書体 |
|---|---|---|---|
| [Dark default](screenshots/p4-portfolio-dark-default-2026-12-25.png) | dark / default | 1440×900 / 100% | Orca 内蔵ブラウザー / OS 標準 |
| [Light default](screenshots/p4-portfolio-light-default-2026-12-25.png) | light / default（UI設計絞り込み・詳細展開） | 1440×900 / 100% | Orca 内蔵ブラウザー / OS 標準 |
| [Dark empty](screenshots/p4-portfolio-dark-empty-2026-12-25.png) | dark / empty | 1440×900 / 100% | Orca 内蔵ブラウザー / OS 標準 |
| [Dark long 320px](screenshots/p4-portfolio-dark-long-320-2026-12-25.png) | dark / long-content | 320×844 / 100% | Orca 内蔵ブラウザー / OS 標準 |

## 判断と残件

- 変更した判断 ID と理由: **D39** を [decisions.md](../docs/decisions.md) に追記。
- 今回未確認のもの・再現手順: `X06`（実ブラウザー UI 200% 拡大）、`X08`（Windows `forced-colors` 実切替）、`X09`（スクリーンリーダー実読み上げ）、補助ブラウザー（Firefox / Safari）。`npm run preview` 起動後に `?theme=dark&scenario=default#portfolio` および `?theme=light&scenario=long-content#portfolio` を実機環境で開いて確認する。
- 次の段階の範囲: ユーザーによる実画面チェック、変更のコミット、および P1–P4 の実機受入残件（IME / 200% / `forced-colors` / スクリーンリーダー）の最終確認。
