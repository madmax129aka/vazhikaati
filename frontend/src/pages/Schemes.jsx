import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import SchemeCard from '../components/SchemeCard'
import SkeletonCard from '../components/SkeletonCard'
import ErrorState from '../components/ErrorState'
import api from '../services/api'
import { ALL_SCHEMES } from '../utils/schemesMatcher'

export default function Schemes() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('all')

  const fetchAllStudents = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/students', { params: { size: 1000 } })
      setStudents(res.data.content || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load scheme statistics')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAllStudents()
  }, [])

  const schemeCounts = useMemo(() => {
    const counts = {}
    students.forEach((s) => {
      (s.qualifiedSchemes || []).forEach((scheme) => {
        counts[scheme.id] = (counts[scheme.id] || 0) + 1
      })
    })
    return counts
  }, [students])

  const filteredSchemes = ALL_SCHEMES.filter((scheme) => {
    const matchesSearch = scheme.name.toLowerCase().includes(search.toLowerCase())
      || scheme.nameTamil.includes(search)
    const matchesPriority = priorityFilter === 'all' || scheme.priority === priorityFilter
    return matchesSearch && matchesPriority
  })

  return (
    <AppLayout title="Government Schemes">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mb-6 overflow-x-auto">
        <h3 className="font-semibold text-gray-900 mb-4">Scheme-wise Qualification Summary</h3>
        {loading ? (
          <SkeletonCard />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchAllStudents} />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="py-2 pr-4">Scheme</th>
                <th className="py-2 pr-4">Students Qualifying</th>
              </tr>
            </thead>
            <tbody>
              {ALL_SCHEMES.map((scheme) => (
                <tr key={scheme.id} className="border-b last:border-0">
                  <td className="py-2 pr-4 font-medium text-gray-900">{scheme.name}</td>
                  <td className="py-2 pr-4 text-vk-blue font-semibold">{schemeCounts[scheme.id] || 0} students</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search scheme name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-vk-blue focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'High', 'Medium', 'Low'].map((p) => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                priorityFilter === p ? 'bg-vk-blue text-white border-vk-blue' : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              {p === 'all' ? 'All' : p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSchemes.map((scheme) => (
          <SchemeCard key={scheme.id} scheme={scheme} studentCount={schemeCounts[scheme.id] || 0} />
        ))}
      </div>
    </AppLayout>
  )
}
