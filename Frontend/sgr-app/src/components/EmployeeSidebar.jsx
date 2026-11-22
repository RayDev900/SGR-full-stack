import { useNavigate } from 'react-router-dom'
import { PiCalendarCheckLight, PiSignOutLight } from 'react-icons/pi'
// Comparte el sistema visual del sidebar admin (AdminSidebar.css).
import './AdminSidebar.css'

function EmployeeSidebar() {
    const navigate = useNavigate()

    const handleLogout = () => {
        localStorage.removeItem('token')
        navigate('/')
    }

    return (
        <aside className="dashboard-sidebar">
            <h2 className="sidebar-title"><span className="accent">B</span>risto</h2>

            <nav className="sidebar-nav" aria-label="Staff navigation">
                <button type="button" className="sidebar-btn active" aria-current="page">
                    <PiCalendarCheckLight aria-hidden="true" />
                    <span className="label">Reservations</span>
                </button>
            </nav>

            <button type="button" className="sidebar-logout" onClick={handleLogout} aria-label="Logout">
                <PiSignOutLight aria-hidden="true" />
                <span className="label">Logout</span>
            </button>
        </aside>
    )
}

export default EmployeeSidebar
