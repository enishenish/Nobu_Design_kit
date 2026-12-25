# 共通部品の最小契約

P1のButton、Panel、Field、Statusと部品一覧を実装済みです。ソースはsrc/uiとsrc/preview/ComponentGalleryにあります。以下の最小契約を初版に適用しています。

## 共通実装規約

- `className` はすべての共通部品でルート要素に付与し、`[styles.xxx, ..., className].filter(Boolean).join(' ')` で結合します。
- `src/ui/` 側のCSSに `flex: 1` などの親レイアウト前提を持たせません。必要な配置・伸縮は親から `className` を渡して指定します。
- 標準HTML要素をラップする部品は React 19 の `ComponentProps<'button'>` 等で属性と `ref` を受け、制御用プロパティ（`as` 等）がDOMへ漏れないよう分岐で取り除きます。
- `ButtonVariant`、`PanelDensity`、`StatusTone` などのユニオン型および各 `Props` 型を部品モジュールからエクスポートし、呼び出し側で型を再定義しないようにします。

## Button

- ネイティブbuttonを使用。既定のtypeはbutton、送信操作で明示的にsubmitを指定する。
- variantは primary / secondary / danger。面は役割色の半透明着色。primaryはオレンジ、secondaryは中立色、dangerは赤い文字・輪郭。左上4px・右下12pxをカットする。
- primary / secondaryの面・輪郭・文字は別トークン。Lightのprimaryは明るいオレンジの輪郭と本文色の文字、Darkはオレンジの輪郭と文字を使う。secondaryは中立色の着色・輪郭と本文色。Color systemの役割名・用途別見本と対応させる。
- 通常・hover/focus・押下で着色を濃くし、輪郭も2px / 3px / 4pxにする。両テーマで確認する。focusは独立した青緑の外枠を併用。文字・輪郭は着色と配置先の面を合成した実際の背景に対して検査する。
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
- P1では標準inputとtextareaに必要な範囲だけ対応。巨大な汎用フォーム基盤にしない。`className` はルート要素（`.field`）へ適用し、親レイアウトからの配置調整に使う。
- 通常枠は四隅4pxの中立色の実線。共通のControlFrameで装飾層を切り欠き、入力本体と外側focusは切り抜かない。`ControlFrame` は `className` を受け取り、伸縮指定は親側に委ねる。textareaのネイティブな縦リサイズに追従する。エラー時は赤い枠に加えて具体的な文言を出す。
- disabledはネイティブ属性を保ち、専用の中立背景・補助本文色と、ラベル内の鍵付き「変更不可」バッジで区別する。輪郭は実線で、破線は使わない。鍵は装飾扱い。変更できない理由は呼び出し元のhintから入力へ関連付ける。
- placeholderは例示であり、ラベルの代わりにしない。
- selectはネイティブを使い、ControlFrameで入力欄と同じ四隅4pxを適用する。複雑な独自選択UIを作らない。テーマ選択のlabelとselectはhtmlFor / idで明示的に接続する。

## Status

- 種別は success / warning / danger / info / neutral。文字と小さな記号を組み合わせる。
- 接続状態、送信結果、ログの状態を表示できるが、ドメインデータは受け取らない。
- 表示部品それ自体へ一律role=alertを付けない。動的な通知を読む責務は呼び出し元が持つ。
- 通常の結果は穏やかなライブ通知、対応が必要な失敗は明瞭な通知を検討する。再描画で同じ通知を連呼させない。
- 装飾用アイコンは読み上げから外し、文言だけでも意味が伝わるようにする。

## 用途固有として始める部品

ChatScreen / ChannelList / MessageList / MessageComposerはchat内へ置きます。LogFilter / LogTable / SeriesChartはlogs内、作品カード等はportfolio内です。見た目が似ているだけでuiへ移しません。

## 部品一覧で確認するもの

| 部品 | 並べる状態 | 実操作で確認 |
|---|---|---|
| Button | primary、secondary、danger、disabled、busy、長い名前 | hover、押下、Tabフォーカス、Enter/Space。半透明の着色と太い輪郭、非対称カットを比較 |
| Field | 通常、説明付き、エラー、disabled、textarea、長文 | 入力、ラベルの関連、フォーカス |
| Panel | 16px/24pxの余白、長文、内部に操作を含むもの | カットからのはみ出し、拡大時の欠け |
| Status | 各状態と文言 | 色を見なくても意味が伝わるか |

すべて両テーマで確認します。見せかけのhoverクラスやフォーカス枠の静止画だけで操作検査を代用しません。
