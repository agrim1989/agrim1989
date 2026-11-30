import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))

  if (diffDays > 7) return formatDate(dateString)
  if (diffDays > 0) return `${diffDays}d ago`
  if (diffHours > 0) return `${diffHours}h ago`
  return 'Just now'
}

export function getTierColor(tier: number): string {
  switch (tier) {
    case 1:
      return 'bg-tier1 text-tier1-foreground'
    case 2:
      return 'bg-tier2 text-tier2-foreground'
    case 3:
      return 'bg-tier3 text-tier3-foreground'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

export function getTierLabel(tier: number): string {
  switch (tier) {
    case 1:
      return 'Tier 1: Strong Match'
    case 2:
      return 'Tier 2: Good Match'
    case 3:
      return 'Tier 3: Stretch'
    default:
      return 'Tier 4: Poor Match'
  }
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    applied: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    screening: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    technical: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    onsite: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    offer: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    withdrawn: 'bg-gray-100 text-gray-800 dark:bg-gray-700/30 dark:text-gray-300',
    ghosted: 'bg-gray-100 text-gray-600 dark:bg-gray-700/30 dark:text-gray-400',
  }
  return colors[status] || 'bg-muted text-muted-foreground'
}