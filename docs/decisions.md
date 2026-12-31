# 判断記録

更新日: 2026-12-28。状態は「継承」「初期案」「保留」で区別します。会話で確認できない内容をユーザーの確定指定にしません。

この文書は判断した時点の履歴です。変更は後続の節に追記しており、初期の値・表現が現在も有効とは限りません。現在の規則は [design.md](design.md)、値は [tokens.md](tokens.md)、実装状況と残件は [plan.md](plan.md) を参照してください。

| ID | 判断 | 状態 | 理由・影響 |
|---|---|---|---|
| D01 | 主操作はオレンジ、黄色注意、赤エラー、ミント成功、青緑フォーカス | 継承 | 3用途で色の意味を共有する |
| D02 | 長い直線は中立色、右下だけ小さくカット、常時発光なし | 継承 | 本文・数値・作品を優先する |
| D03 | Vite + React + TS + CSS Modules、依存を抑える | 継承 | ユーザーの技術指定 |
| D04 | 単一アプリにui/features/preview、用途別の画面枠 | 前回構成案を継承 | 共通化と用途固有の密度を両立 |
| D05 | 共有トークンの管理元をCSSにする | 前回構成案を継承 | CSS/JSONの手動二重更新を避ける |
| D06 | 標準select、限定ハッシュ、SVGの少数系列 | 前回構成案を継承 | 汎用機能の自作と追加依存を抑える |
| D07 | Enter改行、Ctrl/Cmd+Enter送信 | 前回構成案を継承 | 日本語入力中の誤送信を抑える |
| D08 | 中立色・書体fallback・本文サイズの出発点を補う | 初期案 | 旧ファイルなしでもP0/P1へ進める。未検証と明記 |
| D09 | queryでtheme/scenario/channel、hashで画面を指定 | 初期案 | 再現URLを一意に説明できる |
| D10 | 送信はチャンネル単位、固定600ms、失敗初回/再試行成功 | 初期案 | 二重送信と状態の再現を検査できる |
| D11 | 失敗後に編集すると古い再試行を解除する | 初期案 | 何を再送するか曖昧にしない |
| D12 | 画面/シナリオ切替で初期化、theme変更では保持 | 初期案 | 見た目比較時に本文を失わず、シナリオは再現できる |
| D13 | 新しい生成画像を参考として添付する | 今回の移行資料の方針 | 旧画像未入手。文書の仕様を優先し、既存案の複製と呼ばない |
| D14 | 初回ローカル実装はP0/P1まで | 今回の開始タスク案 | 部品の描画を固めてからチャットへ展開 |
| D15 | 元v0.3の84件のコントラスト結果を流用しない | 今回の資料整理 | 対象の色・背景・計算結果の原本がない |
| D16 | 正式な名前・ロゴ・配布フォント・作品データ | 保留 | ユーザーの実データ/指定が必要になった段階で決める |
| D17 | goal imageの配色・ボタンのハイライトを目指し、過剰な縦線・多重枠・都市背景を省く | 2026-09-17ユーザー確認 | 主操作を一律に控えめな輪郭型へ寄せる解釈を更新。発光等の禁止、状態色、可読性は維持 |
| D18 | primaryの面と文字を別トークンにし、dangerの基準未達の押下色を避ける | 実装準備時の技術方針 | ハイライトを読みやすく実装する。最終HEXはP1で検証 |
| D19 | 追加Skillを開始の必須条件にしない | 実装準備時の提案 | 既存ブラウザー操作を起点に、反復検証が必要ならPlaywright。今回インストールなし |
| D20 | 既存fnmのNode 24.21.0 / npm 12.0.2を採用 | P0採用 | プロファイルと選択先を確認。予備調査で見つけた別インストール先との不一致を解消 |
| D21 | react-tsを別の空ディレクトリで比較し、ESLintを構成 | P0採用 | 取得した公式テンプレートはOxlintだったが、既存資料の検査契約を維持。実行時はReact / React DOMのみ |
| D22 | 暗い青系の面、primaryの専用面・文字、dangerの専用状態面 | P1採用 | D17/D18を実装。目標の色調と可読性を両立し、予備計算の基準未達を解消 |
| D23 | カットは装飾疑似要素、操作領域は最小2.75rem | P1採用 | 内容とフォーカスを切らず、44pxを起点に長い日英ラベルを折返す |
| D24 | P1は部品一覧・標準のみ。不正URLは説明し、リセットで正規化 | P1採用 | 未実装画面を選択UIへ出さず、URLの問題を確認可能にする。テーマ変更では入力を保持 |
| D25 | 既存のブラウザー操作で初版を検証し、環境依存の残件を記録 | P1採用 | 新しいSkill・テストライブラリは追加なし。確認できない実機条件を合格扱いしない |

## 2026-09-17：goal imageとの整合点検

- D13の「文書を優先」は移行時のチャット比較画像についての判断でした。ユーザー回答に基づきD17を追加し、goal imageの配色・ボタンのハイライトを目標として文書へ取り込みます。以前の主操作は通常輪郭型・中立hover面でしたが、今後はオレンジ系の輪郭と面で表現します。
- D01/D02の状態色・限定カット・発光等の禁止は維持します。画像のオレンジの入力フォーカス、複数角の大きなカット、仮称NEXUSは採用しません。機能範囲もP0–P4のままです。
- 影響先: AGENTS.md、README.md、design.md、tokens.md、components.md、visual-reference.md、source-status.md、plan.md、初回タスク。受入条件はU02/U07を具体化し、U03/U04/U08およびX05–X08もP1で確認します。
- 初期色の90組を予備計算。Darkのdanger文字／pressed-neutralが3.9069:1で通常文字の基準未達でした。最終値は未決定で、P1へ修正条件を引き継ぎます。
- 実画面: アプリ未実装のため未確認。PNG2枚の観察と数値計算を実装の視覚検査の代わりにはしません。

