import test from 'node:test'
import assert from 'node:assert/strict'
import { allTagFilter, linkPendingLabel } from './portfolioContent.ts'
import { createPortfolioDataset } from './portfolioFixtures.ts'
import {
  collectWorkTags,
  filterWorksByTag,
  resolveWorkLink,
  toggleExpandedWork,
} from './portfolioState.ts'

test('default portfolio dataset contains sample profile, 3 works, and no external links', () => {
  const dataset = createPortfolioDataset('default')
  assert.equal(dataset.profile.name, 'サンプルプロフィール')
  assert.ok(dataset.profile.sampleNotice.includes('サンプル'))
  assert.ok(dataset.profile.bio.includes('ここに自己紹介を配置します。'))
  assert.equal(dataset.works.length, 3)
  assert.deepEqual(
    dataset.works.map(work => work.title),
    ['サンプル作品 01', 'サンプル作品 02', 'サンプル作品 03'],
  )
  assert.ok(dataset.works.every(work => work.link === null))
})

test('createPortfolioDataset returns independent copies and supports empty and long-content', () => {
  const first = createPortfolioDataset('default')
  first.profile.name = 'mutated'
  first.works[0].tags.push('extra')
  const second = createPortfolioDataset('default')
  assert.equal(second.profile.name, 'サンプルプロフィール')
  assert.ok(!second.works[0].tags.includes('extra'))

  const empty = createPortfolioDataset('empty')
  assert.equal(empty.works.length, 0)
  assert.equal(empty.profile.name, 'サンプルプロフィール')

  const long = createPortfolioDataset('long-content')
  assert.ok(long.works.length > second.works.length)
  assert.ok(long.works.some(work => work.title.length > 50))
  assert.ok(long.works.some(work => work.summary.includes('<script>')))
})

test('collectWorkTags preserves first-seen order and deduplicates tags', () => {
  const { works } = createPortfolioDataset('default')
  assert.deepEqual(collectWorkTags(works), ['UI設計', 'TypeScript', 'データ可視化', 'SVG', 'デザインシステム'])
  assert.deepEqual(collectWorkTags([]), [])
})

test('filterWorksByTag returns all works for allTagFilter and narrows by tag', () => {
  const { works } = createPortfolioDataset('default')
  assert.equal(filterWorksByTag(works, allTagFilter).length, 3)

  const uiWorks = filterWorksByTag(works, 'UI設計')
  assert.deepEqual(uiWorks.map(work => work.id), ['work-01', 'work-03'])

  assert.deepEqual(filterWorksByTag(works, '存在しないタグ'), [])
})

test('toggleExpandedWork toggles work IDs independently', () => {
  let expanded = toggleExpandedWork([], 'work-01')
  assert.deepEqual(expanded, ['work-01'])
  expanded = toggleExpandedWork(expanded, 'work-02')
  assert.deepEqual(expanded, ['work-01', 'work-02'])
  expanded = toggleExpandedWork(expanded, 'work-01')
  assert.deepEqual(expanded, ['work-02'])
})

test('resolveWorkLink blocks null, empty, and non-http schemes while permitting http(s)', () => {
  assert.deepEqual(resolveWorkLink(null), { kind: 'pending', label: linkPendingLabel })
  assert.deepEqual(resolveWorkLink({ label: 'Demo', href: '   ' }), { kind: 'pending', label: linkPendingLabel })
  assert.deepEqual(resolveWorkLink({ label: 'Bad', href: 'javascript:alert(1)' }), {
    kind: 'pending',
    label: linkPendingLabel,
  })
  assert.deepEqual(resolveWorkLink({ label: 'Valid', href: 'https://example.com' }), {
    kind: 'external',
    label: 'Valid',
    href: 'https://example.com/',
  })
  assert.deepEqual(resolveWorkLink({ label: 'Http', href: 'http://example.com' }), {
    kind: 'external',
    label: 'Http',
    href: 'http://example.com/',
  })
  assert.deepEqual(resolveWorkLink({ label: 'Trimmed', href: '  https://example.com/demo  ' }), {
    kind: 'external',
    label: 'Trimmed',
    href: 'https://example.com/demo',
  })
  assert.deepEqual(resolveWorkLink({ label: 'Upper', href: 'HTTPS://example.com/docs' }), {
    kind: 'external',
    label: 'Upper',
    href: 'https://example.com/docs',
  })
  assert.deepEqual(resolveWorkLink({ label: 'NoHost', href: 'https://' }), {
    kind: 'pending',
    label: linkPendingLabel,
  })
  assert.deepEqual(resolveWorkLink({ label: 'Creds', href: 'https://user:pass@example.com' }), {
    kind: 'pending',
    label: linkPendingLabel,
  })
  assert.deepEqual(resolveWorkLink({ label: 'NoSlashes', href: 'https:docs.example' }), {
    kind: 'pending',
    label: linkPendingLabel,
  })
  assert.deepEqual(resolveWorkLink({ label: 'SingleSlash', href: 'https:/example.com' }), {
    kind: 'pending',
    label: linkPendingLabel,
  })
})
