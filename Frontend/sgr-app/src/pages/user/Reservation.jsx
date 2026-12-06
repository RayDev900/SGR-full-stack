import { useState, useEffect } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
    PiArrowLeftLight,
    PiCalendarBlankLight,
    PiMapPinLight,
    PiClockLight,
    PiUsersLight,
    PiCheckLight,
} from 'react-icons/pi'
import { Toast, useToast } from '../../components/AdminUI'
import { createReservation, getAvailableSlots, getAreas } from '../../api/reservationsApi'
import './user-ui.css'
import './reservation.css'

const NETWORK_ERROR = 'We could not reach the server. Please try again.'

const formatTime = (t) => {
    if (!t) return '—'
    const [h, m] = t.split(':').map(Number)
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`
}

const parseDate = (value) =>
    new Date(String(value).includes('T') ? value : `${value}T00:00:00Z`)

const formatLongDate = (iso) =>
    parseDate(iso).toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
    })

const Reservation = () => {
    const { state } = useLocation()
    const navigate = useNavigate()
    const { toast, notify } = useToast()

    const [clientData, setClientData] = useState({ nombre_cliente: '', contacto_cliente: '' })
    const [slots, setSlots] = useState([])
    const [selectedSlot, setSelectedSlot] = useState(null)
    const [areas, setAreas] = useState([])
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!state) return

        getAreas()
            .then((res) => res.json())
            .then((data) => setAreas(data.areas || []))
            .catch((err) => console.error(err))

        if (state.disponible) return

        getAvailableSlots(state.area_id, state.fecha, state.cantidad_personas)
            .then((res) => res.json())
            .then((data) => setSlots(data.slots || []))
            .catch((err) => {
                console.error(err)
                notify(NETWORK_ERROR, 'error')
            })
    }, [state, notify])

    if (!state) return <Navigate to="/" replace />

    const { fecha, hora_inicio, hora_fin, area_id, cantidad_personas, disponible } = state
    const date = parseDate(fecha)
    const year = date.getUTCFullYear()
    const month = date.getUTCMonth()
    const day = date.getUTCDate()
    const monthName = date.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' })
    const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay()
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
    const areaName = areas.find((a) => String(a.id) === String(area_id))?.area_name || `Area #${area_id}`

    const handleChange = (e) => {
        setError('')
        setClientData({ ...clientData, [e.target.name]: e.target.value })
    }

    const handleConfirm = async () => {
        if (!disponible && !selectedSlot) {
            notify('Please choose an available time first.', 'error')
            return
        }
        if (saving) return

        setSaving(true)
        setError('')
        try {
            const response = await createReservation({
                area_id,
                fecha,
                hora_inicio: disponible ? hora_inicio : selectedSlot.hora_inicio,
                hora_fin: disponible ? hora_fin : selectedSlot.hora_fin,
                cantidad_personas,
                nombre_cliente: clientData.nombre_cliente,
                contacto_cliente: clientData.contacto_cliente,
            })
            const data = await response.json().catch(() => ({}))
            if (response.ok) {
                navigate('/profile')
            } else {
                const message = data.message || 'Could not confirm the reservation.'
                setError(message)
                notify(message, 'error')
            }
        } catch (err) {
            console.error(err)
            setError(NETWORK_ERROR)
            notify(NETWORK_ERROR, 'error')
        } finally {
            setSaving(false)
        }
    }

    const summary = [
        { icon: PiCalendarBlankLight, label: 'Date', value: formatLongDate(fecha) },
        { icon: PiMapPinLight, label: 'Area', value: areaName },
        { icon: PiUsersLight, label: 'Guests', value: `${cantidad_personas} ${cantidad_personas === 1 ? 'guest' : 'guests'}` },
    ]

    return (
        <div className="user-screen">
            <header className="user-topbar">
                <div className="user-brand"><span className="accent">B</span>risto</div>
                <div className="user-topbar-actions">
                    <button type="button" className="adm-btn adm-btn-ghost" onClick={() => navigate(-1)}>
                        <span><PiArrowLeftLight aria-hidden="true" /> Back</span>
                    </button>
                </div>
            </header>

            <main className="user-main reservation-main">
                <header className="dashboard-header">
                    <div>
                        <p className="user-eyebrow">Final step</p>
                        <h1 className="user-title">Confirm your table</h1>
                        <p className="user-subtitle">
                            {disponible
                                ? 'Your time is available. Add your details to finish.'
                                : 'That time is taken. Pick another slot below.'}
                        </p>
                    </div>
                    <p className="dashboard-date">{formatLongDate(fecha)}</p>
                </header>

                <div className="reservation-layout">
                    {/* ---------- Selección ---------- */}
                    <section className="panel reservation-details">
                        <p className="adm-eyebrow">Your selection</p>
                        <div className="user-calendar">
                            <h3 className="user-calendar-month">{monthName} {year}</h3>
                            <div className="user-calendar-grid">
                                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                                    <span key={d} className="user-calendar-weekday">{d}</span>
                                ))}
                                {Array(firstDay).fill(null).map((_, i) => (
                                    <span key={`empty-${i}`} />
                                ))}
                                {Array(daysInMonth).fill(null).map((_, i) => (
                                    <span
                                        key={i + 1}
                                        className={`user-calendar-day${i + 1 === day ? ' is-selected' : ''}`}
                                    >
                                        {i + 1}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {disponible ? (
                            <div className="user-time-block">
                                <div>
                                    <span className="user-time-label">From</span>
                                    <strong>{formatTime(hora_inicio)}</strong>
                                </div>
                                <PiArrowLeftLight className="user-time-arrow" aria-hidden="true" />
                                <div>
                                    <span className="user-time-label">To</span>
                                    <strong>{formatTime(hora_fin)}</strong>
                                </div>
                            </div>
                        ) : (
                            <div className="user-slots">
                                <p className="user-slots-title">Available times</p>
                                <div className="user-slots-grid">
                                    {slots.map((slot) => (
                                        <button
                                            key={slot.hora_inicio}
                                            type="button"
                                            className={`slot-btn${slot.disponible ? ' is-available' : ' is-occupied'}${selectedSlot?.hora_inicio === slot.hora_inicio ? ' is-selected' : ''}`}
                                            disabled={!slot.disponible}
                                            aria-pressed={selectedSlot?.hora_inicio === slot.hora_inicio}
                                            onClick={() => slot.disponible && setSelectedSlot(slot)}
                                        >
                                            {formatTime(slot.hora_inicio)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </section>

                    {/* ---------- Confirmación ---------- */}
                    <section className="panel reservation-summary-panel">
                        <p className="adm-eyebrow">Almost done</p>
                        <h2 className="panel-title">
                            {disponible ? 'Confirm reservation' : 'Select a new time'}
                        </h2>

                        <dl className="user-summary-list">
                            {summary.map((item) => (
                                <div key={item.label}>
                                    <dt><item.icon aria-hidden="true" /> {item.label}</dt>
                                    <dd>{item.value}</dd>
                                </div>
                            ))}
                            {!disponible && selectedSlot && (
                                <div>
                                    <dt><PiClockLight aria-hidden="true" /> New time</dt>
                                    <dd>{formatTime(selectedSlot.hora_inicio)} – {formatTime(selectedSlot.hora_fin)}</dd>
                                </div>
                            )}
                        </dl>

                        <div className="user-reservation-fields">
                            <div className="adm-field">
                                <label htmlFor="client-name">Your name</label>
                                <input
                                    id="client-name"
                                    type="text"
                                    name="nombre_cliente"
                                    placeholder="Full name"
                                    value={clientData.nombre_cliente}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="adm-field">
                                <label htmlFor="client-contact">Phone or email</label>
                                <input
                                    id="client-contact"
                                    type="text"
                                    name="contacto_cliente"
                                    placeholder="you@example.com"
                                    value={clientData.contacto_cliente}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        {error && <p className="adm-form-error" role="alert">{error}</p>}

                        <div className="adm-dialog-actions">
                            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => navigate(-1)}>
                                Back
                            </button>
                            <button
                                type="button"
                                className="adm-btn"
                                onClick={handleConfirm}
                                disabled={saving || (!disponible && !selectedSlot)}
                            >
                                <span>
                                    {saving && <i className="adm-spinner" aria-hidden="true" />}
                                    <PiCheckLight aria-hidden="true" /> Confirm reservation
                                </span>
                            </button>
                        </div>
                    </section>
                </div>
            </main>

            <Toast toast={toast} />
        </div>
    )
}

export default Reservation