## 2026-09-17：P0/P1初版

- D20: fnm 1.39.0の実際の管理先は `%USERPROFILE%\.fnm`。Node 24.21.0 / npm 12.0.2を採用し、.node-version / engines / packageManager / lockへ記録しました。Nodeの直接インストールやプロファイル変更はしていません。
- D21: Vite 8.3.0、React 19.2.8、TypeScript 6.0.2、ESLint 10.10.0。公式テンプレートを `.work/vite-seed` へ生成して比較し、必要な設定だけ取り込みました。Oxlintは追加せず、ESLintとReact Hooks / Refreshの規則を使用します。別の空ディレクトリでnpm ciとbuildを確認しました。B01–B06に関係します。
- D22: Dark背景を #101820、基本面を #18232Fへ調整。primaryは #FF9B4F / #FFAC70 / #EF8438の面と #301A0Aの文字を採用。dangerのDark押下面は #4A2B37。tokens.cssが管理元で、70組を直接計算し全件合格です。両テーマの通常・hoverを確認。押し続けた実画面は未確認です。U01/U02/U07/U08へ影響します。
- D23: Button / Panelの外枠と内側を疑似要素へ分け、内側の斜辺を線幅×0.5858で補正しました。内容にclip-pathを適用せず、2px + offset 2pxのフォーカスを残します。余白・文字はrem、カットは4px/8px。両テーマ、Tab、狭幅でU03/U04/U05を確認しました。
- D24: URLのtheme > 保存設定 > OS設定。不正themeは未指定扱い。URL直開きは保存設定を書き換えません。リセットは入力・デモ結果・保留タイマーを初期化し、themeを維持。未実装hash / scenario / channelは説明します。600msの保存デモは部品操作の例で、P2の送信実装とは別です。X01–X04のP1範囲へ影響します。
- D25: 1440 / 768 / 390 / 320 CSS px、両テーマ、日英入力、Tab/Enter/Spaceを確認。幅390pxのテーマラベル折返し、エラー解消後の入力位置を修正。200%拡大、forced colors / reduced motionの環境切替、スクリーンリーダー等は実施記録の残件です。新しいSkillは導入していません。

画像・操作・未確認の証拠は [実施記録](../handoff/archive/implementation-report-2026-09-17.md) を参照してください。

## 2026-09-17：D26 初版コミットと輪郭調整

- 初版を `06aaec1` にコミットしました。lockも追跡済みで、B02のGit登録の残件を解消。pushなし。
- ユーザーの追加指定に従い、パネル・カードを四隅6px、ボタンを左上4px・右下12pxのカットへ変更。主ボタンの塗りを廃止し、透明な面と2pxの輪郭を採用しました。D02/D17/D22/D23の形状・塗りに関する判断を更新します。
- タイトルは枠内上部の区切り線付き帯という解釈で実装。配置の任意質問を提示し、回答前はこの配置で進めました。Panelにheaderを追加し、見出しのための多重外枠を作らずに全タイトルを枠内へ配置します。
- ボタンは装飾疑似要素の [polygon(evenodd)](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/basic-shape/polygon) で内部を抜き、親の面を透過します。文字・外側のfocusは切りません。hoverは3px、押下は4pxを内側へ描き、操作領域の寸法を維持します。
- 未使用の状態面トークンを削除し、現在の背景と文字・枠62組を再計算して全件合格。初版70組の記録は履歴として保持しました。
- 両テーマ・狭幅・キーボードを実画面で確認。押し続けた状態、200%拡大、支援設定等は残件です。[調整の実施記録](../handoff/archive/outline-revision-2026-09-17.md) に記載しました。

## 2026-09-17：D27 半透明着色とDark背景の調整

- ユーザーの追加指定により、D26の完全に透明なボタン面を薄い半透明着色へ変更。通常から色を乗せ、hover・キーボードfocus・押下で濃くします。形状・太枠・外側focusは維持します。
- primaryの着色は--color-primary-surface、副操作は--color-control-border、dangerは--color-danger。主・副は8% / 16% / 22%。dangerは同じ濃さだと文字の基準を下回るため4% / 8% / 12%。disabled/busyは中立色3%で、色と輪郭の変化を止めます。共通値はtokens.cssに集約しました。
- Darkを背景 #101820 → #0C1518、基本面 #18232F → #162226、上位面 #202F3D → #1E2C31へ変更。全体を一段暗く、わずかに緑へ寄せます。Lightの面は変更しません。
- 合成色のコントラスト検査を追加。浮動小数点のsRGB合成結果から比率を求め、丸める前に判定して176組すべて合格。以前の62組の記録は保持しました。
- フォームの形状については意見を求められたため、左上・右下2〜3px程度の小さなカットを提案しました。ボタンの大きなカットと差をつけ、入力領域・focus・textareaのリサイズ操作を保つ条件です。採用確定ではなく、今回は実装していません。
- 検査と残件は [着色の実施記録](../handoff/archive/tint-revision-2026-09-17.md) に記載しています。

