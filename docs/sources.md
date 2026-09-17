# 参照資料

確認日: 2026-09-17。実装開始時に互換性や必要な版を再確認してください。公式資料は技術上の判断を支えるもので、今回の配色・形・余白を公式推奨だと示すものではありません。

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

この表とは別に、デザインの一次資料は本会話に提示されたv0.3の説明です。過去ファイルと今回の再整理の違いは [source-status.md](source-status.md) を参照してください。
