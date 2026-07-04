import { Inbox } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No data yet',
  description = '',
  actionLabel,
  actionTo,
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-blue-50 text-vk-blue flex items-center justify-center mb-4">
        <Icon size={28} />
      </div>
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      {description && <p className="text-sm text-gray-500 mt-1 max-w-sm">{description}</p>}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-4 bg-vk-blue text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-vk-blue-dark transition-colors"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
