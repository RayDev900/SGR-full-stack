import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import {
    PiCalendarBlankLight,
    PiCalendarDotsLight,
    PiHourglassMediumLight,
    PiXCircleLight,
    PiTrendDownLight,
    PiChartBarLight,
    PiArrowRightLight,
} from 'react-icons/pi'
import AdminSidebar from '../../components/AdminSidebar'
import {
    getDashboardStats,
    getReservationsByDay,
    getAreasDemand,
    getAllReservations,
    getCancellationRate,
} from '../../api/reservationsApi'
import './dashboard.css'

const COLORS = ['#E5C98B', '#8A9A5B', '#c29b4e', '#5C6A3D', '#F0DEB4']

/* ---------- Helpers ---------- */

const prefersReducedMotion = () =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Anima un número de 0 al valor final
function useCountUp(target, duration = 1000) {
    const [value, setValue] = useState(0)

    useEffect(() => {
        const end = Number(target) || 0
        if (prefersReducedMotion() || end === 0) {
            const frame = requestAnimationFrame(() => setValue(end))
            return () => cancelAnimationFrame(frame)
        }

        let raf
        let start
        const tick = (now) => {
            if (start === undefined) start = now
            const progress = Math.min((now - start) / duration, 1)
            setValue(end * (1 - Math.pow(1 - progress, 3)))
            if (progress < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [target, duration])

    return value
}

/* ---------- Piezas pequeñas ---------- */

function StatCard(props) {
    const animated = useCountUp(props.value)

    return (
        <article className={`stat-card ${props.variant}`} style={{ '--i': props.index }}>
            <div className="stat-top">
                <span className="stat-label">{props.label}</span>
                <span className="stat-icon"><props.icon aria-hidden="true" /></span>
            </div>
            <span className="stat-value">{Math.round(animated)}</span>
        </article>
    )
}

function ChartTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null
    const item = payload[0]
    return (
        <div className="chart-tooltip">
            <span className="chart-tooltip-label">{label ?? item.name}</span>
            <span className="chart-tooltip-value">
                {item.value} {item.value === 1 ? 'reservation' : 'reservations'}
            </span>
        </div>
    )
}

function EmptyState({ message }) {
    return (
        <div className="empty-state">
            <PiChartBarLight aria-hidden="true" />
            <p>{message}</p>
        </div>
    )
}

function RateCard({ rate }) {
    const animated = useCountUp(rate.rate || 0)
    const display = Number.isInteger(rate.rate || 0) ? Math.round(animated) : animated.toFixed(1)

    return (
        <article className="panel rate-card">
            <div className="stat-top">
                <h3 className="panel-title">Cancellation rate</h3>
                <span className="stat-icon"><PiTrendDownLight aria-hidden="true" /></span>
            </div>

            <div className="rate-body">
                <span className="rate-value">{display}<small>%</small></span>
                <div className="rate-bar" aria-hidden="true">
                    <span style={{ '--p': Math.min(rate.rate || 0, 100) / 100 }} />
                </div>
                <span className="rate-detail">
                    {rate.cancelled} of {rate.total} reservations this month
                </span>
            </div>
        </article>
    )
}

/* ---------- Dashboard ---------- */

const Dashboard = () => {
    const navigate = useNavigate()
    const [stats, setStats] = useState({ reservas_hoy: 0, reservas_mes: 0, reservas_pendientes: 0, reservas_canceladas: 0 })
    const [cancellationRate, setCancellationRate] = useState({ total: 0, cancelled: 0, rate: 0 })
    const [byDay, setByDay] = useState([])
    const [areasDemand, setAreasDemand] = useState([])
    const [recentReservations, setRecentReservations] = useState([])
    const [filter, setFilter] = useState('week')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    const fetchAll = useCallback(async () => {
        setError(false)
        try {
            const [statsRes, byDayRes, areasRes, recentRes, rateRes] = await Promise.all([
                getDashboardStats(),
                getReservationsByDay(filter),
                getAreasDemand(),
                getAllReservations(),
                getCancellationRate(),
            ])

            const statsData = await statsRes.json()
            const byDayData = await byDayRes.json()
            const areasData = await areasRes.json()
            const recentData = await recentRes.json()
            const rateData = await rateRes.json()

            setStats(statsData.stats)
            setCancellationRate(rateData.data)
            setByDay(
                byDayData.data.map((d) => ({
                    fecha: new Date(d.fecha).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
                    total: parseInt(d.total),
                }))
            )
            setAreasDemand(
                areasData.data.map((a) => ({
                    name: a.area_name,
                    value: parseInt(a.total),
                }))
            )
            setRecentReservations((recentData.allReservations || []).slice(0, 5))
        } catch (err) {
            console.error('Error fetching dashboard data:', err)
            setError(true)
        } finally {
            setLoading(false)
        }
    }, [filter])

    useEffect(() => {
        fetchAll()
    }, [fetchAll])

    const statCards = [
        { label: "Today's reservations", value: stats.reservas_hoy, icon: PiCalendarBlankLight, variant: 'is-featured' },
        { label: 'This month', value: stats.reservas_mes, icon: PiCalendarDotsLight, variant: '' },
        { label: 'Pending', value: stats.reservas_pendientes, icon: PiHourglassMediumLight, variant: '' },
        { label: 'Cancelled', value: stats.reservas_canceladas, icon: PiXCircleLight, variant: 'is-negative' },
    ]

    const hasBarData = byDay.some((d) => d.total > 0)
    const areasTotal = areasDemand.reduce((sum, a) => sum + a.value, 0)

    return (
        <div className="dashboard-screen">
            <AdminSidebar />

            {/* ---------- Contenido ---------- */}
            <main className="dashboard-main">
                <header className="dashboard-header">
                    <h1 className="dashboard-title">Dashboard</h1>
                    <p className="dashboard-date">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </header>

                {error && (
                    <div className="dashboard-error" role="alert">
                        <p>We could not load the dashboard data.</p>
                        <button type="button" onClick={() => { setLoading(true); fetchAll() }}>Try again</button>
                    </div>
                )}

                {loading ? (
                    <div className="dashboard-skeleton" aria-busy="true" aria-label="Loading">
                        <div className="stats-grid">
                            {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton skeleton-stat" />)}
                        </div>
                        <div className="charts-grid">
                            <div className="skeleton skeleton-panel" />
                            <div className="skeleton skeleton-panel" />
                        </div>
                        <div className="bottom-grid">
                            <div className="skeleton skeleton-panel" />
                            <div className="skeleton skeleton-panel" />
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Indicadores */}
                        <section className="stats-grid" aria-label="Key figures">
                            {statCards.map((card, i) => (
                                <StatCard key={card.label} index={i} {...card} />
                            ))}
                        </section>

                        {/* Gráficas */}
                        <section className="charts-grid">
                            <article className="panel" style={{ '--i': 4 }}>
                                <div className="panel-header">
                                    <h3 className="panel-title">Reservations</h3>
                                    <div className="chart-filters" role="group" aria-label="Period">
                                        <button
                                            type="button"
                                            className={`filter-btn${filter === 'week' ? ' active' : ''}`}
                                            aria-pressed={filter === 'week'}
                                            onClick={() => setFilter('week')}
                                        >
                                            Week
                                        </button>
                                        <button
                                            type="button"
                                            className={`filter-btn${filter === 'month' ? ' active' : ''}`}
                                            aria-pressed={filter === 'month'}
                                            onClick={() => setFilter('month')}
                                        >
                                            Month
                                        </button>
                                    </div>
                                </div>

                                {hasBarData ? (
                                    <ResponsiveContainer width="100%" height={240}>
                                        <BarChart data={byDay} margin={{ top: 8, right: 0, left: -16, bottom: 0 }}>
                                            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                                            <XAxis
                                                dataKey="fecha"
                                                tickLine={false}
                                                axisLine={false}
                                                tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                                                dy={8}
                                            />
                                            <YAxis
                                                allowDecimals={false}
                                                tickLine={false}
                                                axisLine={false}
                                                tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                                            />
                                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(229,201,139,0.06)' }} />
                                            <Bar dataKey="total" fill="#E5C98B" radius={[3, 3, 0, 0]} maxBarSize={34} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <EmptyState message={`No reservations this ${filter}.`} />
                                )}
                            </article>

                            <article className="panel" style={{ '--i': 5 }}>
                                <div className="panel-header">
                                    <h3 className="panel-title">Top areas</h3>
                                </div>

                                {areasTotal > 0 ? (
                                    <>
                                        <div className="donut">
                                            <ResponsiveContainer width="100%" height={190}>
                                                <PieChart>
                                                    <Pie
                                                        data={areasDemand}
                                                        dataKey="value"
                                                        nameKey="name"
                                                        innerRadius={58}
                                                        outerRadius={84}
                                                        paddingAngle={3}
                                                        stroke="none"
                                                    >
                                                        {areasDemand.map((_, i) => (
                                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip content={<ChartTooltip />} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                            <div className="donut-center">
                                                <strong>{areasTotal}</strong>
                                                <span>total</span>
                                            </div>
                                        </div>

                                        <ul className="area-legend">
                                            {areasDemand.map((a, i) => (
                                                <li key={a.name}>
                                                    <i style={{ background: COLORS[i % COLORS.length] }} aria-hidden="true" />
                                                    <span className="area-name">{a.name}</span>
                                                    <span className="area-count">
                                                        {a.value}
                                                        <small>{Math.round((a.value / areasTotal) * 100)}%</small>
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                ) : (
                                    <EmptyState message="No area data yet." />
                                )}
                            </article>
                        </section>

                        {/* Recientes y tasa de cancelación */}
                        <section className="bottom-grid">
                            <article className="panel" style={{ '--i': 6 }}>
                                <div className="panel-header">
                                    <h3 className="panel-title">Recent reservations</h3>
                                    <button
                                        type="button"
                                        className="link-btn"
                                        onClick={() => navigate('/admin/reservations')}
                                    >
                                        View all <PiArrowRightLight aria-hidden="true" />
                                    </button>
                                </div>

                                {recentReservations.length > 0 ? (
                                    <div className="table-scroll">
                                        <table className="reservations-table">
                                            <thead>
                                                <tr>
                                                    <th scope="col">#</th>
                                                    <th scope="col">Client</th>
                                                    <th scope="col">Area</th>
                                                    <th scope="col">Date</th>
                                                    <th scope="col">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {recentReservations.map((r) => (
                                                    <tr key={r.id}>
                                                        <td className="cell-id">{r.id}</td>
                                                        <td className="cell-client">{r.nombre_cliente}</td>
                                                        <td>{r.area_name}</td>
                                                        <td>
                                                            {new Date(r.fecha).toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric',
                                                                timeZone: 'UTC',
                                                            })}
                                                        </td>
                                                        <td>
                                                            <span className={`res-status status-${r.status}`}>{r.status}</span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <EmptyState message="No reservations yet." />
                                )}
                            </article>

                            <RateCard rate={cancellationRate} />
                        </section>
                    </>
                )}
            </main>
        </div>
    )
}

export default Dashboard