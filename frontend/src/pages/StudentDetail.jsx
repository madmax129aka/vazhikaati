import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer,
} from 'recharts'
import { ArrowLeft, TrendingUp, TrendingDown, MapPin, Briefcase, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import AppLayout from '../components/layout/AppLayout'
import RiskBadge from '../components/RiskBadge'
import RiskBar from '../components/RiskBar'
import SchemeCard from '../components/SchemeCard'
import WhatsAppGenerator from '../components/WhatsAppGenerator'
import ErrorState from '../components/ErrorState'
import SkeletonCard from '../components/SkeletonCard'
import api from '../services/api'
import { riskColorHex } from '../utils/riskScoring'

export default function StudentDetail() {
  const { id } = useParams()
  const [student, setStudent] = useState(null)
  const [interventions, setInterventions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const fetchStudent = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(`/students/${id}`)
      setStudent(res.data)
      try {
        const interventionsRes = await api.get('/interventions')
        setInterventions((interventionsRes.data || []).filter((iv) => iv.student?.id === Number(id)))
      } catch {
        // interventions are secondary — ignore errors
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load student details')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchStudent()
  }, [fetchStudent])

  if (loading) {
    return (
      <AppLayout title="Student Details">
        <SkeletonCard className="h-96" />
      </AppLayout>
    )
  }

  if (error || !student) {
    return (
      <AppLayout title="Student Details">
        <ErrorState message={error || 'Student not found'} onRetry={fetchStudent} />
      </AppLayout>
    )
  }

  const timelineData = [
    { term: 'Term 1', marks: student.term1Marks },
    { term: 'Term 2', marks: student.term2Marks },
    { term: 'Current', marks: student.currentMarks },
  ].filter((d) => d.marks != null)

  const attendanceUp = (student.attendancePercent ?? 0) >= (student.previousAttendancePercent ?? 0)

  return (
    <AppLayout title="Student Details">
      <Link to="/students" className="inline-flex items-center gap-2 text-sm text-vk-blue font-medium mb-4 hover:underline">
        <ArrowLeft size={16} /> Back to Students
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h2 className="text-2xl font-bold text-gray-900">{student.studentName}</h2>
            {student.studentNameTamil && (
              <p className="text-lg text-gray-500 font-tamil">{student.studentNameTamil}</p>
            )}
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-gray-600">
              <p>Class: <strong>{student.className}{student.section ? `-${student.section}` : ''}</strong></p>
              <p>Gender: <strong>{student.gender}</strong></p>
              <p>Age: <strong>{student.age ?? '-'}</strong></p>
              <p>Community: <strong>{student.community}</strong></p>
            </div>
            <div className="mt-3 space-y-1 text-sm text-gray-600">
              <p className="flex items-center gap-2"><MapPin size={14} /> {student.distanceFromSchool ?? '-'} km from school</p>
              <p className="flex items-center gap-2"><Briefcase size={14} /> {student.parentOccupation || '-'}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Risk Assessment</h3>
            <div className="flex items-center justify-between mb-3">
              <span className="text-4xl font-bold" style={{ color: riskColorHex(student.riskLevel) }}>
                {student.riskScore}
              </span>
              <RiskBadge level={student.riskLevel} />
            </div>
            <RiskBar score={student.riskScore} level={student.riskLevel} height="h-3" />

            <ul className="mt-4 space-y-2">
              {(student.riskFactors || []).map((f, i) => (
                <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-red-500 mt-0.5">&#9679;</span> {f}
                </li>
              ))}
              {(!student.riskFactors || student.riskFactors.length === 0) && (
                <li className="text-sm text-gray-400">No significant risk factors detected.</li>
              )}
            </ul>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Attendance</h3>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs text-gray-500">Current</p>
                <p className="text-2xl font-bold text-gray-900">{student.attendancePercent}%</p>
              </div>
              {attendanceUp ? <TrendingUp className="text-green-600" /> : <TrendingDown className="text-red-600" />}
              <div>
                <p className="text-xs text-gray-500">Previous</p>
                <p className="text-2xl font-bold text-gray-400">{student.previousAttendancePercent ?? '-'}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE + academic timeline in main area */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Academic Timeline</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="term" fontSize={12} />
                <YAxis domain={[0, 100]} fontSize={12} />
                <Tooltip />
                <ReferenceLine y={35} stroke="#DC2626" strokeDasharray="4 4" label={{ value: 'Pass Mark', fontSize: 10, fill: '#DC2626' }} />
                <Line
                  type="monotone"
                  dataKey="marks"
                  stroke={(student.currentMarks ?? 0) < 35 ? '#DC2626' : '#16A34A'}
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900">Intervention History</h3>
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-1 text-sm text-vk-blue font-medium hover:underline"
              >
                <Plus size={14} /> Add Intervention
              </button>
            </div>
            {interventions.length === 0 ? (
              <p className="text-sm text-gray-400">No interventions recorded yet.</p>
            ) : (
              <ul className="space-y-3">
                {interventions.map((iv) => (
                  <li key={iv.id} className="border-b last:border-0 pb-2 text-sm">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-900">{iv.type}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${iv.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {iv.status}
                      </span>
                    </div>
                    {iv.description && <p className="text-gray-500 mt-1">{iv.description}</p>}
                    <p className="text-gray-400 text-xs mt-1">{new Date(iv.createdAt).toLocaleDateString()}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN - WhatsApp */}
        <div className="lg:col-span-1">
          <WhatsAppGenerator student={student} onSent={fetchStudent} />
        </div>
      </div>

      {/* Full-width Schemes section */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-gray-900">Schemes This Student Qualifies For</h2>
        <p className="text-sm text-gray-500 font-tamil mb-4">இந்த மாணவருக்கு கிடைக்கும் திட்டங்கள்</p>

        {(!student.qualifiedSchemes || student.qualifiedSchemes.length === 0) ? (
          <p className="text-sm text-gray-400">No matched schemes for this student.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {student.qualifiedSchemes.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <AddInterventionModal
          studentId={student.id}
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); fetchStudent() }}
        />
      )}
    </AppLayout>
  )
}

function AddInterventionModal({ studentId, onClose, onCreated }) {
  const [type, setType] = useState('Home Visit')
  const [description, setDescription] = useState('')
  const [completed, setCompleted] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/interventions', {
        studentId,
        type,
        description,
        status: completed ? 'Completed' : 'Pending',
      })
      toast.success('Intervention recorded')
      onCreated()
    } catch {
      toast.error('Could not save intervention')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl p-6 w-full max-w-md">
        <h3 className="font-semibold text-gray-900 mb-4">Add Intervention</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option>Home Visit</option>
              <option>Phone Call</option>
              <option>WhatsApp</option>
              <option>Parent Meeting</option>
              <option>Counselling</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={completed} onChange={(e) => setCompleted(e.target.checked)} />
            Mark as completed
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm font-medium">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 bg-vk-blue text-white rounded-lg py-2 text-sm font-medium disabled:opacity-60">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
