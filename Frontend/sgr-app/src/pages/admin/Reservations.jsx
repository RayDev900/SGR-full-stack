import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import {
    PiMagnifyingGlassLight,
    PiArrowUpLight,
    PiArrowDownLight,
    PiCaretLeftLight,
    PiCaretRightLight,
    PiXLight,
    PiCalendarCheckLight,
} from 'react-icons/pi'
import AdminSidebar from '../../components/AdminSidebar'
import { getAllReservations } from '../../api/reservationsApi'
import './dashboard.css'
import './reservations.css'

const PAGE_SIZE = 10

const STATUS_FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'pending', label: 'Pending' },
    { key: 'cancelled', label: 'Cancelled' },
]

/* ---------- Helpers ---------- */

// Cualquier estado distinto de confirmed/cancelled se trata como pending (igual que antes)
const statusKey = (status) => (status === 'confirmed' || status === 'cancelled' ? status : 'pending')

const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

const formatLongDate = (iso) =>
    new Date(iso).toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
    })

const formatTime = (t) => {
    if (!t) return '—'
    const [h, m] = t.split(':').map(Number)
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`
}

const timeRange = (r) => `${formatTime(r.hora_inicio)} – ${formatTime(r.hora_fin)}`

const contactHref = (contact) =>
    contact.includes('@') ? `mailto:${contact}` : `tel:${contact.replace(/[^\d+]/g, '')}`

/* ---------- Componente ---------- */

const Reservations = () => {
    const [reservations, setReservations] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)
    const [selected, setSelected] = useState(null)

    const [query, setQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [sortDir, setSortDir] = useState('desc')
    const [page, setPage] = useState(1)

    const triggerRef = useRef(null)
    const closeBtnRef = useRef(null)

    const fetchReservations = useCallback(async () => {
        setError(false)
        try {
            const response = await getAllReservations()
            const data = await response.json()
            setReservations(data.allReservations || [])
        } catch (err) {
            console.error('Error fetching reservations:', err)
            setError(true)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchReservations()
    }, [fetchReservations])

    /* Conteo por estado (para los filtros) */
    const counts = useMemo(() => {
        const base = { all: reservations.length, confirmed: 0, pending: 0, cancelled: 0 }
        reservations.forEach((r) => { base[statusKey(r.status)] += 1 })
        return base
    }, [reservations])

    /* Búsqueda, filtro y orden */
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()

        const list = reservations.filter((r) => {
            if (statusFilter !== 'all' && statusKey(r.status) !== statusFilter) return false
            if (!q) return true
            return [r.id, r.nombre_cliente, r.area_name, r.contacto_cliente]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(q))
        })

        const dir = sortDir === 'asc' ? 1 : -1
        return [...list].sort((a, b) => {
            const diff = new Date(a.fecha).getTime() - new Date(b.fecha).getTime()
            if (diff !== 0) return diff * dir
            return String(a.hora_inicio).localeCompare(String(b.hora_inicio)) * dir
        })
    }, [reservations, query, statusFilter, sortDir])

    /* Paginación */
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const start = (currentPage - 1) * PAGE_SIZE
    const visible = filtered.slice(start, start + PAGE_SIZE)

    const hasFilters = query.trim() !== '' || statusFilter !== 'all'

    const clearFilters = () => {
        setQuery('')
        setStatusFilter('all')
        setPage(1)
    }

    /* Panel de detalle: foco, Escape y bloqueo del scroll */
    const openDetail = (reservation) => {
        triggerRef.current = document.activeElement
        setSelected(reservation)
    }

    const closeDetail = useCallback(() => {
        setSelected(null)
        triggerRef.current?.focus?.()
    }, [])

    useEffect(() => {
        if (!selected) return

        closeBtnRef.current?.focus()
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        const onKeyDown = (e) => {
            if (e.key === 'Escape') closeDetail()
        }
        window.addEventListener('keydown', onKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [selected, closeDetail])

    return (
        <div className="dashboard-screen">
            <AdminSidebar active="reservations" />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <h1 className="dashboard-title">Reservations</h1>
                    <p className="dashboard-date">
                        {reservations.length} {reservations.length === 1 ? 'reservation' : 'reservations'} in total
                    </p>
                </header>

                {error && (
                    <div className="dashboard-error" role="alert">
                        <p>We could not load the reservations.</p>
                        <button type="button" onClick={() => { setLoading(true); fetchReservations() }}>
                            Try again
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="panel" aria-busy="true" aria-label="Loading">
                        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton skeleton-row" />)}
                    </div>
                ) : (
                    <section className="panel res-panel">
                        {/* Búsqueda y filtros */}
                        <div className="res-toolbar">
                            <label className="res-search">
                                <PiMagnifyingGlassLight aria-hidden="true" />
                                <input
                                    type="search"
                                    placeholder="Search by client, area or number"
                                    value={query}
                                    onChange={(e) => { setQuery(e.target.value); setPage(1) }}
                                    aria-label="Search reservations"
                                />
                            </label>

                            <div className="res-chips" role="group" aria-label="Filter by status">
                                {STATUS_FILTERS.map(({ key, label }) => (
                                    <button
                                        key={key}
                                        type="button"
                                        className={`res-chip${statusFilter === key ? ' active' : ''}`}
                                        aria-pressed={statusFilter === key}
                                        onClick={() => { setStatusFilter(key); setPage(1) }}
                                    >
                                        {label}
                                        <small>{counts[key]}</small>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {visible.length > 0 ? (
                            <>
                                <div className="table-scroll">
                                    <table className="reservations-table res-table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Client</th>
                                                <th scope="col">Area</th>
                                                <th scope="col" aria-sort={sortDir === 'asc' ? 'ascending' : 'descending'}>
                                                    <button
                                                        type="button"
                                                        className="sort-btn"
                                                        onClick={() => { setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); setPage(1) }}
                                                        aria-label={`Sort by date, currently ${sortDir === 'asc' ? 'oldest first' : 'newest first'}`}
                                                    >
                                                        Date
                                                        {sortDir === 'asc' ? <PiArrowUpLight aria-hidden="true" /> : <PiArrowDownLight aria-hidden="true" />}
                                                    </button>
                                                </th>
                                                <th scope="col">Time</th>
                                                <th scope="col" className="col-num">Guests</th>
                                                <th scope="col">Status</th>
                                                <th scope="col"><span className="sr-only">Actions</span></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {visible.map((r) => (
                                                <tr
                                                    key={r.id}
                                                    className={`res-row${selected?.id === r.id ? ' row-selected' : ''}`}
                                                    onClick={() => openDetail(r)}
                                                >
                                                    <td className="cell-id">{r.id}</td>
                                                    <td className="cell-client">{r.nombre_cliente}</td>
                                                    <td>{r.area_name}</td>
                                                    <td>{formatDate(r.fecha)}</td>
                                                    <td className="cell-time">{timeRange(r)}</td>
                                                    <td className="col-num">{r.cantidad_personas}</td>
                                                    <td>
                                                        <span className={`res-status status-${statusKey(r.status)}`}>{r.status}</span>
                                                    </td>
                                                    <td className="cell-action">
                                                        <button
                                                            type="button"
                                                            className="view-btn"
                                                            onClick={(e) => { e.stopPropagation(); openDetail(r) }}
                                                            aria-label={`View reservation ${r.id}`}
                                                        >
                                                            View
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="res-pagination">
                                    <p>
                                        Showing {start + 1}–{start + visible.length} of {filtered.length}
                                    </p>
                                    <div className="res-pager">
                                        <button
                                            type="button"
                                            onClick={() => setPage(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            aria-label="Previous page"
                                        >
                                            <PiCaretLeftLight aria-hidden="true" />
                                        </button>
                                        <span>Page {currentPage} of {totalPages}</span>
                                        <button
                                            type="button"
                                            onClick={() => setPage(currentPage + 1)}
                                            disabled={currentPage === totalPages}
                                            aria-label="Next page"
                                        >
                                            <PiCaretRightLight aria-hidden="true" />
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="empty-state">
                                <PiCalendarCheckLight aria-hidden="true" />
                                <p>{hasFilters ? 'No reservations match your filters.' : 'No reservations yet.'}</p>
                                {hasFilters && (
                                    <button type="button" className="link-btn" onClick={clearFilters}>
                                        Clear filters
                                    </button>
                                )}
                            </div>
                        )}
                    </section>
                )}
            </main>

            {/* ---------- Panel de detalle ---------- */}
            {selected && (
                <>
                    <div className="drawer-backdrop" onClick={closeDetail} aria-hidden="true" />
                    <aside
                        className="res-drawer"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="drawer-title"
                    >
                        <div className="drawer-head">
                            <div>
                                <p className="drawer-eyebrow">Reservation</p>
                                <h2 id="drawer-title">#{selected.id}</h2>
                            </div>
                            <button
                                type="button"
                                className="drawer-close"
                                ref={closeBtnRef}
                                onClick={closeDetail}
                                aria-label="Close details"
                            >
                                <PiXLight aria-hidden="true" />
                            </button>
                        </div>

                        <span className={`res-status status-${statusKey(selected.status)}`}>{selected.status}</span>

                        <dl className="drawer-list">
                            <div>
                                <dt>Client</dt>
                                <dd>{selected.nombre_cliente}</dd>
                            </div>
                            <div>
                                <dt>Contact</dt>
                                <dd>
                                    {selected.contacto_cliente
                                        ? <a href={contactHref(selected.contacto_cliente)}>{selected.contacto_cliente}</a>
                                        : '—'}
                                </dd>
                            </div>
                            <div>
                                <dt>Area</dt>
                                <dd>{selected.area_name}</dd>
                            </div>
                            <div>
                                <dt>Date</dt>
                                <dd>{formatLongDate(selected.fecha)}</dd>
                            </div>
                            <div>
                                <dt>Time</dt>
                                <dd>{timeRange(selected)}</dd>
                            </div>
                            <div>
                                <dt>Guests</dt>
                                <dd>{selected.cantidad_personas}</dd>
                            </div>
                        </dl>
                    </aside>
                </>
            )}
        </div>
    )
}

export default Reservations