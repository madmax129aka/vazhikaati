import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, BarChart3, Users, ArrowRight } from 'lucide-react'
import api from '../services/api'
import CountUp from '../components/CountUp'

const STEPS = [
  {
    icon: Upload,
    title: 'Upload your EMIS CSV',
    tamil: 'உங்கள் EMIS CSV பதிவேற்றவும்',
  },
  {
    icon: BarChart3,
    title: 'AI analyses every student instantly',
    tamil: 'AI ஒவ்வொரு மாணவரையும் உடனடியாக பகுப்பாய்வு செய்கிறது',
  },
  {
    icon: Users,
    title: 'Get intervention list with government schemes',
    tamil: 'அரசு திட்டங்களுடன் தலையீட்டு பட்டியலைப் பெறவும்',
  },
]

export default function Landing() {
  const [districtStats, setDistrictStats] = useState(null)

  useEffect(() => {
    api.get('/reports/district-stats')
      .then((res) => setDistrictStats(res.data))
      .catch(() => setDistrictStats(null))
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-vk-blue text-white">
        <div className="max-w-6xl mx-auto px-6 py-20 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl md:text-6xl font-extrabold font-tamil"
          >
            வழிகாட்டி <span className="text-2xl md:text-3xl font-normal">— VazhiKaatti</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-lg md:text-xl text-white/90 max-w-3xl mx-auto"
          >
            AI-powered early warning system for school dropout prevention in Tamil Nadu
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-2 text-base md:text-lg text-white/80 font-tamil max-w-3xl mx-auto"
          >
            தமிழ்நாடு பள்ளிகளில் இடைநிற்றலை முன்கூட்டியே கண்டறியும் AI அமைப்பு
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 flex gap-4 justify-center"
          >
            <Link
              to="/login"
              className="bg-white text-vk-blue px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="border border-white/60 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors flex items-center gap-2"
            >
              Register <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Real statistics */}
      <section className="bg-gray-50 py-14">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900 mb-8">
            Tamil Nadu Dropout Crisis — By The Numbers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
              <p className="text-4xl font-bold text-red-600"><CountUp value={3.8} duration={1000} /> Lakh</p>
              <p className="text-gray-600 mt-2">students drop out of Tamil Nadu schools every year</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
              <p className="text-4xl font-bold text-orange-500">62%</p>
              <p className="text-gray-600 mt-2">of dropouts happen between Class 6-9</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
              <p className="text-4xl font-bold text-amber-500">4-6</p>
              <p className="text-gray-600 mt-2">months of warning signs go unnoticed before a dropout</p>
            </div>
          </div>

          {districtStats && (
            <div className="mt-8 text-center text-sm text-gray-500">
              District comparison data source: {districtStats.source}
              {!districtStats.liveData && ' (fallback reference figures used — live data.gov.in dataset unavailable)'}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900 mb-10">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-full bg-vk-blue/10 text-vk-blue flex items-center justify-center mx-auto mb-4">
                  <step.icon size={28} />
                </div>
                <div className="text-sm font-semibold text-vk-blue mb-1">Step {i + 1}</div>
                <h3 className="font-semibold text-gray-900">{step.title}</h3>
                <p className="text-sm text-gray-500 font-tamil mt-1">{step.tamil}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-vk-blue text-white/80 py-8 text-center text-sm">
        VazhiKaatti — AI School Dropout Prevention System &middot; Built with free, open-source tools
      </footer>
    </div>
  )
}
