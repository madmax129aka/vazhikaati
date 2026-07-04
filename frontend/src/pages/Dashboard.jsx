import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, AlertTriangle, Flame, CheckCircle2 } from 'lucide-react'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import AppLayout from '../components/layout/AppLayout'
import StatCard from '../components/StatCard'
import RiskBadge from '../components/RiskBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import SkeletonCard from '../components/SkeletonCard'
import api from '../services/api'
import { riskColorHex } from '../utils/riskScoring'

const RISK_LEVEL_COLORS = {
  Critical: riskColorHex('Critical'),
  High: riskColorHex('High'),
  Moderate: riskColorHex('Moderate'),
  Low: riskColorHex('Low'),
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [criticalStudents, setCriticalStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [statsRes, studentsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/students', { params: { riskLevel: 'Critical', size: 5, sort: 'riskScore', direction: 'desc' } }),
      ])
      setStats(statsRes.data)
      setCriticalStudents(studentsRes.data.content || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  if (loading) {
    return (
      <AppLayout title="Dashboard">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard className="h-72" />
          <SkeletonCard className="h-72" />
        </div>
      </AppLayout>
    )
  }

  if (error) {
    return (
      <AppLayout title="Dashboard">
        <ErrorState message={error} onRetry={fetchData} />
      </AppLayout>
    )
  }

  if (!stats || stats.totalStudents === 0) {
    return (
      <AppLayout title="Dashboard">
        <EmptyState
          title="No students uploaded yet"
          description="Upload your EMIS CSV to start identifying at-risk students and get intervention recommendations."
          actionLabel="Upload CSV"
          actionTo="/upload"
        />
      </AppLayout>
    )
  }

  const pieData = stats.riskDistribution.map((d) => ({ name: d.level, value: d.count }))
  const barData = stats.classWiseRisk.map((c) => ({ class: `Class ${c.className}`, avgRisk: Math.round(c.avgRisk) }))

  return (
    <AppLayout title="Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Students" value={stats.totalStudents} icon={Users} color="blue" />
        <StatCard label="Critical Risk" value={stats.criticalCount} icon={AlertTriangle} color="red" pulse={stats.criticalCount > 0} />
        <StatCard label="High Risk" value={stats.highCount} icon={Flame} color="orange" />
        <StatCard label="Interventions Done Today" value={stats.interventionsDoneToday} icon={CheckCircle2} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={RISK_LEVEL_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Class-wise Average Risk</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="class" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="avgRisk" radius={[6, 6, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={entry.avgRisk >= 75 ? RISK_LEVEL_COLORS.Critical
                    : entry.avgRisk >= 55 ? RISK_LEVEL_COLORS.High
                    : entry.avgRisk >= 30 ? RISK_LEVEL_COLORS.Moderate
                    : RISK_LEVEL_COLORS.Low} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Recent Critical Students</h3>
          <Link to="/students?riskLevel=Critical" className="text-sm text-vk-blue font-medium hover:underline">View all</Link>
        </div>

        {criticalStudents.length === 0 ? (
          <p className="text-sm text-gray-500">No critical-risk students right now. Great job!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Class</th>
                  <th className="py-2 pr-4">Risk Score</th>
                  <th className="py-2 pr-4">Top Risk Factor</th>
                  <th className="py-2 pr-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {criticalStudents.map((s) => (
                  <tr key={s.id} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-medium text-gray-900">{s.studentName}</td>
                    <td className="py-2 pr-4">{s.className}</td>
                    <td className="py-2 pr-4"><RiskBadge level={s.riskLevel} size="sm" /> <span className="ml-1">{s.riskScore}</span></td>
                    <td className="py-2 pr-4 text-gray-500">{(s.riskFactors && s.riskFactors[0]) || '-'}</td>
                    <td className="py-2 pr-4">
                      <Link to={`/students/${s.id}`} className="text-vk-blue font-medium hover:underline">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
