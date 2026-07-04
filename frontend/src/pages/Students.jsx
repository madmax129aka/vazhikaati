import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import StudentCard from '../components/StudentCard'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import SkeletonCard from '../components/SkeletonCard'
import api from '../services/api'

const FILTER_PILLS = [
  { label: 'All', value: 'all', emoji: '' },
  { label: 'Critical', value: 'Critical', emoji: '🔴' },
  { label: 'High', value: 'High', emoji: '🟠' },
  { label: 'Moderate', value: 'Moderate', emoji: '🟡' },
  { label: 'Low', value: 'Low', emoji: '🟢' },
]

const CLASSES = ['all', '6', '7', '8', '9', '10']

export default function Students() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage] = useState(0)

  const [search, setSearch] = useState('')
  const [riskLevel, setRiskLevel] = useState(searchParams.get('riskLevel') || 'all')
  const [className, setClassName] = useState('all')
  const [sort, setSort] = useState('riskScore')

  const fetchStudents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/students', {
        params: {
          riskLevel: riskLevel === 'all' ? undefined : riskLevel,
          class: className === 'all' ? undefined : className,
          search: search || undefined,
          page,
          size: 20,
          sort,
          direction: 'desc',
        },
      })
      setStudents(res.data.content || [])
      setTotalPages(res.data.totalPages || 0)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load students')
    } finally {
      setLoading(false)
    }
  }, [riskLevel, className, search, page, sort])

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const handleRiskFilter = (value) => {
    setRiskLevel(value)
    setPage(0)
    setSearchParams(value === 'all' ? {} : { riskLevel: value })
  }

  return (
    <AppLayout title="Students">
      <div className="flex flex-col gap-4 mb-6">
        <div className="relative max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or roll number..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0) }}
            className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-vk-blue focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_PILLS.map((pill) => (
            <button
              key={pill.value}
              onClick={() => handleRiskFilter(pill.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                riskLevel === pill.value
                  ? 'bg-vk-blue text-white border-vk-blue'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-vk-blue/50'
              }`}
            >
              {pill.emoji} {pill.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={className}
            onChange={(e) => { setClassName(e.target.value); setPage(0) }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-vk-blue focus:outline-none"
          >
            {CLASSES.map((c) => (
              <option key={c} value={c}>{c === 'all' ? 'All Classes' : `Class ${c}`}</option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-vk-blue focus:outline-none"
          >
            <option value="riskScore">Sort by Risk Score</option>
            <option value="studentName">Sort by Name</option>
            <option value="className">Sort by Class</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchStudents} />
      ) : students.length === 0 ? (
        <EmptyState
          title="No students found"
          description="Try adjusting your filters, or upload an EMIS CSV to get started."
          actionLabel="Upload CSV"
          actionTo="/upload"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {students.map((s) => <StudentCard key={s.id} student={s} />)}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium ${
                    page === i ? 'bg-vk-blue text-white' : 'bg-white border border-gray-200 text-gray-600'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </AppLayout>
  )
}
