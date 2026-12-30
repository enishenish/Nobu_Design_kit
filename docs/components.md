# 共通部品の最小契約

共通UI部品（Button、Panel、Field、ControlFrame、Status、および括弧UI部品 Bracket / Checkbox / Radio / Switch / Slider / Progress）を実装済みです。ソースは `src/ui/`、見本は `src/preview/ComponentGallery` と `src/preview/ControlLab` にあります。以下の最小契約を適用しています。

## 共通実装規約

- `className` はすべての共通部品でルート要素に付与し、`[styles.xxx, ..., className].filter(Boolean).join(' ')` で結合します。
- `src/ui/` 側のCSSに `flex: 1` などの親レイアウト前提を持たせません。必要な配置・伸縮は親から `className` を渡して指定します。
- 標準HTML要素をラップする部品は React 19 の `ComponentProps<'button'>` 等で属性と `ref` を受け、制御用プロパティ（`as` 等）がDOMへ漏れないよう分岐で取り除きます。
- `ButtonVariant`、`PanelDensity`、`StatusTone` などのユニオン型および各 `Props` 型を部品モジュールからエクスポートし、呼び出し側で型を再定義しないようにします。

## Button

- ネイティブbuttonを使用。既定のtypeはbutton、送信操作で明示的にsubmitを指定する。
- variantは primary / secondary / danger。面は役割色の `color-mix()` ベース面と上端3pxシマー・左右4pxリム・右下8px斜辺ハイライトによる多層の外縁リム半透明仕上げ（`disabled` 時は均一な3%中立色面へフォールバック）。primaryはオレンジ、secondaryは中立色、dangerは赤い文字・輪郭。左上4px・右下12pxをカットする。
- appearanceはoutlined（既定）/ quiet。quietは非操作時の面（ベース・リム・斜辺・シマーすべて0%）と輪郭を隠し、hover・キーボードfocus・押下では外縁リム付きの役割色を表示する。チャンネル一覧の未選択項目に使い、選択項目はprimaryのoutlinedを使う。カット描画をfeatureへ複製しない。
- primary / secondaryの面・輪郭・文字は別トークン。Lightのprimaryは明るいオレンジの輪郭と本文色の文字、Darkはオレンジの輪郭と文字を使う。secondaryは中立色の着色・輪郭と本文色。Color systemの役割名・用途別見本と対応させる。
- 通常・hover/focus・押下でベース着色と輪郭（2px / 3px / 4px）を変化させ、hover/focus時はリム・シマーを強調し、押下時はベースを深めてリム・シマーを抑える。両テーマで確認する。focusは独立した青緑の外枠を併用、`forced-colors`・`reduced-motion`（`--motion-short: 0ms`）に対応する。文字・輪郭は着色と配置先の面を合成した実際の背景に対して検査する。
- disabled、busy、標準button属性を受ける。busy時は二重実行を防ぎ「送信中…」等の名前を示す。
- キーボードフォーカスを外側へ表示する。カットは装飾層で行い、疑似要素でクリックを妨げない。
- 任意HEX、任意カット量、任意発光等のpropsは公開しない。サイズ分岐は実需要が出てから増やす。
- URLへ移動する操作はa要素を使う。buttonにリンクの役割を混ぜない。必要なら後から見た目を共有する。

## Panel

- 独立した内容をまとめる容器。四隅6pxカット。枠内の全要素へclip-pathを掛けない。
- headerは任意のReactNode。枠内上部に見出し帯を置き、本文と単線で区切る。見出しレベル・ID・aria-labelledbyは呼び出し元が指定する。
- 基本の内側余白は16pxまたは24px。密度の違いを少数の選択肢にする。
- パネル自体をクリック可能にしない。必要な操作を明示したbutton / aとして置く。
- 常にsectionにしない。見出しを持つ内容単位ならsectionと見出し、単なる容器ならdiv。
- パネル内の全要素を再度Panelで囲まない。作品カードも四隅6pxを起点にする。

## Field

- 表示ラベル、入力、補足、エラーを結び付ける部品。見た目のためにlabelを省略しない。
- idとlabel、説明・エラーのID、aria-describedby、aria-invalidを適切に接続する。
- 標準inputとtextareaに必要な範囲だけ対応。React 19の `ComponentProps<'input'>` / `ComponentProps<'textarea'>` を用いてそれぞれのネイティブ属性と `ref` の型を保って入力へ渡し、`className` はルート要素（`.field`）へ適用して親レイアウトからの配置調整に使う。巨大な汎用フォーム基盤にしない。
- 通常枠は四隅4pxの中立色の実線。共通のControlFrameで装飾層を切り欠き、入力本体と外側focusは切り抜かない。`ControlFrame` は `className` を受け取り、伸縮指定は親側に委ねる。textareaのネイティブな縦リサイズに追従する。エラー時は赤い枠に加えて具体的な文言を出す。
- disabledはネイティブ属性を保ち、専用の中立背景・補助本文色と、ラベル内の鍵付き「変更不可」バッジで区別する。輪郭は実線で、破線は使わない。鍵は装飾扱い。変更できない理由は呼び出し元のhintから入力へ関連付ける。
- placeholderは例示であり、ラベルの代わりにしない。
- selectはネイティブを使い、ControlFrameで入力欄と同じ四隅4pxを適用する。複雑な独自選択UIを作らない。テーマ選択のlabelとselectはhtmlFor / idで明示的に接続する。`ControlFrame` は `ComponentProps<'span'>` を継承し、`ControlFrameProps` をエクスポートする。ドロップダウン用の単一選択selectには `appearance: none`、右余白 `var(--space-8)`、および `var(--space-3)` 内側に配置した `currentColor` のCSSシェブロン矢印を適用してWindows / macOS間の矢印位置を揃え、`forced-colors` 環境では `appearance: auto` へ戻す。

