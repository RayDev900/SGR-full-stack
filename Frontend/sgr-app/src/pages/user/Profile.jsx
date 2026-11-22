import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    PiSignOutLight,
    PiArrowLeftLight,
    PiPlusLight,
    PiArrowRightLight,
    PiMapPinLight,
    PiClockLight,
    PiUsersLight,
    PiUserLight,
    PiTrashLight,
    PiCalendarCheckLight,
    PiHourglassMediumLight,
    PiXCircleLight,
} from 'react-icons/pi'
import {
    Modal,
    Drawer,
    ConfirmDialog,
    Toast,
    useToast,
} from '../../components/AdminUI'
import {
    getMyReservations,
    cancelReservation,
    getAreas,
    checkAvailability,
} from '../../api/reservationsApi'
import { getMyProfile, updateUserPhoto, deleteUserPhoto } from '../../api/usersApi'
import { getUserId } from '../../utils/auth'
import './user-ui.css'
import './profile.css'

const NETWORK_ERROR = 'We could not reach the server. Please try again.'

/* ---------- Helpers ---------- */
const todayISO = () => {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const addHours = (time, hours) => {
    if (!time) return ''
    const [h, m] = time.split(':').map(Number)
    const total = h + hours
    if (total >= 24) return ''
    return `${String(total).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

const parseDate = (value) =>
    new Date(String(value).includes('T') ? value : `${value}T00:00:00Z`)

const formatTime = (t) => {
    if (!t) return '—'
    const [h, m] = t.split(':').map(Number)
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`
}

const formatLongDate = (iso) =>
    parseDate(iso).toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
    })

const statusKey = (status) =>
    status === 'confirmed' || status === 'cancelled' ? status : 'pending'

const EMPTY_BOOKING = {
    fecha: todayISO(),
    hora_inicio: '',
    hora_fin: '',
    area_id: '',
    cantidad_personas: '2',
}

const initialsOf = (name = '') =>
    name.trim().split(/\s+/).slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || 'B'

function Avatar({ user, className = '' }) {
    const name = user?.user_name || 'Bristo'
    if (user?.foto_url) {
        return <img className={`user-avatar ${className}`} src={user.foto_url} alt={name} />
    }
    return <span className={`user-avatar user-avatar-fallback ${className}`} aria-label={name}>
        {initialsOf(name)}
    </span>
}

