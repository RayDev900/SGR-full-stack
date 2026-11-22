import { useState, useEffect, useCallback, useMemo } from 'react'
import {
    PiPlusLight,
    PiMagnifyingGlassLight,
    PiCalendarBlankLight,
    PiHourglassMediumLight,
    PiCheckCircleLight,
    PiXCircleLight,
    PiCheckLight,
    PiArrowRightLight,
    PiCalendarCheckLight,
} from 'react-icons/pi'
import EmployeeSidebar from '../../components/EmployeeSidebar'
import {
    Modal,
    Drawer,
    ConfirmDialog,
    Toast,
    useToast,
} from '../../components/AdminUI'
import {
    getAllReservations,
    updateReservationStatus,
    checkAvailability,
    createReservation,
    getAreas,
} from '../../api/reservationsApi'
import '../admin/dashboard.css'
import './employee.css'

const NETWORK_ERROR = 'We could not reach the server. Please try again.'

const EMPTY_FORM = {
    fecha: '',
    hora_inicio: '',
    hora_fin: '',
    area_id: '',
    cantidad_personas: '',
    nombre_cliente: '',
    contacto_cliente: '',
}

const localToday = () => {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const dateOnly = (value) => String(value || '').split('T')[0]

const formatTime = (t) => {
    if (!t) return '—'
    const [h, m] = t.split(':').map(Number)
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`
}

const formatDate = (iso) =>
    new Date(dateOnly(iso) + 'T00:00:00Z').toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
    })

const statusKey = (status) =>
    status === 'confirmed' || status === 'cancelled' ? status : 'pending'

const EmployeeDashboard = () => {
    const { toast, notify } = useToast()

    const [reservations, setReservations] = useState([])
    const [areas, setAreas] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    const [filter, setFilter] = useState('today')
    const [query, setQuery] = useState('')

    const [selected, setSelected] = useState(null)
    const [statusTarget, setStatusTarget] = useState(null)
    const [busyKey, setBusyKey] = useState(null)

    const [createOpen, setCreateOpen] = useState(false)
    const [formData, setFormData] = useState(EMPTY_FORM)
    const [formError, setFormError] = useState('')
    const [creating, setCreating] = useState(false)

    const fetchReservations = useCallback(async () => {
        setError(false)
        try {
            const response = await getAllReservations()
            const data = await response.json()
            setReservations(data.allReservations || [])
        } catch (err) {
            console.error(err)
            setError(true)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchReservations()
        getAreas()
            .then((res) => res.json())
            .then((data) => setAreas(data.areas || []))
            .catch((err) => console.error(err))
    }, [fetchReservations])

    /* ---------- Cambio de estado ---------- */
    const handleStatusConfirm = async () => {
        if (!statusTarget) return
        const { reservation, status } = statusTarget
        setBusyKey(`status-${reservation.id}`)
        try {
            const response = await updateReservationStatus(reservation.id, status)
            if (!response.ok) throw new Error('Status update failed')
            notify(status === 'confirmed'
                ? `Reservation #${reservation.id} confirmed.`
                : `Reservation #${reservation.id} cancelled.`)
            if (selected?.id === reservation.id) setSelected(null)
            await fetchReservations()
        } catch (err) {
            console.error(err)
            notify(NETWORK_ERROR, 'error')
        } finally {
            setBusyKey(null)
            setStatusTarget(null)
        }
    }

    /* ---------- Nueva reserva ---------- */
    const openCreate = () => {
        setFormData({ ...EMPTY_FORM, fecha: localToday() })
        setFormError('')
        setCreateOpen(true)
    }

    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
        if (formError) setFormError('')
    }

    const handleCreate = async (e) => {
        e.preventDefault()
        if (creating) return
        setCreating(true)
        setFormError('')

        try {
            const checkRes = await checkAvailability(formData)
            if (!checkRes.ok) {
                setFormError(checkRes.status === 409
                    ? 'The area is not available at that time. Please choose another slot.'
                    : 'Could not check availability. Please try again.')
                return
            }
            const response = await createReservation(formData)
            const data = await response.json().catch(() => ({}))
            if (!response.ok) throw new Error(data.message || 'Could not create the reservation')
            setCreateOpen(false)
            notify('Reservation created.')
            await fetchReservations()
        } catch (err) {
            console.error(err)
            setFormError(err.message || NETWORK_ERROR)
        } finally {
            setCreating(false)
        }
    }

    /* ---------- Datos derivados ---------- */
    const counts = useMemo(() => {
        const today = localToday()
        return {
            today: reservations.filter((r) => dateOnly(r.fecha) === today).length,
            pending: reservations.filter((r) => statusKey(r.status) === 'pending').length,
            confirmed: reservations.filter((r) => statusKey(r.status) === 'confirmed').length,
            cancelled: reservations.filter((r) => statusKey(r.status) === 'cancelled').length,
            all: reservations.length,
        }
    }, [reservations])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        const today = localToday()
        return reservations.filter((r) => {
            if (filter === 'today' && dateOnly(r.fecha) !== today) return false
            if (filter === 'pending' && statusKey(r.status) !== 'pending') return false
            if (filter === 'confirmed' && statusKey(r.status) !== 'confirmed') return false
            if (!q) return true
            return [r.id, r.nombre_cliente, r.contacto_cliente, r.area_name]
                .filter(Boolean)
                .some((v) => String(v).toLowerCase().includes(q))
        })
    }, [reservations, query, filter])

    const filters = [
        { key: 'today', label: 'Today' },
        { key: 'pending', label: 'Pending' },
        { key: 'confirmed', label: 'Confirmed' },
        { key: 'all', label: 'All' },
    ]

    const stats = [
        { label: "Today's arrivals", value: counts.today, icon: PiCalendarBlankLight, variant: 'is-featured' },
        { label: 'Pending', value: counts.pending, icon: PiHourglassMediumLight, variant: '' },
        { label: 'Confirmed', value: counts.confirmed, icon: PiCheckCircleLight, variant: '' },
        { label: 'Cancelled', value: counts.cancelled, icon: PiXCircleLight, variant: 'is-negative' },
    ]

    return (
        <div className="dashboard-screen">
            <EmployeeSidebar />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <p className="user-eyebrow">Staff panel</p>
                        <h1 className="dashboard-title">Reservations</h1>
                        <p className="dashboard-date">Manage today's service and incoming bookings.</p>
                    </div>
                    <button type="button" className="adm-btn" onClick={openCreate}>
                        <span><PiPlusLight aria-hidden="true" /> New reservation</span>
                    </button>
                </header>

                <section className="employee-stats" aria-label="Service figures">
                    {stats.map((stat, i) => (
                        <article key={stat.label} className={`stat-card ${stat.variant}`} style={{ '--i': i }}>
                            <div className="stat-top">
                                <span className="stat-label">{stat.label}</span>
                                <span className="stat-icon"><stat.icon aria-hidden="true" /></span>
                            </div>
                            <span className="stat-value">{stat.value}</span>
                        </article>
                    ))}
                </section>

                {error ? (
                    <div className="dashboard-error" role="alert">
                        <p>We could not load the reservations.</p>
                        <button type="button" onClick={() => { setLoading(true); fetchReservations() }}>Try again</button>
                    </div>
                ) : (
                    <section className="panel employee-panel">
                        <div className="employee-toolbar">
                            <label className="res-search">
                                <PiMagnifyingGlassLight aria-hidden="true" />
                                <input
                                    type="search"
                                    placeholder="Search by client, area or number"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    aria-label="Search reservations"
                                />
                            </label>
                            <div className="res-chips" role="group" aria-label="Filter reservations">
                                {filters.map(({ key, label }) => (
                                    <button
                                        key={key}
                                        type="button"
                                        className={`res-chip${filter === key ? ' active' : ''}`}
                                        aria-pressed={filter === key}
                                        onClick={() => setFilter(key)}
                                    >
                                        {label} <small>{counts[key]}</small>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading ? (
                            <div aria-busy="true" aria-label="Loading">
                                {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton skeleton-row" />)}
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="empty-state">
                                <PiCalendarCheckLight aria-hidden="true" />
                                <p>{query || filter !== 'all' ? 'No reservations match your filters.' : 'No reservations yet.'}</p>
                            </div>
                        ) : (
                            <div className="table-scroll">
                                <table className="reservations-table employee-table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Client</th>
                                            <th scope="col">Contact</th>
                                            <th scope="col">Area</th>
                                            <th scope="col">Date</th>
                                            <th scope="col">Time</th>
                                            <th scope="col" className="col-num">Guests</th>
                                            <th scope="col">Status</th>
                                            <th scope="col"><span className="sr-only">Actions</span></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.map((r) => (
                                            <tr key={r.id}>
                                                <td className="cell-id">{r.id}</td>
                                                <td className="cell-client">{r.nombre_cliente}</td>
                                                <td>{r.contacto_cliente}</td>
                                                <td>{r.area_name}</td>
                                                <td>{formatDate(r.fecha)}</td>
                                                <td className="cell-time">{formatTime(r.hora_inicio)} – {formatTime(r.hora_fin)}</td>
                                                <td className="col-num">{r.cantidad_personas}</td>
                                                <td>
                                                    <span className={`res-status status-${statusKey(r.status)}`}>{r.status}</span>
                                                </td>
                                                <td className="cell-action">
                                                    <div className="employee-actions">
                                                        <button
                                                            type="button"
                                                            className="adm-icon-btn"
                                                            onClick={() => setSelected(r)}
                                                            aria-label={`View reservation ${r.id}`}
                                                        >
                                                            <PiArrowRightLight aria-hidden="true" />
                                                        </button>
                                                        {statusKey(r.status) === 'pending' && (
                                                            <button
                                                                type="button"
                                                                className="adm-icon-btn"
                                                                onClick={() => setStatusTarget({ reservation: r, status: 'confirmed' })}
                                                                aria-label={`Confirm reservation ${r.id}`}
                                                            >
                                                                <PiCheckLight aria-hidden="true" />
                                                            </button>
                                                        )}
                                                        {statusKey(r.status) !== 'cancelled' && (
                                                            <button
                                                                type="button"
                                                                className="adm-icon-btn is-danger"
                                                                onClick={() => setStatusTarget({ reservation: r, status: 'cancelled' })}
                                                                aria-label={`Cancel reservation ${r.id}`}
                                                            >
                                                                <PiXCircleLight aria-hidden="true" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}
            </main>

            {/* ---------- Detalle ---------- */}
            {selected && (
                <Drawer eyebrow="Reservation" title={`#${selected.id}`} onClose={() => setSelected(null)}>
                    <span className={`res-status status-${statusKey(selected.status)}`}>{selected.status}</span>
                    <dl className="employee-detail-list">
                        <div><dt>Client</dt><dd>{selected.nombre_cliente}</dd></div>
                        <div><dt>Contact</dt><dd>{selected.contacto_cliente || '—'}</dd></div>
                        <div><dt>Area</dt><dd>{selected.area_name}</dd></div>
                        <div><dt>Date</dt><dd>{formatDate(selected.fecha)}</dd></div>
                        <div><dt>Time</dt><dd>{formatTime(selected.hora_inicio)} – {formatTime(selected.hora_fin)}</dd></div>
                        <div><dt>Guests</dt><dd>{selected.cantidad_personas}</dd></div>
                    </dl>
                    <div className="adm-dialog-actions">
                        <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setSelected(null)}>Close</button>
                        {statusKey(selected.status) === 'pending' && (
                            <button
                                type="button"
                                className="adm-btn"
                                onClick={() => {
                                    setStatusTarget({ reservation: selected, status: 'confirmed' })
                                    setSelected(null)
                                }}
                            >
                                Confirm
                            </button>
                        )}
                    </div>
                </Drawer>
            )}

            {/* ---------- Confirmación de estado ---------- */}
            {statusTarget && (
                <ConfirmDialog
                    title={statusTarget.status === 'confirmed' ? 'Confirm reservation?' : 'Cancel reservation?'}
                    message={
                        statusTarget.status === 'confirmed'
                            ? `Table #${statusTarget.reservation.id} for ${statusTarget.reservation.nombre_cliente} will be marked as confirmed.`
                            : `Table #${statusTarget.reservation.id} for ${statusTarget.reservation.nombre_cliente} will be released.`
                    }
                    confirmLabel={statusTarget.status === 'confirmed' ? 'Confirm' : 'Cancel reservation'}
                    busy={busyKey === `status-${statusTarget.reservation.id}`}
                    onConfirm={handleStatusConfirm}
                    onCancel={() => setStatusTarget(null)}
                />
            )}

            {/* ---------- Nueva reserva ---------- */}
            {createOpen && (
                <Modal title="New reservation" onClose={() => setCreateOpen(false)}>
                    <form onSubmit={handleCreate}>
                        <div className="adm-field">
                            <label htmlFor="emp-date">Date</label>
                            <input id="emp-date" type="date" name="fecha" min={localToday()} value={formData.fecha} onChange={handleFormChange} required />
                        </div>
                        <div className="adm-field">
                            <label htmlFor="emp-area">Area</label>
                            <select id="emp-area" name="area_id" value={formData.area_id} onChange={handleFormChange} required>
                                <option value="">Select an area</option>
                                {areas.map((a) => <option key={a.id} value={a.id}>{a.area_name}</option>)}
                            </select>
                        </div>
                        <div className="adm-table-fields">
                            <div className="adm-field">
                                <label htmlFor="emp-start">Start time</label>
                                <input id="emp-start" type="time" name="hora_inicio" value={formData.hora_inicio} onChange={handleFormChange} required />
                            </div>
                            <div className="adm-field">
                                <label htmlFor="emp-end">End time</label>
                                <input id="emp-end" type="time" name="hora_fin" value={formData.hora_fin} onChange={handleFormChange} required />
                            </div>
                        </div>
                        <div className="adm-field">
                            <label htmlFor="emp-guests">Guests</label>
                            <input id="emp-guests" type="number" name="cantidad_personas" min="1" max="20" placeholder="2" value={formData.cantidad_personas} onChange={handleFormChange} required />
                        </div>
                        <div className="adm-field">
                            <label htmlFor="emp-client">Client name</label>
                            <input id="emp-client" type="text" name="nombre_cliente" placeholder="Full name" value={formData.nombre_cliente} onChange={handleFormChange} required />
                        </div>
                        <div className="adm-field">
                            <label htmlFor="emp-contact">Phone or email</label>
                            <input id="emp-contact" type="text" name="contacto_cliente" placeholder="you@example.com" value={formData.contacto_cliente} onChange={handleFormChange} required />
                        </div>

                        {formError && <p className="adm-form-error" role="alert">{formError}</p>}

                        <div className="adm-dialog-actions">
                            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setCreateOpen(false)}>Cancel</button>
                            <button type="submit" className="adm-btn" disabled={creating}>
                                <span>
                                    {creating && <i className="adm-spinner" aria-hidden="true" />}
                                    Create reservation
                                </span>
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            <Toast toast={toast} />
        </div>
    )
}

export default EmployeeDashboard
