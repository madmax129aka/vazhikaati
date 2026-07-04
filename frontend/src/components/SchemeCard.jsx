import { ExternalLink } from 'lucide-react'

const PRIORITY_COLORS = {
  High: 'bg-red-100 text-red-700',
  Medium: 'bg-amber-100 text-amber-700',
  Low: 'bg-green-100 text-green-700',
}

export default function SchemeCard({ scheme, studentCount }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-gray-900">{scheme.name}</h3>
          {scheme.nameTamil && <p className="text-sm text-gray-500 font-tamil">{scheme.nameTamil}</p>}
        </div>
        <span className={`text-xs font-semibold rounded-full px-2 py-1 shrink-0 ${PRIORITY_COLORS[scheme.priority] || PRIORITY_COLORS.Low}`}>
          {scheme.priority}
        </span>
      </div>

      {scheme.benefit && (
        <p className="text-sm text-gray-700"><strong>Benefit:</strong> {scheme.benefit}</p>
      )}
      {scheme.eligibility && (
        <p className="text-sm text-gray-600"><strong>Eligibility:</strong> {scheme.eligibility}</p>
      )}
      {typeof studentCount === 'number' && (
        <p className="text-sm text-vk-blue font-medium">{studentCount} students qualify</p>
      )}

      {scheme.applyLink && (
        <a
          href={scheme.applyLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center justify-center gap-2 text-sm font-medium bg-vk-blue text-white rounded-lg py-2 px-4 hover:bg-vk-blue-dark transition-colors w-fit"
        >
          Apply Now <ExternalLink size={14} />
        </a>
      )}
    </div>
  )
}
