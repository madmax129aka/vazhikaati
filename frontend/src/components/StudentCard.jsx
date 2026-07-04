import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import RiskBadge from './RiskBadge'
import RiskBar from './RiskBar'
import { openWhatsApp, generateWhatsAppMessage } from '../utils/whatsapp'
import { useAuth } from '../context/AuthContext'

export default function StudentCard({ student }) {
  const { school } = useAuth()
  const factors = student.riskFactors || []

  const handleWhatsApp = (e) => {
    e.preventDefault()
    const message = generateWhatsAppMessage(student, school)
    openWhatsApp(message)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col gap-3 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">{student.studentName}</h3>
          {student.studentNameTamil && (
            <p className="text-sm text-gray-500 font-tamil">{student.studentNameTamil}</p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            Class {student.className}{student.section ? `-${student.section}` : ''} &middot; Roll #{student.rollNumber}
          </p>
        </div>
        <RiskBadge level={student.riskLevel} />
      </div>

      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Risk Score</span>
          <span className="font-semibold">{student.riskScore}/100</span>
        </div>
        <RiskBar score={student.riskScore} level={student.riskLevel} />
      </div>

      {factors.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {factors.slice(0, 2).map((f, i) => (
            <span key={i} className="text-[11px] bg-gray-100 text-gray-600 rounded px-2 py-0.5">
              {f}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-gray-600 border-t pt-2">
        <span>Attendance: <strong>{student.attendancePercent}%</strong></span>
        <span>Marks: <strong>{student.currentMarks}%</strong></span>
      </div>

      <div className="flex gap-2 mt-1">
        <Link
          to={`/students/${student.id}`}
          className="flex-1 text-center text-sm font-medium bg-vk-blue text-white rounded-lg py-2 hover:bg-vk-blue-dark transition-colors"
        >
          View Details
        </Link>
        <button
          onClick={handleWhatsApp}
          className="flex items-center justify-center gap-1 text-sm font-medium bg-orange-500 text-white rounded-lg px-3 py-2 hover:bg-orange-600 transition-colors"
        >
          <MessageCircle size={16} />
          WhatsApp
        </button>
      </div>
    </motion.div>
  )
}
