import { allTagFilter, linkPendingLabel } from './portfolioContent.ts'
import type { PortfolioWork, WorkLink } from './portfolioTypes.ts'

export function collectWorkTags(works: readonly PortfolioWork[]): string[] {
  const seen = new Set<string>()
  const tags: string[] = []
  for (const work of works) {
    for (const tag of work.tags) {
      if (!seen.has(tag)) {
        seen.add(tag)
        tags.push(tag)
      }
    }
  }
  return tags
}

export function filterWorksByTag(works: readonly PortfolioWork[], selectedTag: string): PortfolioWork[] {
  if (selectedTag === allTagFilter) {
    return [...works]
  }
  return works.filter(work => work.tags.includes(selectedTag))
}

export function toggleExpandedWork(expandedIds: readonly string[], workId: string): string[] {
  if (expandedIds.includes(workId)) {
    return expandedIds.filter(id => id !== workId)
  }
  return [...expandedIds, workId]
}

export type ResolvedWorkLink =
  | { kind: 'external'; label: string; href: string }
  | { kind: 'pending'; label: string }

export function resolveWorkLink(link: WorkLink | null): ResolvedWorkLink {
  if (!link) {
    return { kind: 'pending', label: linkPendingLabel }
  }
  const href = link.href.trim()
  if (!href) {
    return { kind: 'pending', label: linkPendingLabel }
  }
  if (!/^https?:\/\//i.test(href)) {
    return { kind: 'pending', label: linkPendingLabel }
  }
  try {
    const parsed = new URL(href)
    const isHttp = parsed.protocol === 'https:' || parsed.protocol === 'http:'
    if (isHttp && parsed.hostname.length > 0 && !parsed.username && !parsed.password) {
      return { kind: 'external', label: link.label, href: parsed.href }
    }
  } catch {
    return { kind: 'pending', label: linkPendingLabel }
  }
  return { kind: 'pending', label: linkPendingLabel }
}
