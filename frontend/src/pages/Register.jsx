import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const INITIAL_FORM = {
  schoolName: '',
  udiseCode: '',
  district: '',
  block: '',
  village: '',
  headmasterName: '',
  email: '',
  password: '',
  phone: '',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL_FORM)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await register(form)
      toast.success('School registered successfully!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-2xl bg-white rounded-2xl shadow-md p-8"
      >
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-vk-blue">VazhiKaatti</h1>
          <p className="text-sm text-gray-500 font-tamil">வழிகாட்டி</p>
        </div>

        <h2 className="text-lg font-semibold text-gray-900 mb-4 text-center">Register Your School</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="School Name" name="schoolName" value={form.schoolName} onChange={handleChange} required />
          <Field label="UDISE Code" name="udiseCode" value={form.udiseCode} onChange={handleChange} required />
          <Field label="District" name="district" value={form.district} onChange={handleChange} />
          <Field label="Block" name="block" value={form.block} onChange={handleChange} />
          <Field label="Village" name="village" value={form.village} onChange={handleChange} />
          <Field label="Headmaster Name" name="headmasterName" value={form.headmasterName} onChange={handleChange} />
          <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
          <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} />
          <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} />

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-vk-blue text-white rounded-lg py-2.5 font-semibold hover:bg-vk-blue-dark transition-colors disabled:opacity-60"
            >
              {loading ? 'Registering...' : 'Register School'}
            </button>
          </div>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-vk-blue font-medium hover:underline">Login</Link>
        </p>
      </motion.div>
    </div>
  )
}

function Field({ label, name, type = 'text', value, onChange, required, minLength }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}{required && ' *'}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-vk-blue focus:outline-none"
      />
    </div>
  )
}
