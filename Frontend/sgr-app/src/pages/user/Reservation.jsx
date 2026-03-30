import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { createReservation, getAvailableSlots } from '../../api/reservationsApi'
import './reservation.css'

const Reservation = () => {
    const { state } = useLocation()
    const navigate = useNavigate()

    const [clientData, setClientData] = useState({ nombre_cliente: '', contacto_cliente: '' })
    const [slots, setSlots] = useState([])
    const [selectedSlot, setSelectedSlot] = useState(null)

    if (!state) { navigate('/'); return null }

    const { fecha, hora_inicio, hora_fin, area_id, cantidad_personas, disponible } = state

    const date = new Date(fecha + 'T00:00:00')
    const year = date.getFullYear()
    const month = date.getMonth()
    const day = date.getDate()
    const monthName = date.toLocaleString('es-ES', { month: 'long' })
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

useEffect(() => {
    if (!disponible) {
        const fetchSlots = async () => {
            try {
                const response = await getAvailableSlots(area_id, fecha)
                console.log("Status slots:", response.status) 
                const data = await response.json()
                console.log("Slots data:", data)  
                setSlots(data.slots || [])
            } catch (error) {
                console.error(error)
            }
        }
        fetchSlots()
    }
}, [disponible])

    const handleChange = (e) => {
        setClientData({ ...clientData, [e.target.name]: e.target.value })
    }

    const handleConfirm = async () => {
        const horaInicio = disponible ? hora_inicio : selectedSlot?.hora_inicio
        const horaFin = disponible ? hora_fin : selectedSlot?.hora_fin

        if (!disponible && !selectedSlot) {
            alert('Por favor selecciona un horario disponible')
            return
        }

        try {
            const response = await createReservation({
                area_id, fecha,
                hora_inicio: horaInicio,
                hora_fin: horaFin,
                cantidad_personas,
                nombre_cliente: clientData.nombre_cliente,
                contacto_cliente: clientData.contacto_cliente
            })
            const data = await response.json()
            if (response.ok) {
                alert('Booking confirmed!')
                navigate('/profile')
            } else {
                alert(data.message || 'Error confirming booking')
            }
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className="reservation-screen">
            <div className="reservation-container">
                <div className="reservation-calendar">
                    <h3 className="calendar-month">
                        {monthName.charAt(0).toUpperCase() + monthName.slice(1)} {year}
                    </h3>
                    <div className="calendar-grid">
                        {['Son', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                            <div key={d} className="calendar-weekday">{d}</div>
                        ))}
                        {Array(firstDay).fill(null).map((_, i) => (
                            <div key={`empty-${i}`} className="calendar-day empty" />
                        ))}
                        {Array(daysInMonth).fill(null).map((_, i) => (
                            <div key={i + 1} className={`calendar-day ${i + 1 === day ? 'selected' : ''}`}>
                                {i + 1}
                            </div>
                        ))}
                    </div>
                    {disponible ? (
                        <div className="calendar-time">
                            <div className="time-block">
                                <span className="time-label">Start</span>
                                <span className="time-value">{hora_inicio}</span>
                            </div>
                            <div className="time-divider">→</div>
                            <div className="time-block">
                                <span className="time-label">End</span>
                                <span className="time-value">{hora_fin}</span>
                            </div>
                        </div>
                    ) : (
                        <div className="slots-container">
                            <p className="slots-title">🔴 Busy Schedule — Choose another:</p>
                            <div className="slots-grid">
                                {slots.map((slot, i) => (
                                    <button
                                        key={i}
                                        className={`slot-btn ${slot.disponible ? 'slot-available' : 'slot-occupied'} 
                                                    ${selectedSlot?.hora_inicio === slot.hora_inicio ? 'slot-selected' : ''}`}
                                        onClick={() => slot.disponible && setSelectedSlot(slot)}
                                        disabled={!slot.disponible}
                                    >
                                        {slot.hora_inicio}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <div className="reservation-summary">
                    <h2 className="summary-title">
                        {disponible ? 'Confirm Reservation' : '¡Busy Schedule!'}
                    </h2>

                    <div className="summary-item">
                        <span className="summary-label">📅 Date</span>
                        <span className="summary-value">{fecha}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">👥 People</span>
                        <span className="summary-value">{cantidad_personas}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">📍 Area</span>
                        <span className="summary-value">#{area_id}</span>
                    </div>
                    {!disponible && selectedSlot && (
                        <div className="summary-item">
                            <span className="summary-label">🕐 new schedule</span>
                            <span className="summary-value">{selectedSlot.hora_inicio} → {selectedSlot.hora_fin}</span>
                        </div>
                    )}

                    <div className="summary-inputs">
                        <input
                            type="text"
                            name="nombre_cliente"
                            placeholder="Your name"
                            value={clientData.nombre_cliente}
                            onChange={handleChange}
                            className="summary-input"
                            required
                        />
                        <input
                            type="text"
                            name="contacto_cliente"
                            placeholder="Phone or email"
                            value={clientData.contacto_cliente}
                            onChange={handleChange}
                            className="summary-input"
                            required
                        />
                    </div>

                    <div className="summary-buttons">
                        <button className="btn-back" onClick={() => navigate(-1)}>Back</button>
                        <button 
                            className="btn-confirm" 
                            onClick={handleConfirm}
                            disabled={!disponible && !selectedSlot}
                        >
                            Confirm Reservation
                        </button>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default Reservation