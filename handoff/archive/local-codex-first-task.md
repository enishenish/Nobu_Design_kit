# ローカルCodexへの初回タスク

2026-09-17にこのP0/P1範囲を実装しました。現在のリポジトリでは再生成用の指示として使わず、初回依頼の履歴として参照してください。現在地は [計画](../../docs/plan.md)、検証結果は [初版の実施記録](implementation-report-2026-09-17.md) にあります。

このファイルは実装開始時に渡す依頼文です。資料を開いただけで実行する常駐指示ではありません。README.mdとAGENTS.mdがあるフォルダーを作業対象として選んでから、次の文章を渡してください。

## 貼り付ける依頼

このフォルダーにあるDesign Kit v0.3の引き継ぎ資料を読み、P0（開発基盤）とP1（共通部品・部品一覧）を実装してください。

最初にREADME.md、AGENTS.md、docs/source-status.md、docs/design.md、docs/tokens.md、docs/architecture.md、docs/components.md、docs/preview.md、docs/acceptance.md、docs/plan.md、docs/visual-reference.md、handoff/preparation-report-2026-09-17.mdを読んでください。会話の自動引き継ぎは前提にしません。

Vite + React + TypeScript + CSS Modulesを使い、実行時の直接依存はreactとreact-domを基本にしてください。UIライブラリ、CSSフレームワーク、状態管理、ルーター、Storybookは追加せず、素のReactと標準HTML要素を優先します。

既存ファイルを確認し、必要なNode/npm/パッケージの互換性を公式資料で確認して実バージョンを記録してください。Nodeはfnmで管理し、直接インストールしないでください。既存のfnm配下とターミナルのPATHの不一致を先に確認します。資料のあるフォルダーをテンプレートで上書きせず、必要なら別の空フォルダーでreact-tsを生成して取り込んでください。型検査・lint・build・dev・previewのコマンドとロックファイルを用意してください。

共通トークンと両テーマ、Button / Panel / Field / Status、#componentsの部品一覧、プレビュー用のテーマ操作を実装してください。goal-concept.pngの配色・ボタンのハイライトを目指し、過剰な縦線・多重枠・都市背景は省きます。発光等の既存禁止事項を維持し、主操作のオレンジの面と文字・必要な輪郭を別トークンで検証します。中立色の副操作、右下カット、欠けない青緑のキーボードフォーカスも確認します。画像から採用する範囲はdocs/visual-reference.mdを参照し、寸法・動作は文書で具体化します。

初期値として明示された部分は、理由を記録して妥当な調整を行ってください。旧CSS/JSONの原本は未入手です。原本がないことだけでP0/P1を停止せず、現在の初期値を出発点として検査してください。予備計算で基準未達だったDarkのdanger文字とpressed-neutralの組み合わせを採用せず、代替を検証してください。

今回はP0/P1までを完了してください。チャット、ログ、自己紹介の実装は次のタスクです。P1の実画面と残る判断を確認できる状態で報告してください。型検査・lint・buildに加え、両テーマ、キーボード、狭幅、200%拡大を可能な環境で確認し、確認できない項目は理由を記載してください。新しい依存を必要とする場合は、必要性と標準機能での代替を説明してください。

docs/plan.mdと判断記録を更新し、handoff/implementation-report-template.mdに沿って変更内容、確認した受入ID、実行コマンドの結果、スクリーンショット、未確認事項、次の範囲を報告してください。
