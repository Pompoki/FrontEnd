import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Activity, AirVent, BarChart3, Home, Settings2, Snowflake, Wifi, WifiOff } from 'lucide-react'
import { dataMode } from '../services'
import { isSupabaseConfigured } from '../lib/supabase'

const navigation = [
  { to: '/', label: 'Inicio', icon: Home, end: true },
  { to: '/routine/room-bedroom', label: 'Rutina aprendida', icon: BarChart3, end: false },
  { to: '/settings', label: 'Configuración', icon: Settings2, end: false },
  { to: '/how-it-works', label: 'Cómo funciona', icon: Activity, end: false },
]

function pageTitle(path: string) {
  if (path === '/') return 'Vista general'
  if (path.startsWith('/routine')) return 'Rutina aprendida'
  if (path === '/settings') return 'Configuración'
  if (path === '/how-it-works') return 'Cómo funciona'
  return 'Detalle de habitación'
}

export function AppShell() {
  const { pathname } = useLocation()
  const demo = dataMode === 'mock'
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine)

  useEffect(() => {
    const updateStatus = () => setOnline(navigator.onLine)
    window.addEventListener('online', updateStatus)
    window.addEventListener('offline', updateStatus)
    return () => {
      window.removeEventListener('online', updateStatus)
      window.removeEventListener('offline', updateStatus)
    }
  }, [])

  const disconnected = !demo && (!online || !isSupabaseConfigured)
  const statusLabel = demo ? 'Modo demo' : disconnected ? 'Desconectado' : 'En vivo'

  return <div className="app-layout">
    <aside className="sidebar">
      <NavLink to="/" className="brand"><span className="brand-mark"><Snowflake size={20} /></span><span>clima<span className="brand-light">.</span></span></NavLink>
      <div className="sidebar-label">TU ESPACIO</div>
      <nav className="main-nav" aria-label="Navegación principal">
        {navigation.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive || (to.startsWith('/routine') && pathname.startsWith('/routine')) ? 'nav-active' : ''}`}>
          <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
        </NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="system-status"><span className={`connection-dot ${demo ? 'demo-dot' : disconnected ? 'offline-dot' : 'online-dot'}`} /><span>{statusLabel}</span><span className="connection-icon">{demo || disconnected ? <WifiOff size={14} /> : <Wifi size={14} />}</span></div>
        <div className="sidebar-note"><AirVent size={17} /><span>Confort que se anticipa</span></div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div><div className="topbar-eyebrow">CLIMATIZACIÓN PREDICTIVA</div><h1>{pageTitle(pathname)}</h1></div>
        <div className="topbar-right"><span className={`top-status ${demo ? 'demo-status' : disconnected ? 'disconnected-status' : ''}`}><span className="connection-dot" />{statusLabel}</span><span className="top-avatar">C</span></div>
      </header>
      <div className="page-content"><Outlet /></div>
    </main>
  </div>
}