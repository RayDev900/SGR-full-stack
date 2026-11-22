import { useLocation, useNavigate } from 'react-router-dom'
import {
    PiSquaresFourLight,
    PiCalendarCheckLight,
    PiMapPinLight,
    PiUsersLight,
    PiSignOutLight,
} from 'react-icons/pi'
import './AdminSidebar.css'

const NAV_ITEMS = [
    { key: 'dashboard',    label: 'Dashboard',    icon: PiSquaresFourLight,   to: '/admin' },
    { key: 'reservations', label: 'Reservations', icon: PiCalendarCheckLight, to: '/admin/reservations' },
    { key: 'areas',        label: 'Areas',        icon: PiMapPinLight,        to: '/admin/areas' },
    { key: 'users',        label: 'Users',        icon: PiUsersLight,         to: '/admin/users' },
]

const activeFromPath = (pathname) => {
    if (pathname.startsWith('/admin/reservations')) return 'reservations'
    if (pathname.startsWith('/admin/areas')) return 'areas'
    if (pathname.startsWith('/admin/users')) return 'users'
    return 'dashboard'
}

function AdminSidebar({ active }) {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const current = active || activeFromPath(pathname)

    const handleLogout = () => {
        localStorage.removeItem('token')
        navigate('/')
    }

    return (
        <aside className="dashboard-sidebar">
            <h2 className="sidebar-title"><span className="accent">B</span>risto</h2>

            <nav className="sidebar-nav" aria-label="Admin">
                {NAV_ITEMS.map((item) => {
                    const isActive = item.key === current
                    return (
                        <button
                            key={item.key}
                            type="button"
                            className={`sidebar-btn${isActive ? ' active' : ''}`}
                            aria-label={item.label}
                            aria-current={isActive ? 'page' : undefined}
                            onClick={() => navigate(item.to)}
                        >
                            <item.icon aria-hidden="true" />
                            <span className="label">{item.label}</span>
                        </button>
                    )
                })}
            </nav>

            <button
                type="button"
                className="sidebar-logout"
                onClick={handleLogout}
                aria-label="Logout"
            >
                <PiSignOutLight aria-hidden="true" />
                <span className="label">Logout</span>
            </button>
        </aside>
    )
}

export default AdminSidebar
