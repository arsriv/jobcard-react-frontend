import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  PanelLeft,
  LayoutDashboard,
  Plus,
  Users,
  Headphones,
  LogOut,
  ChevronDown,
  ChevronRight,
  Inbox,
  UserPlus,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Theme, Logo, Modal } from './UI'
import { routes } from '../config/brand'
import './workspace.css'
export default function Shell({ children }) {
  const { user, isDemo, logout } = useAuth(),
    go = useNavigate()
  const [compact, setCompact] = useState(() => localStorage.getItem('compact') === '1')
  const [open, setOpen] = useState(false),
    profile = useRef()
  const { pathname, search } = useLocation()
  const home = routes[user.role]
  const links = [
    [home, 'Overview', LayoutDashboard],
    [home + '?view=jobs', user.role === 'OFFICER' ? 'Assigned jobs' : 'Requests', Inbox],
  ]
  if (user.role === 'USER') links.push(['/user/jobs/new', 'New request', Plus])
  if (user.role === 'ADMIN')
    links.push(
      ['/admin?view=users', 'Users', Users],
      ['/admin?view=officers', 'Officers', Headphones],
      ['/signup', 'Create account', UserPlus],
    )
  useEffect(() => {
    const close = (e) => {
      if (profile.current && (!profile.current.contains(e.target) || e.key === 'Escape'))
        profile.current.open = false
    }
    document.addEventListener('click', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('click', close)
      document.removeEventListener('keydown', close)
    }
  }, [])
  function exit() {
    logout()
    go('/login', { replace: true })
  }
  const nav = (
    <nav aria-label="Workspace">
      {links.map(([url, label, Icon]) => (
        <Link
          title={label}
          to={url}
          key={url}
          aria-current={pathname + search === url ? 'page' : undefined}
          onClick={() => setOpen(false)}
        >
          <Icon />
          <span>{label}</span>
        </Link>
      ))}
      <button onClick={exit} title="Logout">
        <LogOut />
        <span>Logout</span>
      </button>
    </nav>
  )
  const role = user.role[0] + user.role.slice(1).toLowerCase()
  return (
    <div className={'workspace ' + (compact ? 'compact' : '')}>
      <aside className="sidebar">
        <Logo compact={compact} />
        {nav}
      </aside>
      {open && (
        <Modal title="Navigation" onClose={() => setOpen(false)}>
          <Logo />
          {nav}
        </Modal>
      )}
      <div className="content">
        <header className="top between">
          <div className="row">
            <button
              className="icon collapse"
              aria-label="Toggle sidebar"
              aria-expanded={!compact}
              onClick={() => {
                localStorage.setItem('compact', compact ? '0' : '1')
                setCompact(!compact)
              }}
            >
              <PanelLeft />
            </button>
            <button className="icon drawer" aria-label="Open navigation" onClick={() => setOpen(true)}>
              <Menu />
            </button>
            <div className="mobile-logo">
              <Logo />
            </div>
            <div className="row crumb">
              <Link to={home}>{isDemo ? 'Demo' : role} desk</Link>
              <ChevronRight />
              {links.find(([u]) => u === pathname + search)?.[1]}
            </div>
          </div>
          <div className="row">
            <Theme />
            <details ref={profile}>
              <summary aria-label="Account menu">
                <span className="avatar">{user.name?.[0]}</span>
                <span>{user.name}</span>
                <ChevronDown />
              </summary>
              <div className="profile card">
                <strong>{user.name}</strong>
                <small>
                  {role} · {user.email}
                </small>
                <Link to="/">Visit homepage</Link>
                <button className="row" onClick={exit}>
                  <LogOut />
                  Logout
                </button>
              </div>
            </details>
          </div>
        </header>
        <main id="main" className="workspace-main">
          {isDemo && (
            <div className="demo-note">
              Private demo · Use sample data only. Your requests expire after 15 minutes.
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