## 2026-09-17：D28 カット整合点検とLightの識別改善

- 外形カットはButton左上4px / 右下12px、Panel・カード四隅6px。Field / select / textareaは0pxで、現行仕様と実装は一致しています。D26の数値はユーザーの「軽く・大きく」という指定を実装時に具体化した値で、数値そのものの指定ではありません。旧8pxは不使用。内側の線幅補正を別のカット種類には数えません。
- 統一感を優先し、D27のフォーム用2〜3pxという追加寸法の提案は取り下げます。小4px・大12pxの2段階への整理を提案し、この点検では形状を変えていません。採用時はPanelを6pxから4pxに揃え、フォームのカット有無は別途判断します。
- Lightのprimary文字と輪郭に共用していた #96500Bが、Color systemの面色 #FF9B4Fより茶色に見えていました。輪郭を専用トークン #C76312、主ボタン文字を本文色 #202A35へ分離。面の元色と着色率は維持し、Color systemに面・輪郭・文字を明示します。Darkは参照トークンで従来の配色を維持します。
- Fieldのdisabledは、専用中立面（Dark #243239 / Light #DCE3E9）・破線・鍵付き「変更不可」バッジを表示。ネイティブdisabledとラベル関連付けを維持し、部品一覧に変更できない理由のhintを加えました。
- U01/U02/U04–U07、X05/X07の変更範囲を確認。型・lint・build、182組の数値検査は成功。両テーマ1440px / 320px、focus、disabledを飛ばすTab順を確認。200%拡大や支援設定などの残件は [実施記録](../handoff/archive/light-clarity-review-2026-09-17.md) に記載しています。

## 2026-09-17：D29 フォーム四隅4px・変更不可の実線化・パネル間隔

- ユーザーが4 / 6 / 12pxの3種類維持とフォーム四隅4pxを指定したため、D28の2段階への整理案は不採用。--cut-fieldは--cut-control-startを参照し、新しい数値を追加しません。Button / Panelの寸法は維持します。
- 変更不可の破線は別の雰囲気を生むため廃止。中立面をDark #283A40 / Light #D5DEE5へ調整し、通常入力との明暗差を広げます。控えめな文字色・実線・既存の鍵付き表示と説明、disabled属性を維持します。
- input / textarea / selectにControlFrameを共有。疑似要素の面と輪郭だけを四隅4pxで切り、入力本体と外側focusを切り抜きません。ネイティブtextareaの縦リサイズとselect操作を保ちます。forced colorsではネイティブの実線枠へ戻します。
- 部品一覧の通常間隔24pxに対し、panelSamplesだけ16pxでした。24pxに揃え、panelSectionをgridにして内側のパネルも行の高さへ追従させます。パネル内部の16px / 24pxという密度は維持します。
- 型・lint・build、182組の色検査が成功。両テーマ1440 / 768 / 390 / 320px幅、Tab、入力、focus、textareaリサイズを確認。U01/U03–U07、X05/X07に関係します。200%拡大・支援設定等の残件は [実施記録](../handoff/archive/form-spacing-revision-2026-09-17.md) に記載しました。

## 2026-09-17：D30 Secondaryの役割定義とコード品質整理

- 初期コミット194b78dのdesign.md / tokens.mdを確認。副操作は中立色、ミント系は成功という規定で、専用のSecondary HEXはありませんでした。Neutralを色の基調、Secondaryを副操作の役割として分けます。旧v0.3 CSS / JSONは未入手のままです。
- 基調値--color-neutral-accentをDark #8394A6 / Light #667788とし、通常枠・Secondaryの面・輪郭は別の役割名から参照。Secondary文字は本文色を参照します。既存の色調・8% / 16% / 22%の着色・2 / 3 / 4pxの輪郭・独立focusは維持します。D27の副操作がcontrol-borderへ直接依存する構成を更新しました。
- 未定義クラスの直接原因はButtonのsecondary CSS規則欠落でした。意味のあるsecondary規則を追加し、パレットの役割名と面・輪郭・文字見本も揃えました。320pxで見つかった単語途中の折返しは、360px以下でパレットを2列にして解消しました。
- 保存処理・結果ID・タイマー破棄をuseGalleryDemoへ、表示文言・tone・見本データをgalleryContentへ分離。UIは型付き結果IDで表示を引きます。文言の一致判定を廃止し、リセット・重複開始防止・入力保持を維持しました。
- JSXを読みやすく整形し、未使用data-control・重複CSSを除去。Fieldの制御用asをネイティブ要素へ渡さず除くため、ESLintはrestで除外するプロパティだけを未使用変数の検査から外します。通常の未使用変数は引き続きエラーです。
- 色レポートは--reportで出力先を明示し、既存ファイルへ上書きしない構成へ変更。履歴の固定パスを廃止しました。既存レポート指定時の失敗とハッシュ不変も確認しています。
- B03/B05、U01/U02/U04–U07、X04/X05/X07に関係します。型・lint・build・188組、両テーマ・各幅・キーボード・保存とリセットを確認。検査範囲と残件は [実施記録](../handoff/archive/secondary-cleanup-2026-09-17.md) を参照してください。

## 2026-09-17：D31 P2の計画と状態境界（実装前の案）

