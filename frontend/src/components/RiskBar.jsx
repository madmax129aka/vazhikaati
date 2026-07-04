import { motion } from 'framer-motion'
import { riskColorHex } from '../utils/riskScoring'

export default function RiskBar({ score, level, height = 'h-2.5' }) {
  return (
    <div className={`w-full bg-gray-200 rounded-full ${height} overflow-hidden`}>
      <motion.div
        className={`${height} rounded-full`}
        style={{ backgroundColor: riskColorHex(level) }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </div>
  )
}
