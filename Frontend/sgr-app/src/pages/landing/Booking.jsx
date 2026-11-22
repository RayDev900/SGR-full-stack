import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    PiCalendarBlankLight,
    PiClockLight,
    PiUsersLight,
    PiPlusLight,
    PiMinusLight,
} from 'react-icons/pi'
import './booking.css'
import { checkAvailability, getAreas } from '../../api/reservationsApi'

const MIN_PEOPLE = 1
const MAX_PEOPLE = 20
const DEFAULT_DURATION_HOURS = 2

/* ---------- Helpers ---------- */

// Fecha local en formato YYYY-MM-DD (toISOString usa UTC y puede dar "mañana" por la noche)
const todayISO = () => {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const formatDate = (iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    })

const formatTime = (t) => {
    const [h, m] = t.split(':').map(Number)
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`
}

// Suma horas a un "HH:MM". Devuelve '' si pasa de medianoche.
const addHours = (t, hours) => {
    const [h, m] = t.split(':').map(Number)
    const total = h + hours
    if (total >= 24) return ''
    return `${String(total).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

const openPicker = (e) => {
    try {
        e.currentTarget.showPicker?.()
    } catch {
        /* el navegador no permite abrirlo desde aquí: se usa el comportamiento nativo */
    }
}

/* ---------- Componente ---------- */

const BookingForm = ({ datosIniciales }) => {
    const sectionRef = useRef(null)
    const navigate = useNavigate()

    const [areas, setAreas] = useState([])
    const [areasStatus, setAreasStatus] = useState('loading') // loading | ready | error
    const [submitting, setSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState('')
    const [formData, setFormData] = useState({
        fecha: datosIniciales?.fecha || '',
        hora_inicio: datosIniciales?.hora_inicio || '',
        hora_fin: datosIniciales?.hora_fin || '',
        cantidad_personas: String(datosIniciales?.cantidad_personas || '2'),
        area_id: datosIniciales?.area_id || '',
    })

    const isLoggedIn = Boolean(localStorage.getItem('token'))

    /* Animación de entrada, una sola vez */
    useEffect(() => {
        const el = sectionRef.current
        if (!el) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add('is-visible')
                    observer.disconnect()
                }
            },
            { threshold: 0.15 }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    /* Carga de áreas (con reintento) */
    const loadAreas = useCallback(async () => {
        setAreasStatus('loading')
        try {
            const response = await getAreas()
            const data = await response.json()
            setAreas(data.areas || [])
            setAreasStatus('ready')
        } catch (error) {
            console.error('Error cargando áreas:', error)
            setAreasStatus('error')
        }
    }, [])

    useEffect(() => {
        const frame = requestAnimationFrame(loadAreas)
        return () => cancelAnimationFrame(frame)
    }, [loadAreas])

    /* Cambios del formulario */
    const handleChange = (e) => {
        const { name, value } = e.target
        setSubmitError('')

        setFormData((prev) => {
            const next = { ...prev, [name]: value }

            // Al elegir la hora de inicio, sugiere una hora de fin si falta o quedó inválida
            if (name === 'hora_inicio' && value && (!prev.hora_fin || prev.hora_fin <= value)) {
                next.hora_fin = addHours(value, DEFAULT_DURATION_HOURS)
            }
            return next
        })
    }

    const changePeople = (delta) => {
        setSubmitError('')
        setFormData((prev) => {
            const current = Number(prev.cantidad_personas) || MIN_PEOPLE
            const next = Math.min(MAX_PEOPLE, Math.max(MIN_PEOPLE, current + delta))
            return { ...prev, cantidad_personas: String(next) }
        })
    }

    /* Validación derivada */
    const timeError =
        formData.hora_inicio && formData.hora_fin && formData.hora_fin <= formData.hora_inicio
            ? 'The end time must be after the start time.'
            : ''

    const people = Number(formData.cantidad_personas)
    const selectedArea = areas.find((a) => String(a.id) === String(formData.area_id))
    const summaryReady =
        formData.fecha && formData.hora_inicio && formData.hora_fin && !timeError && selectedArea

    const summary = summaryReady
        ? `Table for ${people} ${people === 1 ? 'guest' : 'guests'} on ${formatDate(formData.fecha)}, ` +
          `from ${formatTime(formData.hora_inicio)} to ${formatTime(formData.hora_fin)}, in ${selectedArea.area_name}.`
        : ''

    /* Envío (misma lógica que antes) */
    const handleSubmit = async (e) => {
        e.preventDefault()
        if (submitting || timeError) return

        const token = localStorage.getItem('token')
        if (!token) {
            sessionStorage.setItem('reservaTemp', JSON.stringify(formData))
            navigate('/auth')
            return
        }

        setSubmitting(true)
        setSubmitError('')

        try {
            const response = await checkAvailability(formData)
            await response.json().catch(() => null)

            navigate('/reservation', {
                state: {
                    fecha: formData.fecha,
                    hora_inicio: formData.hora_inicio,
                    hora_fin: formData.hora_fin,
                    area_id: formData.area_id,
                    cantidad_personas: formData.cantidad_personas,
                    disponible: response.ok,
                },
            })
        } catch (error) {
            console.error('Error al verificar disponibilidad:', error)
            setSubmitError('We could not check availability right now. Please try again in a moment.')
            setSubmitting(false)
        }
    }

    return (
        <section className="booking-section" id="booking" ref={sectionRef}>
            <div className="booking-inner">
                {/* ---------- Texto ---------- */}
                <div className="booking-intro">
                    <h2 className="booking-title">
                        <span className="title-mask"><span>Reserve your table</span></span>
                    </h2>
                    <p className="booking-lead">
                        Tell us when you would like to dine and we will check availability in the room you prefer.
                    </p>

                    <ol className="booking-steps">
                        <li>Choose the date, time and area.</li>
                        <li>We check availability for your party.</li>
                        <li>Confirm your reservation in the next step.</li>
                    </ol>
                </div>

                {/* ---------- Formulario ---------- */}
                <form className="booking-form" onSubmit={handleSubmit}>
                    <div className="booking-grid">
                        {/* Fecha */}
                        <div className="field">
                            <label htmlFor="bk-fecha">Date</label>
                            <div className="field-control">
                                <input
                                    id="bk-fecha"
                                    type="date"
                                    name="fecha"
                                    required
                                    value={formData.fecha}
                                    min={todayISO()}
                                    onChange={handleChange}
                                    onClick={openPicker}
                                />
                                <PiCalendarBlankLight className="field-icon" aria-hidden="true" />
                            </div>
                        </div>

                        {/* Personas */}
                        <div className="field">
                            <span className="field-label" id="bk-people-label">Guests</span>
                            <div className="field-control field-stepper" role="group" aria-labelledby="bk-people-label">
                                <PiUsersLight className="field-icon field-icon-left" aria-hidden="true" />
                                <output aria-live="polite">
                                    {people} {people === 1 ? 'guest' : 'guests'}
                                </output>
                                <div className="stepper-buttons">
                                    <button
                                        type="button"
                                        onClick={() => changePeople(-1)}
                                        disabled={people <= MIN_PEOPLE}
                                        aria-label="Remove one guest"
                                    >
                                        <PiMinusLight size={18} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => changePeople(1)}
                                        disabled={people >= MAX_PEOPLE}
                                        aria-label="Add one guest"
                                    >
                                        <PiPlusLight size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Hora de inicio */}
                        <div className="field">
                            <label htmlFor="bk-inicio">Start time</label>
                            <div className="field-control">
                                <input
                                    id="bk-inicio"
                                    type="time"
                                    name="hora_inicio"
                                    required
                                    value={formData.hora_inicio}
                                    onChange={handleChange}
                                    onClick={openPicker}
                                />
                                <PiClockLight className="field-icon" aria-hidden="true" />
                            </div>
                        </div>

                        {/* Hora de fin */}
                        <div className={`field${timeError ? ' has-error' : ''}`}>
                            <label htmlFor="bk-fin">End time</label>
                            <div className="field-control">
                                <input
                                    id="bk-fin"
                                    type="time"
                                    name="hora_fin"
                                    required
                                    value={formData.hora_fin}
                                    min={formData.hora_inicio || undefined}
                                    onChange={handleChange}
                                    onClick={openPicker}
                                    aria-invalid={Boolean(timeError)}
                                    aria-describedby={timeError ? 'bk-time-error' : undefined}
                                />
                                <PiClockLight className="field-icon" aria-hidden="true" />
                            </div>
                        </div>

                        {timeError && (
                            <p className="field-error" id="bk-time-error" role="alert">
                                {timeError}
                            </p>
                        )}

                        {/* Área */}
                        <fieldset className="field field-areas">
                            <legend>Area</legend>

                            {areasStatus === 'loading' && (
                                <div className="chips" aria-hidden="true">
                                    {[0, 1, 2, 3].map((i) => (
                                        <span className="chip-skeleton" key={i} />
                                    ))}
                                </div>
                            )}

                            {areasStatus === 'error' && (
                                <p className="areas-error">
                                    We could not load the areas.{' '}
                                    <button type="button" onClick={loadAreas}>Try again</button>
                                </p>
                            )}

                            {areasStatus === 'ready' && (
                                <div className="chips">
                                    {areas.map((a, i) => (
                                        <label className="chip" key={a.id}>
                                            <input
                                                type="radio"
                                                name="area_id"
                                                value={a.id}
                                                required={i === 0}
                                                checked={String(formData.area_id) === String(a.id)}
                                                onChange={handleChange}
                                            />
                                            <span>{a.area_name}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </fieldset>
                    </div>

                    {/* Resumen en vivo */}
                    <div className={`booking-summary${summary ? ' is-open' : ''}`} aria-live="polite">
                        <div>
                            <p>{summary}</p>
                        </div>
                    </div>

                    {submitError && (
                        <p className="booking-error" role="alert">{submitError}</p>
                    )}

                    <button type="submit" className="booking-submit-btn" disabled={submitting}>
                        <span>
                            {submitting && <i className="spinner" aria-hidden="true" />}
                            {submitting ? 'Checking availability' : 'Check availability'}
                        </span>
                    </button>

                    {!isLoggedIn && (
                        <p className="booking-note">
                            You will be asked to sign in to continue. Your selection is saved.
                        </p>
                    )}
                </form>
            </div>
        </section>
    )
}

export default BookingForm