- P1調整を集約した`4f4d7de`を基点に、[P2計画](../handoff/archive/p2-plan.md)を作成。D14のP0/P1初回タスクは終了済みとし、次の実装範囲をチャットへ進める案を記録します。今回はアプリ実装・依存追加・commit / pushなし。
- 計画1回＋実装・検証2回を推奨。D10–D12の送信・再試行・初期化を第1回で一体として作り、第2回にURL/previewとの統合確認、両テーマ・操作・実機検証を集めます。S1の修正はURL拡張前、S2は併せて行う整理です。
- D24のP1境界からP2へ拡張する際、rawのURL指定と実効画面を分けます。channel/theme変更ではfeatureを保ち、画面/scenario変更とresetで破棄する案です。直開きの不正値は元URLと説明を保持し、明示操作時の正規化で履歴ループを防ぎます。
- 未指定だった細部は計画書の推奨案として明示しました。非表示チャンネルでも自分の送信は未読を増やさない、未編集の失敗はショートカットも同IDの再試行、シナリオ選択はdesignへ戻す、成功時刻は全チャンネル共通カウンターとする案です。新しいユーザーの確定指定や実装済みの挙動とは扱いません。
- 影響予定: app / preview / 新規chat feature、必要最小限のField契約、interactions / fixtures / preview / acceptance。C01–C14、X01–X09とP1の変更範囲を確認します。現時点のアプリとデザイン値は変えていません。実画面・実機は今回未確認です。

## 2026-09-17：D32 P2第1回の状態・画面・最小URL接続

- 第一弾実装の依頼を受け、D31の分割に沿って状態・固定データ・モックと、画面・App接続を並行作業し統合しました。送信・失敗・再試行・編集・古い完了の排除は同じ回に実装。確認用設定の独立部品化などは第2回で必要性を評価します。
- D31の推奨事項を実装判断として採用しました。自分の送信は非表示チャンネルでも未読を増やさず、未編集の失敗はショートカットも同IDの再試行、シナリオ変更・リセットはdesignへ戻り、成功時刻は全チャンネル共通の成功カウンターを使います。個々の細部がユーザーから直接指定されたとは扱いません。
- 世代・チャンネル・操作ID・試行回数を照合し、完了本文は送信時のスナップショットを採用します。タイマー取消とcallbackの無効化、reducerでの拒否を重ねます。StrictModeのcleanup後も現在のpendingから再開できます。Node標準のテストで重要な経路を20件確認し、依存を追加しません。
- S1はハッシュ遷移を止めて現在のmainへ移動し、実効画面をkeyに使って解消。S2はLightの同値2定義を除き、rootから継承します。色・形の採用値は変えていません。Fieldはネイティブrefを渡せる型へ最小拡張しました。
- 本文のスクロールと入力を分け、チャンネル別の読書位置を保持します。送信開始後に別操作へ移った場合はフォーカスを戻しません。検証中のチャンネル切替で見つかった兄弟keyの重複と、開始キー自身がフォーカス復帰を取り消す問題を修正。待機中の通知と結果通知も分離しました。
- 影響範囲はapp / features/chat / Field / tokensと関連文書。型・lint・build、20テスト、色188組が成功し、両テーマ・主要操作・狭幅を確認しました。C05、X06/X08/X09等を含む実機受入と、URL/履歴の全経路は残件です。[第1回の実施記録](../handoff/archive/p2-core-2026-09-17.md)へ根拠と次の範囲を記録しました。

## 2026-09-17：D33 チャンネル選択・区切り・未読の強調

- ユーザーの追加指定により、選択中のチャンネルをButtonと同じ左上4px・右下12px、通常2pxのオレンジ輪郭と半透明面で囲みます。未選択は通常枠なしとし、Buttonへappearance=quietを追加してカット処理を共用。選択切替でDOMのbuttonを置き換えず、focusを保持します。
- チャンネル見出しに中立色の下線、本文との間に中立色の単線を追加。狭幅では上下の区切りへ変えます。外側Panelを増やさず、本文側の見出しを維持します。
- ユーザー案の `> <` を小さな `› ‹` へ整え、Secondaryの薄い面と太い件数を持つ未読バッジにしました。未読専用の色役割をSecondaryへ参照させ、選択・主操作のオレンジと分けます。狭幅は合計件数を表示し、読み終えて0になると消します。件数消去で行が縮まない余白を確保します。
- 確認への回答が「未読ありの見た目を強調する」だったため、固定初期未読を使い、受信ボタンやイベントは追加しません。受信のライブ通知を実装したとは扱いません。
- 対象はChannelList、ChatScreenの配置、Buttonの表示契約、tokens、コントラスト検査と関連仕様。色200組と主要操作を確認し、実機200%・支援環境等は未確認として保持。[実施記録](../handoff/archive/channel-revision-2026-09-17.md)

## 2026-09-19：D34 内部区切りをPanelの枠へ接続

- ユーザー指定により、D33の内側へ引いた区切りを外枠まで延長。通常Panelの見出しと整合させます。
- ChatScreenの配置をPanelの内側全面へ広げ、列側へ内容余白を置きます。見出し下線と狭幅の上下区切りも枠まで接続。共有のpanel-paddingを使い、共通Panelの契約は変更しません。
- U03/U04、X05/X07の変更範囲を両テーマ・1280/320px・Tabで確認。型・lint・build成功、200%と実機受入は残件。[実施記録](../handoff/archive/panel-dividers-2026-09-19.md)。

