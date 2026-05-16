export const SKILL_COLORS: Record<string, Record<string, string>> = {
  Reading: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-700',
    bar: 'bg-blue-500',
    tagClass: 'bg-blue-100 text-blue-700',
    lightText: 'text-blue-600',
  },
  Writing: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-700',
    bar: 'bg-amber-500',
    tagClass: 'bg-amber-100 text-amber-700',
    lightText: 'text-amber-600',
  },
  Listening: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-700',
    bar: 'bg-emerald-500',
    tagClass: 'bg-emerald-100 text-emerald-700',
    lightText: 'text-emerald-600',
  },
  Speaking: {
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    badgeBg: 'bg-violet-100',
    badgeText: 'text-violet-700',
    bar: 'bg-violet-500',
    tagClass: 'bg-violet-100 text-violet-700',
    lightText: 'text-violet-600',
  },
}

export const SKILL_KEYS: Record<string, string> = {
  Reading: 'reading',
  Writing: 'writing',
  Listening: 'listening',
  Speaking: 'speaking',
}

export const SKILLS = ['Reading', 'Writing', 'Listening', 'Speaking']

export const DAY_NAMES = ['日', '月', '火', '水', '木', '金', '土']
