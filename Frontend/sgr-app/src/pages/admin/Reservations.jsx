import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllReservations } from '../../api/reservationsApi'
import './dashboard.css'
import './reservations.css'

const Reservations = () => {
    const navigate = useNavigate()
    const [reservations, setReservations] = useState([])
    const [loading, setLoading] = useState(true)
    const [selected, setSelected] = useState(null)

    useEffect(() => {
        const fetchReservations = async () => {
            try {
                const response = await getAllReservations()
                const data = await response.json()
                setReservations(data.allReservations || [])
            } catch (error) {
                console.error('Error fetching reservations:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchReservations()
    }, [])

    const getStatusColor = (status) => {
        if (status === 'cancelled') return 'status-cancelled'
        if (status === 'confirmed') return 'status-confirmed'
        return 'status-pending'
    }

    return (
        <div className="dashboard-screen">

            {/* SIDEBAR */}
            <aside className="dashboard-sidebar">
                <h2 className="sidebar-title"><span className="accent">B</span>risto</h2>
                <nav className="sidebar-nav">
                    <button className="sidebar-btn" onClick={() => navigate('/admin')}>📊 Dashboard</button>
                    <button className="sidebar-btn active">📋 Reservations</button>
                    <button className="sidebar-btn" onClick={() => navigate('/admin/areas')}>📍 Areas</button>
                    <button className="sidebar-btn" onClick={() => navigate('/admin/users')}>👥 Users</button>
                </nav>
                <button className="sidebar-logout" onClick={() => {
                    localStorage.removeItem('token')
                    navigate('/')
                }}>Logout</button>
            </aside>

            {/* MAIN */}
            <main className="dashboard-main">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Reservations</h1>
                    <p className="dashboard-date">{reservations.length} total</p>
                </div>

                {loading ? (
                    <p className="loading">Loading...</p>
                ) : (
                    <div className="reservations-layout">

                        {/* TABLE */}
                        <div className="reservations-table-container">
                            <table className="reservations-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Client</th>
                                        <th>Area</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>People</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reservations.map(r => (
                                        <tr key={r.id} className={selected?.id === r.id ? 'row-selected' : ''}>
                                            <td>{r.id}</td>
                                            <td>{r.nombre_cliente}</td>
                                            <td>{r.area_name}</td>
                                            <td>{new Date(r.fecha).toLocaleDateString('en-US', { timeZone: 'UTC' })}</td>
                                            <td>{r.hora_inicio} → {r.hora_fin}</td>
                                            <td>{r.cantidad_personas}</td>
                                            <td>
                                                <span className={`res-status ${getStatusColor(r.status)}`}>
                                                    {r.status}
                                                </span>
                                            </td>
                                            <td>
                                                <button className="btn-detail" onClick={() => setSelected(r)}>
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* DETAIL */}
                        {selected && (
                            <div className="reservation-detail">
                                <div className="detail-header">
                                    <h3>Reservation #{selected.id}</h3>
                                    <button className="close-detail" onClick={() => setSelected(null)}>✕</button>
                                </div>
                                <div className="detail-body">
                                    <div className="detail-item">
                                        <span className="detail-label">Client</span>
                                        <span className="detail-value">{selected.nombre_cliente}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Contact</span>
                                        <span className="detail-value">{selected.contacto_cliente}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Area</span>
                                        <span className="detail-value">{selected.area_name}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Date</span>
                                        <span className="detail-value">{new Date(selected.fecha).toLocaleDateString('en-US', { timeZone: 'UTC' })}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Time</span>
                                        <span className="detail-value">{selected.hora_inicio} → {selected.hora_fin}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">People</span>
                                        <span className="detail-value">{selected.cantidad_personas}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Status</span>
                                        <span className={`res-status ${getStatusColor(selected.status)}`}>{selected.status}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                )}
            </main>
        </div>
    )
}

export default Reservations