## 2026-12-24：D35 構造整理（S1/S2解消）・共通UI/CSS規約の明文化

（[構造整理の実施記録](../handoff/refactoring-conventions-2026-12-24.md) 作成時の番号 D31 を P2 ブランチ統合時に D35 へ採番）

- P2以降の展開に備えたコード冗長性・流用性チェックの結果を受け、構造点検（2026-09-17）で残件となっていた S1（未実装ハッシュ上のスキップリンクによる入力初期化）と S2（Lightテーマの同値トークン重複 `--color-primary-surface` / `--color-on-primary`）を解消しました。
- URL解析で `requestedScreen` とフォールバック済み `activeScreen` を分離し、`App.tsx` の画面再マウント用 `key` には `activeScreen` を使用します。スキップリンクは `event.preventDefault()` でハッシュ書き換えを抑止し、`#main-content`（P1単体時は `#components`）へのフォーカス移動のみ行います。
- 共通UI（`src/ui/`）の流用性と契約を統一するため、`className` のルート付与統一（`filter(Boolean).join(' ')`）、`ControlFrame` からの `flex: 1` 除去と `className` 対応、React 19 `ComponentProps<...>` への移行（`ref` 対応）、`ButtonVariant` / `ButtonAppearance` / `PanelDensity` / `StatusTone` 等ユニオン型と `Props` 型のエクスポートを実施しました。
- CSSの保守性向上として、`ControlFrame.module.css` / `Panel.module.css` の `::before`・`::after` に重複していた 8 頂点 `clip-path` 式をローカル変数 `--cut` で共通化し、親CSSからのタグ依存セレクター（`.panelSamples button` / `.settingsControls > button`）を明示的なクラスへ置換しました。また `font:` ショートハンドによる `line-height` リセットの揺れ、中間ウェイト（550/650 → 600）、ブレークポイント（1080px / 720px、狭幅例外 360px）、複数行フォーマットを統一しました。
- `scripts/check-contrast.mjs` は出力・検査仕様を変えずに、5重ネストを責務別関数へ分割して複雑度を下げました（統合時はP2のチャンネル・未読12組を加えた200組を検査）。
- これらの設計・記述ルールを `AGENTS.md`・`docs/architecture.md`・`docs/components.md` に明文化しました。B03/B05、U01–U07、X04/X07 に関係します。

## 2026-12-24：D36 `typescript-eslint` strictTypeChecked 導入と実画面再確認

（[構造整理の実施記録](../handoff/refactoring-conventions-2026-12-24.md) 作成時の番号 D32 を P2 ブランチ統合時に D36 へ採番）

- `eslint.config.js` に既存の `typescript-eslint` の型情報付き厳格ルール（`strictTypeChecked` + `projectService: true`）を有効化し、未使用変数・未使用import・冗長な条件分岐（`no-unnecessary-condition`）・非nullアサーション等を継続検査できる構成にしました。JSX のイベントハンドラー短縮記法（`onClick={() => ...}`）のみ `ignoreArrowShorthand: true` で許容しています。
- `src/main.tsx` の `document.getElementById('root')!` を明示的な null ガードへ、`src/app/App.tsx` および `src/features/chat/` のテンプレートリテラル内数値を `String(...)` へ修正し、`MessageComposer.tsx` の非推奨 `keyCode === 229` を削除して型安全な `isComposing` / `composing.current` へ揃えました。
- Orca 内蔵ブラウザー（Chrome 156 / Electron 45.6.1）で `npm run preview`（`http://127.0.0.1:4173/`）を実画面検証し、S1 解消・S2 解消・`ControlFrame` 伸縮制御・`--cut` `clip-path`・busy/リセット・1440/768/390/320px レイアウト・Tab フォーカス・コンソールエラー 0 件を確認しました。

## 2026-12-25：D37 P3（ログ検索・状態フィルター・小規模SVGグラフ）の実装

- `src/styles/tokens.css` へ操作・状態色から独立した `--chart-series-1` / `2` / `3`（Dark `#5ec9d6` / `#e6b35c` / `#b39ddb`、Light `#0e6b78` / `#8f5314` / `#5a43a8`）を定義し、`scripts/check-contrast.mjs` で両テーマ×3系列×3背景（18組）を加えた計218組のコントラスト検査（全件5.42:1以上）を実施しました。
- `src/features/logs/` に固定サンプル（`default` / `empty` / `long-content`）、純粋検索・絞り込み・0起点Y軸スケール・終端ラベル重なり回避ロジック（`logsState.ts` + `logsState.test.mjs` 8件）、チェックボックス切替（色・線種・マーカーの固定対応）・テキスト要約・同じ値の数表を備えた `SeriesChart` / `LogFilter` / `LogTable` / `LogsScreen` を実装し、`src/app/` へ `#logs` 画面・URL境界テスト（`test:chat` 計24件）を統合しました。
- 外部グラフライブラリやランダム/実時刻データを使用せず、ログと時系列値が独立した固定サンプルである旨を画面へ明記しています。`L01`–`L05`、`X01`–`X05`、`X07`、`X08` `reduced-motion` をOrca内蔵ブラウザーで確認し、200%拡大・`forced-colors`・スクリーンリーダーは実機残件として保持しています（[P3の記録](../handoff/p3-logs-2026-12-25.md)）。

