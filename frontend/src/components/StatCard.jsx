import { motion } from 'framer-motion'
import CountUp from './CountUp'

const COLOR_MAP = {
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  orange: 'bg-orange-50 text-orange-700 border-orange-200',
  green: 'bg-green-50 text-green-700 border-green-200',
}

export default function StatCard({ label, value, icon: Icon, color = 'blue', pulse = false, subtext }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`rounded-xl border p-5 shadow-sm ${COLOR_MAP[color]} ${pulse ? 'animate-pulse' : ''}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-80">{label}</p>
          <p className="text-3xl font-bold mt-1">
            <CountUp value={value} />
          </p>
          {subtext && <p className="text-xs mt-1 opacity-70">{subtext}</p>}
        </div>
        {Icon && (
          <div className="p-3 rounded-lg bg-white/60">
            <Icon size={28} />
          </div>
        )}
      </div>
    </motion.div>
  )
}
