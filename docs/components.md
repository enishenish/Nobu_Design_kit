# 共通部品の最小契約

P1のButton、Panel、Field、Statusと部品一覧を実装済みです。ソースはsrc/uiとsrc/preview/ComponentGalleryにあります。以下の最小契約を初版に適用しています。

## Button

- ネイティブbuttonを使用。既定のtypeはbutton、送信操作で明示的にsubmitを指定する。
- variantは primary / secondary / danger。primaryはgoal imageに近いオレンジの輪郭と面のハイライト。secondaryは中立色の輪郭型、dangerは赤い文字・輪郭を起点にする。
- primaryの通常・hover・押下・focus-visibleを区別し、両テーマで確認する。ハイライトに発光を使わず、フォーカスは独立した青緑の外枠とする。文字・面・必要な輪郭の組み合わせはトークンで管理する。
- disabled、busy、標準button属性を受ける。busy時は二重実行を防ぎ「送信中…」等の名前を示す。
- キーボードフォーカスを外側へ表示する。カットは装飾層で行い、疑似要素でクリックを妨げない。
- 任意HEX、任意カット量、任意発光等のpropsは公開しない。サイズ分岐は実需要が出てから増やす。
- URLへ移動する操作はa要素を使う。buttonにリンクの役割を混ぜない。必要なら後から見た目を共有する。

## Panel

- 独立した内容をまとめる容器。右下8pxカット。枠内の全要素へclip-pathを掛けない。
- 基本の内側余白は16pxまたは24px。密度の違いを少数の選択肢にする。
- パネル自体をクリック可能にしない。必要な操作を明示したbutton / aとして置く。
- 常にsectionにしない。見出しを持つ内容単位ならsectionと見出し、単なる容器ならdiv。
- パネル内の全要素を再度Panelで囲まない。作品枠12pxはP4の必要性を確認してから追加する。

## Field

- 表示ラベル、入力、補足、エラーを結び付ける部品。見た目のためにlabelを省略しない。
- idとlabel、説明・エラーのID、aria-describedby、aria-invalidを適切に接続する。
- P1では標準inputとtextareaに必要な範囲だけ対応。巨大な汎用フォーム基盤にしない。
- 通常枠は長方形・中立色。エラー時は赤い枠に加えて具体的な文言を出す。
- placeholderは例示であり、ラベルの代わりにしない。
- selectはネイティブを使う。複雑な独自選択UIを作らない。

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
| Button | primary、secondary、danger、disabled、busy、長い名前 | hover、押下、Tabフォーカス、Enter/Space。primaryの面と輪郭をgoal imageと比較 |
| Field | 通常、説明付き、エラー、disabled、textarea、長文 | 入力、ラベルの関連、フォーカス |
| Panel | 16px/24pxの余白、長文、内部に操作を含むもの | カットからのはみ出し、拡大時の欠け |
| Status | 各状態と文言 | 色を見なくても意味が伝わるか |

すべて両テーマで確認します。見せかけのhoverクラスやフォーカス枠の静止画だけで操作検査を代用しません。