## 2026-12-25：D38 リファクタリング監査指摘の取り込みと P3/P2/P1 再確認

- `refactoring-check` ワーカーの監査指摘を取り込み、以下を実施しました：
  - `MessageList.tsx` のスクロール位置通知を内部 `useRef` 保持＋アンマウント時（チャンネル切替時）1 回書き戻しへ変更し、スクロール中の `ChatScreen` 全体再描画と二重スクロール効果を解消。
  - `chatTypes.ts` / `chatState.ts` / `useChat.ts` で `isSameChatOperation` と `getMatchingPending` を導入し、操作一致判定の重複とデッドブランチを除去。
  - `ChannelList.tsx` / `chatContent.ts` でチャンネル表示用ビューモデルを 1 箇所へ統合し、`MessageComposer.tsx` で `hasDraft` と `restoreFocus` リセットを整理。
  - チャット CSS Modules 4 ファイルの規約統一（`.actions button` / `.header > span` のタグセレクター廃止、`font:` ショートハンド展開、ウェイト `650`→`600`、ブレークポイント `1000px/700px`→`1080px/720px`、複数行整形）、`ComponentGallery.module.css` の `.sampleId` 重複統合と `font-weight: 300`→`400`、`Button.module.css` の共通基底宣言統合と複数行整形。
  - `previewLocation.ts` / `previewState.ts` / `App.tsx` で `isPreviewScreen` 追加と `createPreviewUrl` への既パース結果渡しにより二重パースを解消。`check-contrast.mjs` に `requireColor` / `getOpacity` 検証ヘルパーを追加。
  - `eslint.config.js` に `no-restricted-imports` を追加し、`app/preview -> features -> ui` および feature 間の依存境界を機械的に保護。
- 取り込み後に CLI 全検査（`typecheck` / `lint` / `test:chat` 24件 / `test:logs` 8件 / `check:contrast` 218組 / `build`）、`jscpd --health`（`75 B`、duplication 90 / dead-code 56 / complexity 84）、および Orca 内蔵ブラウザーでの P3・P2（スクロール復元と 720px 狭幅切替）・P1 回帰確認を実施し、全件 PASS を確認しました（[P3の記録](../handoff/p3-logs-2026-12-25.md)）。

## 2026-12-25：D39 P4（自己紹介・作品表示）の実装

- `src/features/portfolio/` に固定サンプル（`default` / `empty` / `long-content`）、純粋ロジック（`portfolioState.ts` + `portfolioState.test.mjs` 6件）、広い余白の `ProfileHero`、四隅 6px パネルの `WorkCard`、タグ絞り込み・空状態を備えた `WorksSection`、`PortfolioScreen` を実装し、`src/app/` へ `#portfolio` 画面・URL境界テスト（`test:chat` 計 25 件）と ESLint 境界ルールを統合しました。
- 作品への主要操作（P02）は、ハッシュ `#portfolio` を壊さずに作品一覧セクションへスクロール＋フォーカス移動する主要リンクに加え、モーダルを使わないインライン詳細展開とタグ絞り込みを採用しました。外部リンク未設定時は架空 URL へ飛ばさず「リンク準備中（サンプル）」を通常テキスト表示し、`resolveWorkLink` で不正スキームを拒否します。
- 既存の 218 組検証済みトークンのみを使用し、新規色トークンや外部依存は追加していません。`P01`–`P03`、`X01`–`X05`、`X07`、`X08` `reduced-motion` を Orca 内蔵ブラウザーで確認し、200%拡大・`forced-colors`・スクリーンリーダーは実機残件として保持しています（[P4の記録](../handoff/p4-portfolio-2026-12-25.md)）。

## 2026-12-26：D40 「括弧と光のライン」共通 UI 部品の取り込みと Light テーマ生成

- ユーザーの提供案（`temp/bracket-ui-source/bracket-ui/`）を基に、`src/ui/` へ `Bracket` / `Checkbox` / `Radio` / `Switch` / `Slider` / `Progress` の 6 部品を追加しました。
- 従来の「常時発光禁止」ルールを見直し、**パネル外枠やボタン等の常時装飾発光は引き続き禁止しつつ、括弧UI（Checkbox / Radio / Switch / Slider / Progress）の選択中・現在値インジケーターに限って控えめな光彩（`--control-glow` / `--control-complete-glow`）と内光グラデーション（`--control-wash`）を許可**するルールへ更新しました。
- `temp/` に含まれていなかった Light テーマ用の配色（`--color-control-bracket-subtle: #b56522`, `--color-control-mark: #96500b`, `--color-control-thumb-off: #4a5c6d` 等）を新規生成し、`scripts/check-contrast.mjs` で 22 組を追加した計 240 組すべてのコントラスト基準達成を確認しました（[240組の検証](../handoff/contrast-controls-2026-12-26.md)）。
- 部品一覧に `07 Controls`（サウンド設定見本）を追加し、P3 `SeriesChart` のチェックボックスを新 `Checkbox` 部品へ統合しました（[実施記録](../handoff/controls-bracket-2026-12-26.md)）。

## 2026-12-26：D41 ドキュメント整合性監査と履歴アーカイブ整理

