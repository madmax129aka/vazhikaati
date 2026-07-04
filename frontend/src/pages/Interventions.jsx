import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import SkeletonCard from '../components/SkeletonCard'
import api from '../services/api'

export default function Interventions() {
  const [interventions, setInterventions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')

  const fetchInterventions = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/interventions', { params: { status: filter === 'all' ? undefined : filter } })
      setInterventions(res.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load interventions')
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    fetchInterventions()
  }, [fetchInterventions])

  const thisWeek = interventions.filter((iv) => {
    const created = new Date(iv.createdAt)
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return created >= weekAgo
  }).length

  const completedCount = interventions.filter((iv) => iv.status === 'Completed').length
  const successRate = interventions.length > 0 ? Math.round((completedCount / interventions.length) * 100) : 0

  return (
    <AppLayout title="Interventions">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <p className="text-sm text-gray-500">Interventions This Week</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{thisWeek}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <p className="text-sm text-gray-500">Success Rate</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{successRate}%</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {['all', 'Pending', 'Completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              filter === f ? 'bg-vk-blue text-white border-vk-blue' : 'bg-white text-gray-600 border-gray-200'
            }`}
          >
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchInterventions} />
      ) : interventions.length === 0 ? (
        <EmptyState title="No interventions yet" description="Interventions will appear here once you contact parents or log actions from a student's detail page." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b bg-gray-50">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {interventions.map((iv) => (
                <tr key={iv.id} className="border-b last:border-0">
                  <td className="py-3 px-4 font-medium text-gray-900">{iv.student?.studentName || '-'}</td>
                  <td className="py-3 px-4">{iv.student?.className || '-'}</td>
                  <td className="py-3 px-4">{iv.type}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${iv.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {iv.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-500">{new Date(iv.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    {iv.student?.id && (
                      <Link to={`/students/${iv.student.id}`} className="text-vk-blue font-medium hover:underline">View</Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  )
}
