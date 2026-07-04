import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { UploadCloud, FileText, CheckCircle2, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import AppLayout from '../components/layout/AppLayout'
import api from '../services/api'

const STEP_LABELS = [
  'Uploading file...',
  'Parsing student records...',
  'Calculating risk scores...',
  'Matching government schemes...',
  'Complete!',
]

export default function UploadPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [step, setStep] = useState(-1)
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState(null)

  const handleFileSelect = (selected) => {
    if (!selected) return
    if (selected.size > 10 * 1024 * 1024) {
      toast.error('File exceeds 10MB limit')
      return
    }
    setFile(selected)
    setResult(null)
    setErrorMsg(null)
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files?.[0]
    handleFileSelect(dropped)
  }, [])

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setErrorMsg(null)
    setStep(0)

    const stepTimer = setInterval(() => {
      setStep((s) => (s < 3 ? s + 1 : s))
    }, 500)

    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/upload/csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      clearInterval(stepTimer)
      setStep(4)
      setResult(res.data)
      toast.success('Upload processed successfully')
    } catch (err) {
      clearInterval(stepTimer)
      setStep(-1)
      setErrorMsg(err.response?.data?.message || 'Upload failed. Please check the CSV format and try again.')
    } finally {
      setUploading(false)
    }
  }

  const downloadSample = () => {
    const link = document.createElement('a')
    link.href = '/sample_emis_data.csv'
    link.download = 'sample_emis_data.csv'
    document.body.appendChild(link)
    link.click();
    document.body.removeChild(link)
  }

  return (
    <AppLayout title="Upload EMIS CSV">
      <div className="max-w-3xl mx-auto">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-colors ${
            dragging ? 'border-vk-blue bg-blue-50' : 'border-gray-300 bg-white hover:border-vk-blue/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
          />
          <UploadCloud className="mx-auto text-vk-blue mb-4" size={48} />
          <p className="text-lg font-medium text-gray-900">Drag and drop your EMIS CSV file here</p>
          <p className="text-sm text-gray-500 mt-1">or click to browse</p>
          <p className="text-xs text-gray-400 mt-3">Maximum file size: 10MB</p>

          {file && (
            <div className="mt-4 inline-flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-2 text-sm text-gray-700">
              <FileText size={16} />
              {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </div>
          )}
        </div>

        <div className="flex justify-center mt-4">
          <button
            onClick={downloadSample}
            className="flex items-center gap-2 text-sm text-vk-blue font-medium hover:underline"
          >
            <Download size={16} />
            Download Sample CSV Template
          </button>
        </div>

        {file && (
          <div className="flex justify-center mt-6">
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="bg-vk-blue text-white rounded-lg px-8 py-3 font-semibold hover:bg-vk-blue-dark transition-colors disabled:opacity-60"
            >
              {uploading ? 'Processing...' : 'Upload and Analyse'}
            </button>
          </div>
        )}

        <AnimatePresence>
          {step >= 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 bg-white rounded-xl border border-gray-200 p-6"
            >
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4 overflow-hidden">
                <motion.div
                  className="h-2 bg-vk-blue rounded-full"
                  animate={{ width: `${((step + 1) / STEP_LABELS.length) * 100}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
              <p className="text-sm text-gray-600 flex items-center gap-2">
                {step === 4 ? <CheckCircle2 size={16} className="text-green-600" /> : (
                  <span className="w-4 h-4 border-2 border-vk-blue border-t-transparent rounded-full animate-spin inline-block" />
                )}
                {STEP_LABELS[step]}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {errorMsg && (
          <div className="mt-6 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
            {errorMsg}
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-white rounded-xl border border-gray-200 p-6"
          >
            <h3 className="font-semibold text-gray-900 mb-4">Results Summary</h3>
            <div className="space-y-2 text-sm">
              <p>🔴 <strong>{result.criticalCount}</strong> students need immediate intervention</p>
              <p>🟠 <strong>{result.highCount}</strong> students need attention soon</p>
              <p>🟡 <strong>{result.moderateCount}</strong> students need monitoring</p>
              <p>🟢 <strong>{result.lowCount}</strong> students are on track</p>
            </div>
            <button
              onClick={() => navigate('/students')}
              className="mt-5 w-full bg-vk-blue text-white rounded-lg py-2.5 font-semibold hover:bg-vk-blue-dark transition-colors"
            >
              View All Students
            </button>
          </motion.div>
        )}
      </div>
    </AppLayout>
  )
}