- リポジトリ全体のドキュメントを実コード（`package.json`、`eslint.config.js`、`scripts/check-contrast.mjs`、`src/styles/tokens.css`、`src/ui/*`、`src/preview/*`、`src/features/*`）と照合し、日付（`2026-12-26`）、コントラスト検査数（`240` 組）、単体テスト件数（`test:chat` 25 / `test:logs` 8 / `test:portfolio` 6）、`07 Controls` および括弧UI部品（`Bracket` / `Checkbox` / `Radio` / `Switch` / `Slider` / `Progress`）、P1–P4 の実装済み状況、Vite 既定ポート（`5173` / `4173` 基準）の記述を最新化しました。
- `eslint.config.js` の `globalIgnores` から削除済み `temp/` の指定を除去し、`FILES.md` の重複行（`refactoring-conventions-2026-12-24.md` / `refactor-*.png`）を整理しました。
- 現行仕様（`docs/`）と現行マイルストーン記録（`handoff/` 直下）を見分けやすくするため、完了済みの `docs/p2-plan.md` および過去の中間修正記録・旧コントラスト表計 29 ファイルを無欠損で `handoff/archive/` へ移動して索引（[handoff/archive/README.md](../handoff/archive/README.md)）を作成し、`docs/sources.md` の公式資料表を [source-status.md](source-status.md) へ統合して全相対リンクを更新しました。
- 実機受入未確認項目（`C05` 実機日本語IME・Mac `Cmd+Enter`、`X06` 200%拡大、`X08` Windows `forced-colors`、`X09` スクリーンリーダー、Firefox/Safari）はすべて未確認のまま維持しています（[文書監査の記録](../handoff/docs-audit-2026-12-26.md)）。

## 2026-12-26：D42 Button の外縁リム半透明仕上げの採用（`2a78cba`）

- 従来の均一な `.button::after` 単一不透明度塗りに代え、`color-mix()` による薄いベース面＋上端3pxシマー＋左右4pxリム＋右下8px斜辺ハイライトの多層外縁リム半透明仕上げを採用しました。中央を暗く落とすウォッシュや外向きの発光は使いません。
- `src/styles/tokens.css` に `--button-edge-top: 3px`、`--button-edge-side: 4px`、`--button-edge-chamfer: 8px` を追加しました。既存の `--button-tint-*` / `--button-danger-tint-*` / `--button-tint-disabled-opacity` は、`scripts/check-contrast.mjs` における保守的合成コントラスト境界、`ChannelList` の未読バッジ、および `Button:disabled::after` の均一3%フォールバック向けに維持しています。
- 2px / 3px / 4px の輪郭太さ遷移、不透明な文字・輪郭、独立した青緑外側フォーカス、`forced-colors` および `reduced-motion` 対応は維持しています。

## 2026-12-27：D43 他プロジェクト向けライブラリ配布・機械的ガードレール検査・AI利用スキルの整備

- 他プロジェクトおよび AI ハーネスから本デザインキットを安全に再利用できるよう、既存のプレビューアプリ（`npm run build`）とは別にライブラリ配布構成を追加しました。
  - 公開入口 [src/ui/index.ts](../src/ui/index.ts)、ライブラリビルド設定 [vite.lib.config.ts](../vite.lib.config.ts) / [tsconfig.lib.json](../tsconfig.lib.json)、および CSS 統合スクリプト [finalize-lib-css.mjs](../scripts/finalize-lib-css.mjs) により、`dist-lib/` へ ESM モジュール・型定義（`.d.ts`）・結合済みスタイルシート（`styles.css`, `tokens.css`, `base.css`, `components.css`）を出力します（`npm run build:lib`、`package.json` の `exports` / `peerDependencies` 設定済み）。
- AI が利用先プロジェクトで生の HEX 色、`border-radius`、`font:` ショートハンド、破線 disabled、独自グロー、非標準ブレークポイント、生の `<input type="checkbox|radio|range">` / `<progress>` を書いてしまう逸脱を機械的に検出するため、外部依存ゼロの CLI [check-design-kit.mjs](../skills/nobu-design-kit/scripts/check-design-kit.mjs)（`bin`: `design-kit-check`）と単体テスト [check-design-kit.test.mjs](../scripts/check-design-kit.test.mjs) を追加しました（本リポジトリ自身も `npm run check:design-kit` の `--self` モードで検査可能）。
- 利用先での AI 向け運用ガイドとして、段階的開示（progressive disclosure）構成のスキル [skills/nobu-design-kit/SKILL.md](../skills/nobu-design-kit/SKILL.md) および `references/`（部品 API・トークン早見表・利用先 `AGENTS.md` 導入テンプレート）をリポジトリ内へ整備しました。

## 2026-12-28：D44 統一バージョニング（v0.2.0）とスキルライフサイクルCLI（design-kit-skill）の採用

- **背景**: 他プロジェクトから `design-kit` および `nobu-design-kit` スキルを読み込んで利用するにあたり、パッケージ本体・スキル・静的チェッカー・UI表示のバージョン不整合を防ぎ、導入後の更新・状態確認・アンインストールを安全に行える仕組みが必要になった。
- **決定**:
  1. 配布バージョンを `0.2.0`（SemVer）に統一し、`CHANGELOG.md` と `npm run check:version`（`scripts/check-version.mjs`）で `package.json` / `package-lock.json` / `TOOL_VERSION` / `SKILL.md` / `README.md` の同期を機械検証する。アプリヘッダー表示は `vite.config.ts` の `__APP_VERSION__` 注入により自動追従させる。
  2. `package.json` に `prepare: "npm run build:lib"` を追加し、`react` / `react-dom` を `dependencies` から `devDependencies`（`peerDependencies: ^19.0.0` は維持）へ移して消費側の React 重複インストールを防止する。
  3. `scripts/manage-skill.mjs`（`bin: design-kit-skill`）を追加し、`install` / `update` / `status` / `uninstall` と `.design-kit-skill.json` マニフェストによる非管理ディレクトリ誤削除防止を実装する。
  4. `check-design-kit` に `--version` と `node_modules/design-kit/package.json` とのメジャー（`0.x` ではマイナー）不一致警告を追加する。
