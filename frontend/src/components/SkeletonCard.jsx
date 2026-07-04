export default function SkeletonCard({ className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 p-4 ${className}`}>
      <div className="skeleton h-4 w-1/2 mb-3" />
      <div className="skeleton h-3 w-1/3 mb-4" />
      <div className="skeleton h-2 w-full mb-3" />
      <div className="skeleton h-8 w-full" />
    </div>
  )
}
