import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Upload, Users, Bell, FileText, BarChart2, LogOut,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'Upload CSV', icon: Upload },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/interventions', label: 'Interventions', icon: Bell },
  { to: '/schemes', label: 'Schemes', icon: FileText },
  { to: '/reports', label: 'Reports', icon: BarChart2 },
]

export default function Sidebar() {
  const { school, logout } = useAuth()

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 bg-vk-blue text-white h-screen fixed left-0 top-0 z-30">
        <div className="p-5 border-b border-white/10">
          <h1 className="text-xl font-bold">VazhiKaatti</h1>
          <p className="text-sm font-tamil text-white/80">வழிகாட்டி</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 text-sm">
          <p className="font-medium truncate">{school?.schoolName}</p>
          <p className="text-white/60 text-xs truncate">{school?.district}</p>
          {school?.lastUploadDate && (
            <p className="text-white/50 text-xs mt-1">
              Last upload: {new Date(school.lastUploadDate).toLocaleDateString()}
            </p>
          )}
          <button
            onClick={logout}
            className="flex items-center gap-2 mt-3 text-white/80 hover:text-white text-sm"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile bottom navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-vk-blue text-white flex justify-between px-2 py-2 z-30 border-t border-white/10">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] ${
                isActive ? 'text-white' : 'text-white/60'
              }`
            }
          >
            <Icon size={18} />
            {label.split(' ')[0]}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
