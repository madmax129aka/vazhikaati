import { useAuth } from '../../context/AuthContext'

export default function Navbar({ title }) {
  const { school } = useAuth()

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-gray-900">{school?.headmasterName || school?.schoolName}</p>
          <p className="text-xs text-gray-500">{school?.role}</p>
        </div>
        <div className="w-9 h-9 rounded-full bg-vk-blue text-white flex items-center justify-center font-semibold text-sm">
          {(school?.schoolName || 'V').charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  )
}
