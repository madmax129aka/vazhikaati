import { useState } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { openWhatsApp, generateWhatsAppMessage } from '../utils/whatsapp'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function WhatsAppGenerator({ student, onSent }) {
  const { school } = useAuth()
  const [message, setMessage] = useState(() => generateWhatsAppMessage(student, school))
  const [phone, setPhone] = useState('')
  const [editing, setEditing] = useState(false)
  const [sending, setSending] = useState(false)

  const handleSend = async () => {
    setSending(true)
    try {
      openWhatsApp(message, phone)
      await api.put(`/students/${student.id}/contact`, {
        whatsappMessage: message,
        notes: 'WhatsApp message sent to parent',
      })
      toast.success('WhatsApp opened with pre-filled message')
      onSent && onSent()
    } catch {
      toast.error('Could not record contact, but WhatsApp was opened')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2 text-gray-900 font-semibold">
        <MessageCircle size={18} className="text-green-600" />
        WhatsApp Message Generator
      </div>

      <textarea
        className="w-full border border-gray-200 rounded-lg p-3 text-sm font-tamil resize-none focus:ring-2 focus:ring-vk-blue focus:outline-none disabled:bg-gray-50"
        rows={8}
        value={message}
        disabled={!editing}
        onChange={(e) => setMessage(e.target.value)}
      />

      <button
        onClick={() => setEditing((v) => !v)}
        className="text-sm text-vk-blue font-medium self-start hover:underline"
      >
        {editing ? 'Done Editing' : 'Edit'}
      </button>

      <input
        type="tel"
        placeholder="Parent phone number (optional, e.g. 9876543210)"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-vk-blue focus:outline-none"
      />

      <button
        onClick={handleSend}
        disabled={sending}
        className="flex items-center justify-center gap-2 bg-green-600 text-white rounded-lg py-2.5 font-medium hover:bg-green-700 transition-colors disabled:opacity-60"
      >
        <Send size={16} />
        Send via WhatsApp
      </button>
    </div>
  )
}
