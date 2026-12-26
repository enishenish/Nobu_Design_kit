export const portfolioScenarios = ['default', 'empty', 'long-content'] as const

export type PortfolioScenario = typeof portfolioScenarios[number]

export function isPortfolioScenario(value: string): value is PortfolioScenario {
  return portfolioScenarios.some(scenario => scenario === value)
}

export type WorkLink = {
  label: string
  href: string
}

export type PortfolioWork = {
  id: string
  code: string
  category: string
  title: string
  summary: string
  details: string
  role: string
  period: string
  tags: string[]
  link: WorkLink | null
}

export type PortfolioActivity = {
  id: string
  label: string
  detail: string
}

export type PortfolioProfile = {
  name: string
  role: string
  sampleNotice: string
  bio: string
  location: string
  availability: string
  activities: PortfolioActivity[]
}

export type PortfolioDataset = {
  profile: PortfolioProfile
  works: PortfolioWork[]
}
