import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(paise: number): string {
  return `₹${(paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'recovered':
      return 'text-green-400 bg-green-400/10 border-green-400/20'
    case 'failed':
      return 'text-red-400 bg-red-400/10 border-red-400/20'
    case 'human_review':
      return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
    case 'in_progress':
    case 'analyzing':
      return 'text-blue-400 bg-blue-400/10 border-blue-400/20'
    case 'written_off':
      return 'text-gray-400 bg-gray-400/10 border-gray-400/20'
    case 'pending':
    default:
      return 'text-purple-400 bg-purple-400/10 border-purple-400/20'
  }
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'Pending',
    analyzing: 'Analyzing...',
    in_progress: 'In Progress',
    recovered: 'Recovered',
    failed: 'Failed',
    human_review: 'Human Review',
    written_off: 'Written Off',
  }
  return labels[status] || status
}

export function getActionLabel(action: string): string {
  const labels: Record<string, string> = {
    retry_payment: 'Retry Payment',
    send_notification: 'Send Notification',
    escalate_human: 'Escalate to Human',
    write_off: 'Write Off',
    send_reminder: 'Send Reminder',
  }
  return labels[action] || action
}

export function getRiskColor(score: number): string {
  if (score >= 80) return 'text-red-400'
  if (score >= 60) return 'text-yellow-400'
  return 'text-green-400'
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}