- **影響**: 1–2プロジェクトでの実地検証後に `v1.0.0` へ昇格可能な配布基盤が整う。

## 2026-12-30：D45 ControlFrame 内 select の矢印位置の OS 間統一

- **以前の内容**: `ControlFrame.module.css` の `<select>` は `appearance: none` を指定せず、Chromium 既定の矢印描画に委ねていたため、macOS では矢印が右枠線直前に張り付き、Windows と比べて右寄りになっていた。
- **新しい内容**: `src/ui/ControlFrame/ControlFrame.module.css` でドロップダウン用の単一選択 `<select>`（`:not([multiple]):not([size])` および `[size='1']`）に対し、`appearance: none`、右余白 `var(--space-8)`、右端から `var(--space-3)` 内側へ配置した `currentColor` ベースの CSS `linear-gradient` シェブロン矢印を適用した。`@media (forced-colors: active)` では `appearance: auto`・`padding-inline-end: var(--space-3)`・`background-image: none` へ戻す。
- **理由**: TSX・トークン・公開 API を変えずに CSS 1 ファイルの最小変更で Windows / macOS 間の矢印位置と余白を一致させ、生 HEX 色禁止や `forced-colors` 対応の規則も維持するため。
- **影響**: `src/ui/ControlFrame/ControlFrame.module.css`（確認用設定・`LogFilter`・狭幅 `ChannelList` および `dist-lib/` の全 `<select>` に反映）、[components.md](components.md)（関連受入 ID: `U01` / `U04` / `U05` / `U07` / `X05` / `X07` / `X08`）。
- **確認結果**: 自動検査 11/12 項目が合格（`build:lib`, `typecheck`, `lint`, `test:chat` 25件, `test:logs` 11件, `test:portfolio` 6件, `check:contrast` 240組, `check:design-kit`, `check:version`, `test:guardrails` 12件, `build`；なお `test:skill` は macOS の `os.tmpdir()` `/var`→`/private/var` シンボリックリンクに起因する既知の環境差 4/13 件で未変更）。Orca 内蔵ブラウザー（macOS）で 1440×900（Dark `#components`・Light `#logs`）と 390×844（Dark `#chat` 狭幅チャンネル選択含む）、`#screen-select` へのフォーカス枠表示、およびコンソールエラー 0 件を確認済み。Windows 実機での目視比較・Windows `forced-colors` 実機・200% 拡大・Firefox/Safari は未確認。

## 2026-12-30：D46 単一選択専用の軽量共通 Select 部品（src/ui/Select/）の追加

- **以前の内容**: 確認用設定（画面・シナリオ・テーマ）・狭幅チャンネル選択・ログ状態フィルターはすべてネイティブ `<select>` を `ControlFrame` で囲み、候補リストの描画は OS / ブラウザー標準に委ねていた（D45 で閉じた状態のシェブロン位置のみ統一）。
- **新しい内容**: 検索入力や複数選択を持たない単一選択専用の軽量リストボックス部品 `Select`（`src/ui/Select/Select.tsx` / `Select.module.css` / `selectState.ts`）を 12 番目の共通公開部品として新設し、アプリ内 5 箇所の `<select>` および `ComponentGallery`（`04 Fields`）へ適用した。既存の `ControlFrame` + `<select>` 互換スタイルは後方互換のため維持する。
- **理由**: macOS Safari / Chrome / Windows 間でネイティブ `<select>` のポップアップが OS 標準（角丸メニュー）のまま残り、Design Kit の 45 度カット・ダーク／ライト配色と揃わない問題を解消するため。複雑な汎用コンボボックスを作らない原則を維持しつつ、単一選択リストボックスにスコープを限定して `createPortal`（親 `clip-path` 切り抜き回避）・上下反転／スクロール追従・キーボード操作（`Enter` / `Space` / `↑` `↓` / `Home` `End` / `Esc` / `Tab` / 先頭文字タイプアヘッド）・`forced-colors`・`reduced-motion` を実装し、純粋ロジックを `selectState.test.mjs`（4 件）で固定した。
- **影響**: `src/ui/Select/`、`src/ui/index.ts`、`src/app/App.tsx`（共通部品数 `12`）、`src/features/chat/ChannelList/ChannelList.tsx`、`src/features/logs/LogFilter/LogFilter.tsx`、`src/preview/ComponentGallery/ComponentGallery.tsx`、`package.json`（`test:select`）、`scripts/check-design-kit.test.mjs`、関連ドキュメント（関連受入 ID: `U01` / `U04` / `U05` / `U07` / `X05` / `X07` / `X08`）。

## 以後の記録形式

日付、変更する判断ID、以前の内容、新しい内容、理由、影響するファイル/受入ID、実画面での確認結果を短く追記します。初期値の調整とデザイン方針の変更は区別します。
