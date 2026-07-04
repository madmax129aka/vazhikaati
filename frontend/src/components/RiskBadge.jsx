import { riskBadgeClasses } from '../utils/riskScoring'

const PULSE = {
  Critical: 'animate-pulse',
}

export default function RiskBadge({ level, size = 'md' }) {
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${riskBadgeClasses(level)} ${sizeClasses} ${PULSE[level] || ''}`}
    >
      {level}
    </span>
  )
}