const Profile = () => {
    const navigate = useNavigate()
    const { toast, notify } = useToast()

    const [reservations, setReservations] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)
    const [filter, setFilter] = useState('all')

    const [selected, setSelected] = useState(null)
    const [cancelTarget, setCancelTarget] = useState(null)
    const [cancelling, setCancelling] = useState(false)

    const [bookingOpen, setBookingOpen] = useState(false)
    const [areas, setAreas] = useState([])
    const [bookingForm, setBookingForm] = useState(EMPTY_BOOKING)
    const [bookingError, setBookingError] = useState('')
    const [bookingBusy, setBookingBusy] = useState(false)

    const [profile, setProfile] = useState(null)
    const [photoOpen, setPhotoOpen] = useState(false)
    const [photoFile, setPhotoFile] = useState(null)
    const [photoPreview, setPhotoPreview] = useState('')
    const [photoSaving, setPhotoSaving] = useState(false)

    const fetchProfile = useCallback(async () => {
        try {
            const response = await getMyProfile()
            const data = await response.json()
            if (response.ok) setProfile(data.user)
        } catch (err) {
            console.error(err)
        }
    }, [])

    const fetchReservations = useCallback(async () => {
        setError(false)
        try {
            const response = await getMyReservations()
            const data = await response.json()
            setReservations(data.myReservations || [])
        } catch (err) {
            console.error(err)
            setError(true)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchReservations()
        fetchProfile()
    }, [fetchReservations, fetchProfile])

    useEffect(() => () => {
        if (photoPreview) URL.revokeObjectURL(photoPreview)
    }, [photoPreview])

    const handleLogout = () => {
        localStorage.removeItem('token')
        navigate('/')
    }

    /* ---------- Foto de perfil ---------- */
    const openPhoto = () => {
        setPhotoFile(null)
        setPhotoPreview('')
        setPhotoOpen(true)
    }

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0]
        if (!file) return
        setPhotoFile(file)
        setPhotoPreview(URL.createObjectURL(file))
    }

    const handlePhotoSave = async () => {
        if (!photoFile || photoSaving) return
        const userId = getUserId()
        if (!userId) return
        setPhotoSaving(true)
        try {
            const response = await updateUserPhoto(userId, photoFile)
            const data = await response.json().catch(() => ({}))
            if (!response.ok) throw new Error(data.message || 'Could not upload the photo')
            setProfile((prev) => ({ ...prev, ...data.user }))
            setPhotoOpen(false)
            notify('Profile photo updated.')
        } catch (err) {
            console.error(err)
            notify(err.message || NETWORK_ERROR, 'error')
        } finally {
            setPhotoSaving(false)
        }
    }

    const handlePhotoRemove = async () => {
        const userId = getUserId()
        if (!userId || !profile?.foto_url) return
        setPhotoSaving(true)
        try {
            const response = await deleteUserPhoto(userId)
            const data = await response.json().catch(() => ({}))
            if (!response.ok) throw new Error(data.message || 'Could not remove the photo')
            setProfile((prev) => ({ ...prev, foto_url: null }))
            setPhotoOpen(false)
            notify('Profile photo removed.')
        } catch (err) {
            console.error(err)
            notify(err.message || NETWORK_ERROR, 'error')
        } finally {
            setPhotoSaving(false)
        }
    }

    /* ---------- Nueva reserva ---------- */
    const openBooking = async () => {
        setBookingForm({ ...EMPTY_BOOKING, fecha: todayISO() })
        setBookingError('')
        setBookingOpen(true)
        if (areas.length) return
        try {
            const response = await getAreas()
            const data = await response.json()
            setAreas(data.areas || [])
        } catch (err) {
            console.error(err)
            setBookingError(NETWORK_ERROR)
        }
    }

    const handleBookingChange = (e) => {
        const { name, value } = e.target
        setBookingError('')
        setBookingForm((prev) => {
            const next = { ...prev, [name]: value }
            if (name === 'hora_inicio' && value && (!prev.hora_fin || prev.hora_fin <= value)) {
                next.hora_fin = addHours(value, 2)
            }
            return next
        })
    }

    const handleBookingSubmit = async (e) => {
        e.preventDefault()
        if (bookingBusy) return
        setBookingBusy(true)
        setBookingError('')

        try {
            const response = await checkAvailability(bookingForm)
            const data = await response.json().catch(() => ({}))
            if (!response.ok) {
                setBookingError(data.message || 'That time is no longer available. Please try another one.')
                return
            }
            setBookingOpen(false)
            navigate('/reservation', { state: { ...bookingForm, disponible: true } })
        } catch (err) {
            console.error(err)
            setBookingError(NETWORK_ERROR)
        } finally {
            setBookingBusy(false)
        }
    }

    /* ---------- Cancelar ---------- */
    const handleCancelConfirm = async () => {
        if (!cancelTarget) return
        setCancelling(true)
        try {
            const response = await cancelReservation(cancelTarget.id)
            const data = await response.json().catch(() => ({}))
            if (response.ok) {
                setReservations((prev) => prev.map((r) =>
                    r.id === cancelTarget.id ? { ...r, status: 'cancelled' } : r
                ))
                if (selected?.id === cancelTarget.id) setSelected(null)
                notify('Reservation cancelled.')
            } else {
                notify(data.message || 'Could not cancel the reservation.', 'error')
            }
        } catch (err) {
            console.error(err)
            notify(NETWORK_ERROR, 'error')
        } finally {
            setCancelling(false)
            setCancelTarget(null)
        }
    }

    /* ---------- Datos derivados ---------- */
    const counts = {
        all: reservations.length,
        active: reservations.filter((r) => r.status !== 'cancelled').length,
        history: reservations.filter((r) => r.status === 'cancelled').length,
    }

    const filtered = reservations.filter((r) => {
        if (filter === 'active') return r.status !== 'cancelled'
        if (filter === 'history') return r.status === 'cancelled'
        return true
    })

    const filters = [
        { key: 'all', label: 'All' },
        { key: 'active', label: 'Active' },
        { key: 'history', label: 'History' },
    ]

    const stats = [
        { label: 'Total reservations', value: counts.all, icon: PiCalendarCheckLight, variant: 'is-featured' },
        { label: 'Upcoming & active', value: counts.active, icon: PiHourglassMediumLight, variant: '' },
        { label: 'Cancelled', value: counts.history, icon: PiXCircleLight, variant: 'is-negative' },
    ]

    return (
        <div className="user-screen">
            <header className="user-topbar">
                <div className="user-brand"><span className="accent">B</span>risto</div>
                <div className="user-topbar-actions">
                    <button type="button" className="user-identity" onClick={openPhoto} aria-label="Change profile photo">
                        <Avatar user={profile} className="user-avatar-sm" />
                        <span>{profile?.user_name || 'My account'}</span>
                    </button>
                    <button type="button" className="adm-btn adm-btn-ghost" onClick={() => navigate('/')}>
                        <span><PiArrowLeftLight aria-hidden="true" /> Back to site</span>
                    </button>
                    <button type="button" className="adm-icon-btn is-danger" onClick={handleLogout} aria-label="Logout">
                        <PiSignOutLight aria-hidden="true" />
                    </button>
                </div>
            </header>

            <main className="user-main">
                <header className="dashboard-header">
                    <div className="user-profile-heading">
                        <Avatar user={profile} className="user-avatar-lg" />
                        <div>
                            <p className="user-eyebrow">Your space</p>
                            <h1 className="user-title">My reservations</h1>
                            <p className="user-subtitle">
                                {profile?.user_name ? `${profile.user_name} · ${profile.email}` : 'Manage every table you have booked.'}
                            </p>
                            <button type="button" className="link-btn" onClick={openPhoto}>Change photo</button>
                        </div>
                    </div>
                    <p className="dashboard-date">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                </header>

                <section className="user-stats" aria-label="Your figures">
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

                <section className="panel user-reservations-panel">
                    <div className="panel-header">
                        <h3 className="panel-title">Reservation history</h3>
                        <button type="button" className="adm-btn" onClick={openBooking}>
                            <span><PiPlusLight aria-hidden="true" /> New reservation</span>
                        </button>
                    </div>

                    {error ? (
                        <div className="dashboard-error" role="alert">
                            <p>We could not load your reservations.</p>
                            <button type="button" onClick={() => { setLoading(true); fetchReservations() }}>Try again</button>
                        </div>
                    ) : (
                        <>
                            <div className="user-filters" role="group" aria-label="Filter reservations">
                                {filters.map(({ key, label }) => (
                                    <button
                                        key={key}
                                        type="button"
                                        className={`filter-btn${filter === key ? ' active' : ''}`}
                                        aria-pressed={filter === key}
                                        onClick={() => setFilter(key)}
                                    >
                                        {label} <small>{counts[key]}</small>
                                    </button>
                                ))}
                            </div>

                            {loading ? (
                                <div className="user-res-list" aria-busy="true" aria-label="Loading">
                                    {[0, 1, 2].map((i) => <div key={i} className="skeleton skeleton-row" />)}
                                </div>
                            ) : filtered.length === 0 ? (
                                <div className="empty-state">
                                    <PiCalendarCheckLight aria-hidden="true" />
                                    <p>{filter === 'all' ? 'You have no reservations yet.' : `No ${filter} reservations.`}</p>
                                    <button type="button" className="link-btn" onClick={openBooking}>
                                        Book a table <PiArrowRightLight aria-hidden="true" />
                                    </button>
                                </div>
                            ) : (
                                <div className="user-res-list">
                                    {filtered.map((r) => {
                                        const date = parseDate(r.fecha)
                                        return (
                                            <article key={r.id} className="user-res-card">
                                                <div className="user-res-date">
                                                    <span className="user-res-day">
                                                        {date.toLocaleDateString('en-US', { day: '2-digit', timeZone: 'UTC' })}
                                                    </span>
                                                    <span className="user-res-month">
                                                        {date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}
                                                    </span>
                                                </div>

                                                <div className="user-res-info">
                                                    <h4><PiMapPinLight aria-hidden="true" /> {r.area_name || `Area #${r.area_id}`}</h4>
                                                    <p><PiClockLight aria-hidden="true" /> {formatTime(r.hora_inicio)} – {formatTime(r.hora_fin)}</p>
                                                    <p><PiUsersLight aria-hidden="true" /> {r.cantidad_personas} {r.cantidad_personas === 1 ? 'guest' : 'guests'}</p>
                                                    <p><PiUserLight aria-hidden="true" /> {r.nombre_cliente}</p>
                                                </div>

                                                <div className="user-res-side">
                                                    <span className={`res-status status-${statusKey(r.status)}`}>{r.status}</span>
                                                    <button type="button" className="link-btn" onClick={() => setSelected(r)}>
                                                        Details <PiArrowRightLight aria-hidden="true" />
                                                    </button>
                                                    {statusKey(r.status) !== 'cancelled' && (
                                                        <button
                                                            type="button"
                                                            className="adm-icon-btn is-danger"
                                                            onClick={() => setCancelTarget(r)}
                                                            aria-label={`Cancel reservation ${r.id}`}
                                                        >
                                                            <PiTrashLight aria-hidden="true" />
                                                        </button>
                                                    )}
                                                </div>
                                            </article>
                                        )
                                    })}
                                </div>
                            )}
                        </>
                    )}
                </section>
            </main>

            {/* ---------- Detalle de la reserva ---------- */}
            {selected && (
                <Drawer eyebrow="Reservation" title={`#${selected.id}`} onClose={() => setSelected(null)}>
                    <span className={`res-status status-${statusKey(selected.status)}`}>{selected.status}</span>
                    <dl className="user-detail-list">
                        <div>
                            <dt>Client</dt>
                            <dd>{selected.nombre_cliente}</dd>
                        </div>
                        <div>
                            <dt>Contact</dt>
                            <dd>{selected.contacto_cliente || '—'}</dd>
                        </div>
                        <div>
                            <dt>Area</dt>
                            <dd>{selected.area_name || `Area #${selected.area_id}`}</dd>
                        </div>
                        <div>
                            <dt>Date</dt>
                            <dd>{formatLongDate(selected.fecha)}</dd>
                        </div>
                        <div>
                            <dt>Time</dt>
                            <dd>{formatTime(selected.hora_inicio)} – {formatTime(selected.hora_fin)}</dd>
                        </div>
                        <div>
                            <dt>Guests</dt>
                            <dd>{selected.cantidad_personas}</dd>
                        </div>
                    </dl>
                    <div className="adm-dialog-actions">
                        <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setSelected(null)}>Close</button>
                        {statusKey(selected.status) !== 'cancelled' && (
                            <button type="button" className="adm-btn adm-btn-danger" onClick={() => {
                                setCancelTarget(selected)
                                setSelected(null)
                            }}>
                                Cancel reservation
                            </button>
                        )}
                    </div>
                </Drawer>
            )}

            {/* ---------- Confirmación de cancelación ---------- */}
            {cancelTarget && (
                <ConfirmDialog
                    title="Cancel reservation?"
                    message={`Your table on ${formatLongDate(cancelTarget.fecha)} at ${formatTime(cancelTarget.hora_inicio)} will be released.`}
                    confirmLabel="Yes, cancel it"
                    busy={cancelling}
                    onConfirm={handleCancelConfirm}
                    onCancel={() => setCancelTarget(null)}
                />
            )}

            {/* ---------- Nueva reserva ---------- */}
            {bookingOpen && (
                <Modal title="New reservation" onClose={() => setBookingOpen(false)}>
                    <form onSubmit={handleBookingSubmit}>
                        <div className="adm-field">
                            <label htmlFor="bk-date">Date</label>
                            <input id="bk-date" type="date" name="fecha" min={todayISO()} value={bookingForm.fecha} onChange={handleBookingChange} required />
                        </div>
                        <div className="adm-field">
                            <label htmlFor="bk-area">Area</label>
                            <select id="bk-area" name="area_id" value={bookingForm.area_id} onChange={handleBookingChange} required>
                                <option value="">Select an area</option>
                                {areas.map((a) => <option key={a.id} value={a.id}>{a.area_name}</option>)}
                            </select>
                        </div>
                        <div className="adm-table-fields">
                            <div className="adm-field">
                                <label htmlFor="bk-start">Start time</label>
                                <input id="bk-start" type="time" name="hora_inicio" value={bookingForm.hora_inicio} onChange={handleBookingChange} required />
                            </div>
                            <div className="adm-field">
                                <label htmlFor="bk-end">End time</label>
                                <input id="bk-end" type="time" name="hora_fin" value={bookingForm.hora_fin} onChange={handleBookingChange} required />
                            </div>
                        </div>
                        <div className="adm-field">
                            <label htmlFor="bk-guests">Guests</label>
                            <input id="bk-guests" type="number" name="cantidad_personas" min="1" max="20" value={bookingForm.cantidad_personas} onChange={handleBookingChange} required />
                        </div>

                        {bookingError && <p className="adm-form-error" role="alert">{bookingError}</p>}

                        <div className="adm-dialog-actions">
                            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setBookingOpen(false)}>Cancel</button>
                            <button type="submit" className="adm-btn" disabled={bookingBusy}>
                                <span>
                                    {bookingBusy && <i className="adm-spinner" aria-hidden="true" />}
                                    Check availability
                                </span>
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* ---------- Foto de perfil ---------- */}
            {photoOpen && (
                <Modal title="Profile photo" onClose={() => setPhotoOpen(false)} size="sm">
                    <div className="user-photo-picker">
                        <Avatar
                            user={{ user_name: profile?.user_name || 'Bristo', foto_url: photoPreview || profile?.foto_url }}
                            className="user-avatar-preview"
                        />
                        <div className="adm-field">
                            <label htmlFor="photo-input">Choose an image (JPG, PNG or WebP · max 2 MB)</label>
                            <input
                                id="photo-input"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handlePhotoChange}
                            />
                        </div>
                    </div>

                    <div className="adm-dialog-actions">
                        <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setPhotoOpen(false)}>Cancel</button>
                        {profile?.foto_url && (
                            <button type="button" className="adm-btn adm-btn-danger" onClick={handlePhotoRemove} disabled={photoSaving}>
                                Remove
                            </button>
                        )}
                        <button type="button" className="adm-btn" onClick={handlePhotoSave} disabled={!photoFile || photoSaving}>
                            <span>
                                {photoSaving && <i className="adm-spinner" aria-hidden="true" />}
                                Save photo
                            </span>
                        </button>
                    </div>
                </Modal>
            )}

            <Toast toast={toast} />
        </div>
    )
}

export default Profile
