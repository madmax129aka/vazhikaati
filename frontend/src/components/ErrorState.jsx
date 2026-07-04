import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4">
        <AlertTriangle size={28} />
      </div>
      <h3 className="text-lg font-semibold text-gray-900">Oops!</h3>
      <p className="text-sm text-gray-500 mt-1 max-w-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 flex items-center gap-2 bg-vk-blue text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-vk-blue-dark transition-colors"
        >
          <RotateCcw size={16} />
          Retry
        </button>
      )}
    </div>
  )
}
