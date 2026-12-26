import type {
  PortfolioActivity,
  PortfolioDataset,
  PortfolioProfile,
  PortfolioScenario,
  PortfolioWork,
} from './portfolioTypes'

const defaultActivities: readonly PortfolioActivity[] = [
  {
    id: 'activity-01',
    label: '設計規則（サンプル）',
    detail: '色の役割、4/6/12px のカット角、余白系列を共通トークンとして整理しています。',
  },
  {
    id: 'activity-02',
    label: '共通部品（サンプル）',
    detail: 'Button / Panel / Field / Status を標準 HTML 要素ベースで組み立てています。',
  },
  {
    id: 'activity-03',
    label: '検証記録（サンプル）',
    detail: 'コントラスト比、キーボード移動、狭幅リフローを画面ごとに記録しています。',
  },
]

const defaultProfile: PortfolioProfile = {
  name: 'サンプルプロフィール',
  role: 'UI 設計・フロントエンド試作（サンプル）',
  sampleNotice: 'このプロフィールと作品一覧は、デザイン確認用の固定サンプルデータです（実在の経歴・実績ではありません）。',
  bio: 'ここに自己紹介を配置します。日常で使うツールのような明快さを保ちつつ、本人の言葉と作品の構造が主役になるレイアウトを確認します。',
  location: '拠点: サンプル地域',
  availability: '公開状態: 構成確認用サンプル',
  activities: [...defaultActivities],
}

const defaultWorks: readonly PortfolioWork[] = [
  {
    id: 'work-01',
    code: '01',
    category: 'UI 試作',
    title: 'サンプル作品 01',
    summary: '半透明ボタンと四隅 6px パネルを軸に、ツール画面と一覧画面で共通利用できる基礎部品を整理した試作です。',
    details: '外部ライブラリに依存せず、CSS Modules と CSS カスタムプロパティのみでダーク／ライト両テーマとフォーカス表示を両立させています。',
    role: '担当: 設計・実装（サンプル）',
    period: '2026-Q3（サンプル）',
    tags: ['UI設計', 'TypeScript'],
    link: null,
  },
  {
    id: 'work-02',
    code: '02',
    category: 'データ可視化',
    title: 'サンプル作品 02',
    summary: '独立した系列パレットと線種・マーカーを併用し、色だけに頼らず変化を比較できる小規模 SVG グラフの試作です。',
    details: 'テキスト要約と数表を同じ画面に配置し、絞り込み時も系列 ID と色・線種の対応が変わらない構成を確認しています。',
    role: '担当: 可視化・検証（サンプル）',
    period: '2026-Q4（サンプル）',
    tags: ['データ可視化', 'SVG'],
    link: null,
  },
  {
    id: 'work-03',
    code: '03',
    category: '設計規則',
    title: 'サンプル作品 03',
    summary: 'チャット、ログ、ポートフォリオの 3 用途を同一のトークン体系で結び、密度だけを出し分ける規則の検証例です。',
    details: '装飾的な発光や多重枠を増やさず、余白と文字組みの差分で用途ごとの読みやすさを確保しています。',
    role: '担当: 仕様整理（サンプル）',
    period: '2026-Q4（サンプル）',
    tags: ['デザインシステム', 'UI設計'],
    link: null,
  },
]

const longExtraWorks: readonly PortfolioWork[] = [
  {
    id: 'work-long-04',
    code: '04',
    category: '長文折返し確認',
    title: 'サンプル作品 04：日本語とEnglishが混在する非常に長いタイトルと識別子 DK_PORTFOLIO_LONG_IDENTIFIER_0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ の折返し検証',
    summary: '狭い 320px 画面や 200% 拡大時でも、長い作品名や長文の説明文がカード枠からはみ出さず、ページ全体の横スクロールを引き起こさないことを確認するためのサンプル項目です。',
    details: 'This extended detail paragraph verifies that mixed Japanese and English technical descriptions, long identifiers, and inline expansion panels wrap cleanly without overlapping adjacent controls or clipping focus outlines.',
    role: '担当: 折返し・アクセシビリティ確認（サンプル）',
    period: '2026-Q4（長文サンプル）',
    tags: ['長文折返し検証用ロングタグ_Accessibility_Reflow', 'UI設計'],
    link: null,
  },
  {
    id: 'work-long-05',
    code: '05',
    category: 'テキスト安全確認',
    title: "サンプル作品 05：<script>alert('portfolio-sample')</script> 文字列表示確認",
    summary: "文字列確認: <script>alert('portfolio-sample')</script> / () [] <> & / HTML として実行されず通常のテキストとして表示されることを確認します。",
    details: "本文や詳細欄に含まれる記号列 <div class=\"test\">sample</div> や <script>alert('portfolio-sample')</script> が安全に文字列描画されることを示す固定サンプルです。",
    role: '担当: 表示安全性確認（サンプル）',
    period: '2026-Q4（サンプル）',
    tags: ['表示安全確認', 'SVG'],
    link: null,
  },
]

function cloneWork(work: PortfolioWork): PortfolioWork {
  return {
    ...work,
    tags: [...work.tags],
    link: work.link ? { ...work.link } : null,
  }
}

function cloneProfile(profile: PortfolioProfile): PortfolioProfile {
  return {
    ...profile,
    activities: profile.activities.map(activity => ({ ...activity })),
  }
}

export function createPortfolioDataset(scenario: PortfolioScenario): PortfolioDataset {
  if (scenario === 'empty') {
    return {
      profile: cloneProfile(defaultProfile),
      works: [],
    }
  }

  if (scenario === 'long-content') {
    const profile = cloneProfile(defaultProfile)
    profile.bio = `${defaultProfile.bio} 長文シナリオでは、自己紹介文・活動説明・作品タイトル・タグ・詳細説明が長い場合でも、余白と可読性が崩れないことを確認します。`
    return {
      profile,
      works: [...defaultWorks, ...longExtraWorks].map(cloneWork),
    }
  }

  return {
    profile: cloneProfile(defaultProfile),
    works: defaultWorks.map(cloneWork),
  }
}
