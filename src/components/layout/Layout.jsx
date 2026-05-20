import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Users, Stethoscope, GitMerge,
  LogOut, Activity, ChevronRight, Menu, X
} from 'lucide-react'
import { useState } from 'react'
import './Layout.css'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard'  },
  { to: '/patients',  icon: Users,           label: 'Patients'   },
  { to: '/doctors',   icon: Stethoscope,     label: 'Doctors'    },
  { to: '/mappings',  icon: GitMerge,        label: 'Assignments'},
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="layout">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`}>
        {/* Logo */}
        <div className="sidebar__logo">
          <div className="sidebar__logo-icon">
            <Activity size={20} strokeWidth={2.5} />
          </div>
          <span className="sidebar__logo-text">MediCore</span>
          <button className="sidebar__close" onClick={() => setMobileOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="sidebar__divider" />

        {/* Nav */}
        <nav className="sidebar__nav">
          <p className="sidebar__section-label">Main Menu</p>
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={18} strokeWidth={1.75} />
              <span>{label}</span>
              <ChevronRight size={14} className="sidebar__link-arrow" />
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="sidebar__footer">
          <div className="sidebar__user">
            <div className="sidebar__avatar">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="sidebar__user-info">
              <p className="sidebar__user-name">{user?.name}</p>
              <p className="sidebar__user-email">{user?.email}</p>
            </div>
          </div>
          <button className="sidebar__logout btn btn-ghost btn-sm" onClick={handleLogout}>
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="layout__main">
        {/* Mobile topbar */}
        <header className="topbar">
          <button className="topbar__menu" onClick={() => setMobileOpen(true)}>
            <Menu size={22} />
          </button>
          <div className="topbar__logo">
            <Activity size={18} strokeWidth={2.5} />
            <span>MediCore</span>
          </div>
          <div className="topbar__avatar">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
        </header>

        <main className="layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}