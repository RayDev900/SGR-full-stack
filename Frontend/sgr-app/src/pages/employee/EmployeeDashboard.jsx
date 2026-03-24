import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllReservations, updateReservationStatus, checkAvailability, createReservation, getAreas } from '../../api/reservationsApi'
import './employee.css'

const EmployeeDashboard = () => {
    const navigate = useNavigate()
    const [reservations, setReservations] = useState([])
    const [areas, setAreas] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('today')
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [formData, setFormData] = useState({
        fecha: '',
        hora_inicio: '',
        hora_fin: '',
        area_id: '',
        cantidad_personas: '',
        nombre_cliente: '',
        contacto_cliente: ''
    })

    useEffect(() => {
        fetchReservations()
        fetchAreas()
    }, [])

    const fetchReservations = async () => {
        try {
            const response = await getAllReservations()
            const data = await response.json()
            setReservations(data.allReservations || [])
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const fetchAreas = async () => {
        try {
            const response = await getAreas()
            const data = await response.json()
            setAreas(data.areas || [])
        } catch (error) {
            console.error(error)
        }
    }

    const handleStatusChange = async (id, status) => {
        try {
            const response = await updateReservationStatus(id, status)
            if (response.ok) fetchReservations()
        } catch (error) {
            console.error(error)
        }
    }

    const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

    const handleCreate = async () => {
        try {
            const checkRes = await checkAvailability(formData)
            if (!checkRes.ok && checkRes.status !== 409) {
                alert('Error checking availability')
                return
            }
            const response = await createReservation(formData)
            const data = await response.json()
            if (response.ok) {
                alert('Reservation created!')
                setShowCreateModal(false)
                setFormData({ fecha: '', hora_inicio: '', hora_fin: '', area_id: '', cantidad_personas: '', nombre_cliente: '', contacto_cliente: '' })
                fetchReservations()
            } else {
                alert(data.message || 'Error creating reservation')
            }
        } catch (error) {
            console.error(error)
        }
    }

    const filtered = reservations.filter(r => {
        const today = new Date().toISOString().split('T')[0]
        const rDate = new Date(r.fecha).toISOString().split('T')[0]
        if (filter === 'today') return rDate === today
        if (filter === 'pending') return r.status === 'pending'
        if (filter === 'confirmed') return r.status === 'confirmed'
        return true
    })

    const getStatusColor = (status) => {
        if (status === 'cancelled') return 'status-cancelled'
        if (status === 'confirmed') return 'status-confirmed'
        return 'status-pending'
    }

    return (
        <div className="employee-screen">
            <aside className="dashboard-sidebar">
                <h2 className="sidebar-title"><span className="accent">B</span>risto</h2>
                <nav className="sidebar-nav">
                    <button className="sidebar-btn active">📋 Reservations</button>
                </nav>
                <button className="sidebar-logout" onClick={() => {
                    localStorage.removeItem('token')
                    navigate('/')
                }}>Logout</button>
            </aside>
            <main className="dashboard-main">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Reservations</h1>
                    <button className="btn-new" onClick={() => setShowCreateModal(true)}>+ New Reservation</button>
                </div>
                <div className="employee-filters">
                    <button className={`filter-btn ${filter === 'today' ? 'active' : ''}`} onClick={() => setFilter('today')}>Today</button>
                    <button className={`filter-btn ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>Pending</button>
                    <button className={`filter-btn ${filter === 'confirmed' ? 'active' : ''}`} onClick={() => setFilter('confirmed')}>Confirmed</button>
                    <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
                </div>

                {loading ? <p className="loading">Loading...</p> : (
                    <div className="reservations-table-container">
                        <table className="reservations-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Client</th>
                                    <th>Contact</th>
                                    <th>Area</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>People</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan="9" style={{ textAlign: 'center', color: '#888', padding: '30px' }}>No reservations found</td></tr>
                                ) : (
                                    filtered.map(r => (
                                        <tr key={r.id}>
                                            <td>{r.id}</td>
                                            <td>{r.nombre_cliente}</td>
                                            <td>{r.contacto_cliente}</td>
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
                                                <div className="user-actions">
                                                    {r.status !== 'confirmed' && r.status !== 'cancelled' && (
                                                        <button className="btn-confirm-small" onClick={() => handleStatusChange(r.id, 'confirmed')}>
                                                            Confirm
                                                        </button>
                                                    )}
                                                    {r.status !== 'cancelled' && (
                                                        <button className="btn-cancel-small" onClick={() => handleStatusChange(r.id, 'cancelled')}>
                                                            Cancel
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>

            {/* CREATE MODAL */}
            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>New Reservation</h3>
                            <button className="close-detail" onClick={() => setShowCreateModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <input type="date" name="fecha" value={formData.fecha} onChange={handleFormChange} className="summary-input" />
                            <input type="time" name="hora_inicio" placeholder="Start time" value={formData.hora_inicio} onChange={handleFormChange} className="summary-input" />
                            <input type="time" name="hora_fin" placeholder="End time" value={formData.hora_fin} onChange={handleFormChange} className="summary-input" />
                            <select name="area_id" value={formData.area_id} onChange={handleFormChange} className="summary-input">
                                <option value="">Select area</option>
                                {areas.map(a => (
                                    <option key={a.id} value={a.id}>{a.area_name}</option>
                                ))}
                            </select>
                            <input type="number" name="cantidad_personas" placeholder="Number of people" value={formData.cantidad_personas} onChange={handleFormChange} className="summary-input" />
                            <input type="text" name="nombre_cliente" placeholder="Client name" value={formData.nombre_cliente} onChange={handleFormChange} className="summary-input" />
                            <input type="text" name="contacto_cliente" placeholder="Contact (phone or email)" value={formData.contacto_cliente} onChange={handleFormChange} className="summary-input" />
                        </div>
                        <div className="modal-footer">
                            <button className="btn-back" onClick={() => setShowCreateModal(false)}>Cancel</button>
                            <button className="btn-confirm" onClick={handleCreate}>Create</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}

export default EmployeeDashboard