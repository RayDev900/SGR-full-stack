import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyReservations, cancelReservation } from '../../api/reservationsApi'
import BookingForm from '../landing/Booking' 
import './profile.css'

const Profile = () => {
    const navigate = useNavigate()
    const [reservations, setReservations] = useState([])
    const [filter, setFilter] = useState('all')
    const [showBookingForm, setShowBookingForm] = useState(false) 

useEffect(() => {
    const fetchReservations = async () => {
        try {
            const response = await getMyReservations()
            console.log("Status:", response.status)
            const data = await response.json()
            console.log("Data:", data)
            setReservations(data.myReservations || [])
            console.log("Reservations:", data.myReservations)
        } catch (error) {
            console.error(error)
        }
    }
    fetchReservations()
}, [])

    const handleCancel = async (id) => {
        if (!confirm('Are you sure you want to cancel this reservation?')) return
        try {
            const response = await cancelReservation(id)
            const data = await response.json()
            if (response.ok) {
                alert('Reservation cancelled')
                setReservations(reservations.map(r => 
                    r.id === id ? { ...r, status: 'cancelled' } : r
                ))
            } else {
                alert(data.message || 'Error cancelling reservation')
            }
        } catch (error) {
            console.error(error)
        }
    }

    const filtered = reservations.filter(r => {
        if (filter === 'active') return r.status !== 'cancelled'
        if (filter === 'history') return r.status === 'cancelled'
        return true
    })

    const getStatusColor = (status) => {
        if (status === 'cancelled') return 'status-cancelled'
        if (status === 'confirmed') return 'status-confirmed'
        return 'status-pending'
    }

    return (
        <div className="profile-screen">
            <div className="profile-container">
                <div className="profile-header">
                    <div className="profile-info">
                        <div className="profile-avatar">👤</div>
                        <div>
                            <h2 className="profile-name">My Profile</h2>
                            <p className="profile-email">My reservations</p>
                        </div>
                    </div>
                    <div className="profile-header-buttons"> 
                        <button className="btn-new-reservation" onClick={() => setShowBookingForm(!showBookingForm)}>
                            {showBookingForm ? 'Hide form' : '+ New Reservation'}
                        </button>
                        <button className="btn-logout" onClick={() => {
                            localStorage.removeItem('token')
                            navigate('/')
                        }}>
                            Logout
                        </button>
                    </div>
                </div>
                {showBookingForm && <BookingForm />}

                <div className="profile-filters">
                    <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
                    <button className={`filter-btn ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>Active</button>
                    <button className={`filter-btn ${filter === 'history' ? 'active' : ''}`} onClick={() => setFilter('history')}>History</button>
                </div>
                <div className="profile-reservations">
                    {filtered.length === 0 ? (
                        <p className="no-reservations">You don't have reservations yet</p>
                    ) : (
                        filtered.map(r => (
                            <div key={r.id} className="reservation-card">
                                <div className="reservation-card-left">
                                    <div className="reservation-date">
                                        <span className="res-day">{new Date(r.fecha).getUTCDate()}</span>
                                        <span className="res-month">{new Date(r.fecha).toLocaleString('es-ES', { month: 'short', timeZone: 'UTC' })}</span>
                                    </div>
                                </div>
                                <div className="reservation-card-info">
                                    <p className="res-area">📍 Area #{r.area_id}</p>
                                    <p className="res-time">🕐 {r.hora_inicio} → {r.hora_fin}</p>
                                    <p className="res-people">👥 {r.cantidad_personas} people</p>
                                    <p className="res-name">👤 {r.nombre_cliente}</p>
                                </div>
                                <div className="reservation-card-right">
                                    <span className={`res-status ${getStatusColor(r.status)}`}>
                                        {r.status}
                                    </span>
                                    {r.status !== 'cancelled' && (
                                        <button className="btn-cancel" onClick={() => handleCancel(r.id)}>
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

export default Profile