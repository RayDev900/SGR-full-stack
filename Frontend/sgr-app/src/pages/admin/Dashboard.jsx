import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { getDashboardStats, getReservationsByDay, getAreasDemand, getAllReservations } from '../../api/reservationsApi'
import './dashboard.css'

const COLORS = ['#E5C98B', '#5C6A3D', '#c29b4e', '#4b5a2c', '#a07838']

const Dashboard = () => {
    const navigate = useNavigate()
    const [stats, setStats] = useState({ reservas_hoy: 0, reservas_mes: 0, reservas_pendientes: 0, reservas_canceladas: 0 })
    const [byDay, setByDay] = useState([])
    const [areasDemand, setAreasDemand] = useState([])
    const [recentReservations, setRecentReservations] = useState([])
    const [filter, setFilter] = useState('week')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [statsRes, byDayRes, areasRes, recentRes] = await Promise.all([
                    getDashboardStats(),
                    getReservationsByDay(filter),
                    getAreasDemand(),
                    getAllReservations()
                ])

                const statsData = await statsRes.json()
                const byDayData = await byDayRes.json()
                const areasData = await areasRes.json()
                const recentData = await recentRes.json()

                setStats(statsData.stats)
                setByDay(byDayData.data.map(d => ({
                    fecha: new Date(d.fecha).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
                    total: parseInt(d.total)
                })))
                setAreasDemand(areasData.data.map(a => ({
                    name: a.area_name,
                    value: parseInt(a.total)
                })))
                setRecentReservations((recentData.allReservations || []).slice(0, 5))
            } catch (error) {
                console.error('Error fetching dashboard data:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchAll()
    }, [filter])

    const statCards = [
        { label: "Today's Reservations", value: stats.reservas_hoy,        icon: '📅', color: 'card-today'     },
        { label: 'Monthly Reservations', value: stats.reservas_mes,        icon: '📆', color: 'card-month'     },
        { label: 'Pending',              value: stats.reservas_pendientes, icon: '⏳', color: 'card-pending'   },
        { label: 'Cancelled',            value: stats.reservas_canceladas, icon: '❌', color: 'card-cancelled' },
    ]

    const getStatusColor = (status) => {
        if (status === 'cancelled') return 'status-cancelled'
        if (status === 'confirmed') return 'status-confirmed'
        return 'status-pending'
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        navigate('/')
    }

    return (
        <div className="dashboard-screen">

            {/* SIDEBAR */}
            <aside className="dashboard-sidebar">
                <h2 className="sidebar-title"><span className="accent">B</span>risto</h2>
                <nav className="sidebar-nav">
                    <button className="sidebar-btn active">📊 Dashboard</button>
                    <button className="sidebar-btn" onClick={() => navigate('/admin/reservations')}>📋 Reservations</button>
                    <button className="sidebar-btn" onClick={() => navigate('/admin/areas')}>📍 Areas</button>
                    <button className="sidebar-btn" onClick={() => navigate('/admin/users')}>👥 Users</button>
                </nav>
                <button className="sidebar-logout" onClick={handleLogout}>Logout</button>
            </aside>

            {/* MAIN */}
            <main className="dashboard-main">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Dashboard</h1>
                    <p className="dashboard-date">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>

                {loading ? <p className="loading">Loading...</p> : (
                    <>
                        {/* MÉTRICAS */}
                        <div className="stats-grid">
                            {statCards.map((card, i) => (
                                <div key={i} className={`stat-card ${card.color}`}>
                                    <div className="stat-icon">{card.icon}</div>
                                    <div className="stat-info">
                                        <span className="stat-value">{card.value}</span>
                                        <span className="stat-label">{card.label}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* GRÁFICOS */}
                        <div className="charts-grid">

                            {/* BARRAS */}
                            <div className="chart-card">
                                <div className="chart-header">
                                    <h3 className="chart-title">Reservations</h3>
                                    <div className="chart-filters">
                                        <button className={`filter-btn ${filter === 'week' ? 'active' : ''}`} onClick={() => setFilter('week')}>Week</button>
                                        <button className={`filter-btn ${filter === 'month' ? 'active' : ''}`} onClick={() => setFilter('month')}>Month</button>
                                    </div>
                                </div>
                                <ResponsiveContainer width="100%" height={220}>
                                    <BarChart data={byDay}>
                                        <XAxis dataKey="fecha" stroke="#888" fontSize={12} />
                                        <YAxis stroke="#888" fontSize={12} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1D211C', border: '1px solid #2a2a2a', borderRadius: '8px' }}
                                            labelStyle={{ color: '#E5C98B' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Bar dataKey="total" fill="#E5C98B" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* PIE */}
                            <div className="chart-card">
                                <div className="chart-header">
                                    <h3 className="chart-title">Top Areas</h3>
                                </div>
                                <ResponsiveContainer width="100%" height={220}>
                                    <PieChart>
                                        <Pie data={areasDemand} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                            {areasDemand.map((_, i) => (
                                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1D211C', border: '1px solid #2a2a2a', borderRadius: '8px' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                        </div>

                        {/* RECIENTES */}
                        <div className="recent-card">
                            <h3 className="chart-title">Recent Reservations</h3>
                            <table className="reservations-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Client</th>
                                        <th>Area</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentReservations.map(r => (
                                        <tr key={r.id}>
                                            <td>{r.id}</td>
                                            <td>{r.nombre_cliente}</td>
                                            <td>{r.area_name}</td>
                                            <td>{new Date(r.fecha).toLocaleDateString('en-US', { timeZone: 'UTC' })}</td>
                                            <td><span className={`res-status ${getStatusColor(r.status)}`}>{r.status}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </main>
        </div>
    )
}

export default Dashboard