## Status

- 種別は success / warning / danger / info / neutral。文字と小さな記号を組み合わせる。
- 接続状態、送信結果、ログの状態を表示できるが、ドメインデータは受け取らない。
- 表示部品それ自体へ一律role=alertを付けない。動的な通知を読む責務は呼び出し元が持つ。
- 通常の結果は穏やかなライブ通知、対応が必要な失敗は明瞭な通知を検討する。再描画で同じ通知を連呼させない。
- 装飾用アイコンは読み上げから外し、文言だけでも意味が伝わるようにする。

## 括弧と光のライン部品（Bracket / Checkbox / Radio / Switch / Slider / Progress）

D40により `src/ui/` へ追加した操作・進捗部品群です。すべて標準HTML要素と React 19 `ComponentProps` を基盤とし、ルート要素へ `className` を付与して各 `Props` 型をエクスポートします。`forced-colors` および `reduced-motion`（`--motion-control: 0ms`）に対応します。

- **Bracket**: 左右括弧の共通装飾ラッパー（`ComponentProps<'span'>`、`BracketProps`）。
- **Checkbox**: ネイティブ `input[type="checkbox"]` と `Bracket` によるチェックボックス（`label`、`indeterminate`、`boxClassName`、`disabled`、`CheckboxProps`）。部品一覧 `07 Controls` に加え、P3 `SeriesChart` の系列選択でも共通利用します。
- **Radio**: ネイティブ `input[type="radio"]` を使い、行全体と補助値（`detail`）を `Bracket` で囲むラジオ選択（`label`、`detail`、`RadioProps`）。
- **Switch**: `input[type="checkbox"][role="switch"]` によるトグルスイッチ（`label`、`onLabel` / `offLabel`、`locked` 時の鍵アイコン＋`disabled`、`SwitchProps`）。
- **Slider**: `input[type="range"]` と `<output>` を組み合わせたスライダー（`label`、`value`、`min` / `max` / `step`、`unit`、`valueDisplay`、`showTicks` による5%刻み21目盛り、`tickLabels`、`SliderProps`）。P3 `SeriesChart` の時間軸スライドでも `valueDisplay` 付きで共通利用します。
- **Progress**: `role="progressbar"` を持つ進捗バー（`value`、`max`、`label`、`statusText`、`complete` 完了時の成功色切替、`showPercent`、`ProgressProps`）。

## 用途固有として始める部品

P2第1回でChatScreen / ChannelList / MessageList / MessageComposerを[src/features/chat](../src/features/chat/ChatScreen/ChatScreen.tsx)に実装しました。ChatScreenは状態と配置、ChannelListは選択・未読・送信状態、MessageListは本文とスクロール、MessageComposerは入力・送信・IME抑止・条件付きフォーカス復帰を担当します。本文を1件ずつPanelで囲みません。

狭幅のチャンネル選択は標準selectです。MessageComposerはFieldのtextareaとref、Buttonのbusy、Statusの失敗表示を使います。送信中だけ入力をdisabledにし、通信失敗を入力不正としてaria-invalidにしません。失敗説明はaria-describedbyで接続し、動的な通知はchat側で管理します。読み上げの実機受入は残っています。

追加調整で、チャンネル見出しの下線と本文との中立色の単線を設けました。選択中はButtonと同じオレンジの4/12pxカット枠。未読ありはSecondaryの基調色を参照する `› 未読 2 ‹` のバッジで件数を太くし、記号だけを読み上げから外します。狭幅はselectの上へ合計未読数を表示します。バッジは非操作要素で、独立ボタンとして扱いません。

チャットの見出し下線と列間（狭幅では上下）の区切りはPanelの枠までつなぎます。内容の余白は共有panel-paddingで保持します。

LogsScreen / LogFilter / LogTable / SeriesChartはP3で[src/features/logs](../src/features/logs/LogsScreen/LogsScreen.tsx)へ（`SeriesChart` の系列選択は共通 `Checkbox` を利用）、PortfolioScreen / ProfileHero / WorksSection / WorkCardはP4で[src/features/portfolio](../src/features/portfolio/PortfolioScreen/PortfolioScreen.tsx)へ実装しました。見た目が似ているだけでuiへ移しません。

## 部品一覧で確認するもの

| 部品 | 並べる状態 | 実操作で確認 |
|---|---|---|
| Button | primary、secondary、danger、disabled、busy、長い名前 | hover、押下、Tabフォーカス、Enter/Space。半透明の着色と太い輪郭、非対称カットを比較 |
| Field | 通常、説明付き、エラー、disabled、textarea、長文 | 入力、ラベルの関連、フォーカス |
| Panel | 16px/24pxの余白、長文、内部に操作を含むもの | カットからのはみ出し、拡大時の欠け |
| Status | 各状態と文言 | 色を見なくても意味が伝わるか |
| 07 Controls（Checkbox / Radio / Switch / Slider / Progress） | 親子 `indeterminate`、Radio、Switch（`locked` 含む）、Slider、Progress（再開 / 一時停止 / 完了） | キーボード操作、状態属性、現在値と完了表示の変化 |

すべて両テーマで確認します。見せかけのhoverクラスやフォーカス枠の静止画だけで操作検査を代用しません。
