import { useEffect, useRef, useState } from 'react'
import { FileDown } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'
import AppLayout from '../components/layout/AppLayout'
import ErrorState from '../components/ErrorState'
import SkeletonCard from '../components/SkeletonCard'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Reports() {
  const { school } = useAuth()
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [generating, setGenerating] = useState(false)
  const reportRef = useRef(null)

  const fetchReport = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/reports/pdf')
      setReportData(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load report data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReport()
  }, [])

  const handleGeneratePdf = async () => {
    if (!reportRef.current) return
    setGenerating(true)
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pageWidth = pdf.internal.pageSize.getWidth()
      const imgHeight = (canvas.height * pageWidth) / canvas.width

      pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, imgHeight)
      pdf.save(`VazhiKaatti_Report_${school?.udiseCode || 'school'}.pdf`)
      toast.success('PDF report downloaded')
    } catch {
      toast.error('Could not generate PDF')
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <AppLayout title="Reports">
        <SkeletonCard className="h-96" />
      </AppLayout>
    )
  }

  if (error || !reportData) {
    return (
      <AppLayout title="Reports">
        <ErrorState message={error || 'No report data available'} onRetry={fetchReport} />
      </AppLayout>
    )
  }

  const districtChartData = (reportData.districtStats?.districts || []).map((d) => ({
    district: d.district,
    dropoutRate: d.dropoutRate,
  }))

  const schoolRiskRate = reportData.totalStudents > 0
    ? Math.round(((reportData.criticalCount + reportData.highCount) / reportData.totalStudents) * 100 * 10) / 10
    : 0

  return (
    <AppLayout title="Reports">
      <div className="flex justify-end mb-6">
        <button
          onClick={handleGeneratePdf}
          disabled={generating}
          className="flex items-center gap-2 bg-vk-blue text-white rounded-lg px-6 py-3 font-semibold hover:bg-vk-blue-dark transition-colors disabled:opacity-60"
        >
          <FileDown size={18} />
          {generating ? 'Generating PDF...' : 'Generate PDF Report'}
        </button>
      </div>

      <div ref={reportRef} className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
        <div className="text-center border-b pb-4 mb-6">
          <h1 className="text-2xl font-bold text-vk-blue">VazhiKaatti — AI School Dropout Prevention System</h1>
          <p className="text-sm text-gray-500 mt-1">For official use — District Education Officer</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <p><strong>School:</strong> {reportData.schoolName}</p>
          <p><strong>UDISE Code:</strong> {reportData.udiseCode}</p>
          <p><strong>District:</strong> {reportData.district}</p>
          <p><strong>Report Date:</strong> {new Date(reportData.generatedAt).toLocaleString()}</p>
        </div>

        <h2 className="font-semibold text-gray-900 mb-2">Summary Statistics</h2>
        <div className="grid grid-cols-4 gap-3 mb-6 text-center text-sm">
          <div className="bg-blue-50 rounded-lg p-3"><p className="text-xl font-bold text-blue-700">{reportData.totalStudents}</p><p className="text-gray-500">Total</p></div>
          <div className="bg-red-50 rounded-lg p-3"><p className="text-xl font-bold text-red-600">{reportData.criticalCount}</p><p className="text-gray-500">Critical</p></div>
          <div className="bg-orange-50 rounded-lg p-3"><p className="text-xl font-bold text-orange-500">{reportData.highCount}</p><p className="text-gray-500">High</p></div>
          <div className="bg-green-50 rounded-lg p-3"><p className="text-xl font-bold text-green-600">{reportData.lowCount}</p><p className="text-gray-500">Low</p></div>
        </div>

        <h2 className="font-semibold text-gray-900 mb-2">Critical Students List</h2>
        {reportData.criticalStudents?.length > 0 ? (
          <table className="w-full text-sm mb-6">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="py-1 pr-3">Name</th>
                <th className="py-1 pr-3">Class</th>
                <th className="py-1 pr-3">Risk Score</th>
                <th className="py-1 pr-3">Attendance</th>
              </tr>
            </thead>
            <tbody>
              {reportData.criticalStudents.map((s) => (
                <tr key={s.id} className="border-b last:border-0">
                  <td className="py-1 pr-3">{s.studentName}</td>
                  <td className="py-1 pr-3">{s.className}</td>
                  <td className="py-1 pr-3">{s.riskScore}</td>
                  <td className="py-1 pr-3">{s.attendancePercent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-gray-400 mb-6">No critical students.</p>
        )}

        <h2 className="font-semibold text-gray-900 mb-2">Scheme-wise Count</h2>
        <div className="grid grid-cols-2 gap-2 mb-6 text-sm">
          {Object.entries(reportData.schemeWiseCount || {}).map(([scheme, count]) => (
            <p key={scheme}>{scheme}: <strong>{count}</strong> students</p>
          ))}
        </div>

        <h2 className="font-semibold text-gray-900 mb-2">Comparison with Tamil Nadu District Average</h2>
        <p className="text-xs text-gray-400 mb-2">
          Source: {reportData.districtStats?.source}
          {reportData.districtStats && !reportData.districtStats.liveData && ' (fallback reference data)'}
        </p>
        <div className="mb-2 text-sm">
          Your school&apos;s at-risk rate (Critical + High): <strong>{schoolRiskRate}%</strong>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={districtChartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="district" fontSize={11} angle={-20} textAnchor="end" height={60} />
            <YAxis fontSize={11} />
            <Tooltip />
            <Legend />
            <Bar dataKey="dropoutRate" name="District Dropout Rate %" fill="#1B4F72" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>

        <h2 className="font-semibold text-gray-900 mt-6 mb-2">Recommendations</h2>
        <ul className="list-disc list-inside text-sm space-y-1 text-gray-700">
          {(reportData.recommendations || []).map((r, i) => <li key={i}>{r}</li>)}
        </ul>

        <div className="text-center text-xs text-gray-400 mt-8 border-t pt-4">
          VazhiKaatti — AI School Dropout Prevention System &middot; For official use — District Education Officer
        </div>
      </div>
    </AppLayout>
  )
}
