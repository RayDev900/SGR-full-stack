import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllUsers, getAllRoles, createUser, toggleUserStatus, updateUserRole, getUserReservations } from '../../api/usersApi'
import './dashboard.css'
import './users.css'

const Users = () => {
    const navigate = useNavigate()
    const [users, setUsers] = useState([])
    const [roles, setRoles] = useState([])
    const [loading, setLoading] = useState(true)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [showReservationsModal, setShowReservationsModal] = useState(false)
    const [selectedUser, setSelectedUser] = useState(null)
    const [reservations, setReservations] = useState([])
    const [formData, setFormData] = useState({ user_name: '', email: '', password: '', rol_id: '' })

    useEffect(() => {
        fetchAll()
    }, [])

    const fetchAll = async () => {
        try {
            const [usersRes, rolesRes] = await Promise.all([getAllUsers(), getAllRoles()])
            const usersData = await usersRes.json()
            const rolesData = await rolesRes.json()
            setUsers(usersData.users || [])
            setRoles(rolesData.roles || [])
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

    const handleCreate = async () => {
        try {
            const response = await createUser(formData)
            const data = await response.json()
            if (response.ok) {
                alert('User created!')
                setShowCreateModal(false)
                setFormData({ user_name: '', email: '', password: '', rol_id: '' })
                fetchAll()
            } else {
                alert(data.message || 'Error')
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleToggle = async (id) => {
        try {
            const response = await toggleUserStatus(id)
            if (response.ok) fetchAll()
        } catch (error) {
            console.error(error)
        }
    }

    const handleRoleChange = async (id, rol_id) => {
        try {
            const response = await updateUserRole(id, rol_id)
            if (response.ok) fetchAll()
        } catch (error) {
            console.error(error)
        }
    }

    const handleViewReservations = async (user) => {
        setSelectedUser(user)
        try {
            const response = await getUserReservations(user.id)
            const data = await response.json()
            setReservations(data.reservations || [])
            setShowReservationsModal(true)
        } catch (error) {
            console.error(error)
        }
    }

    const getStatusColor = (status) => {
        if (status === 'cancelled') return 'status-cancelled'
        if (status === 'confirmed') return 'status-confirmed'
        return 'status-pending'
    }

    return (
        <div className="dashboard-screen">
            <aside className="dashboard-sidebar">
                <h2 className="sidebar-title"><span className="accent">B</span>risto</h2>
                <nav className="sidebar-nav">
                    <button className="sidebar-btn" onClick={() => navigate('/admin')}>📊 Dashboard</button>
                    <button className="sidebar-btn" onClick={() => navigate('/admin/reservations')}>📋 Reservations</button>
                    <button className="sidebar-btn" onClick={() => navigate('/admin/areas')}>📍 Areas</button>
                    <button className="sidebar-btn active">👥 Users</button>
                </nav>
                <button className="sidebar-logout" onClick={() => { localStorage.removeItem('token'); navigate('/') }}>Logout</button>
            </aside>
            <main className="dashboard-main">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Users</h1>
                    <button className="btn-new" onClick={() => setShowCreateModal(true)}>+ New User</button>
                </div>

                {loading ? <p className="loading">Loading...</p> : (
                    <div className="reservations-table-container">
                        <table className="reservations-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>
                                        <td>{user.user_name}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <select
                                                className="role-select"
                                                value={user.rol_id}
                                                onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                            >
                                                {roles.map(role => (
                                                    <option key={role.id} value={role.id}>{role.rol_name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>
                                            <span className={`res-status ${user.activo ? 'status-confirmed' : 'status-cancelled'}`}>
                                                {user.activo ? 'Active' : 'Banned'}
                                            </span>
                                        </td>
                                        <td>{new Date(user.created_at).toLocaleDateString('en-US', { timeZone: 'UTC' })}</td>
                                        <td>
                                            <div className="user-actions">
                                                <button className="btn-detail" onClick={() => handleViewReservations(user)}>
                                                    Reservations
                                                </button>
                                                <button
                                                    className={user.activo ? 'btn-ban' : 'btn-unban'}
                                                    onClick={() => handleToggle(user.id)}
                                                >
                                                    {user.activo ? 'Ban' : 'Unban'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>New User</h3>
                            <button className="close-detail" onClick={() => setShowCreateModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <input type="text" name="user_name" placeholder="Username" value={formData.user_name} onChange={handleChange} className="summary-input" />
                            <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} className="summary-input" />
                            <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} className="summary-input" />
                            <select name="rol_id" value={formData.rol_id} onChange={handleChange} className="summary-input">
                                <option value="">Select role</option>
                                {roles.map(role => (
                                    <option key={role.id} value={role.id}>{role.rol_name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-back" onClick={() => setShowCreateModal(false)}>Cancel</button>
                            <button className="btn-confirm" onClick={handleCreate}>Create</button>
                        </div>
                    </div>
                </div>
            )}
            {showReservationsModal && selectedUser && (
                <div className="modal-overlay">
                    <div className="modal modal-large">
                        <div className="modal-header">
                            <h3>Reservations — {selectedUser.user_name}</h3>
                            <button className="close-detail" onClick={() => setShowReservationsModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            {reservations.length === 0 ? (
                                <p className="no-reservations">No reservations found</p>
                            ) : (
                                <table className="reservations-table">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Area</th>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>People</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reservations.map(r => (
                                            <tr key={r.id}>
                                                <td>{r.id}</td>
                                                <td>{r.area_name}</td>
                                                <td>{new Date(r.fecha).toLocaleDateString('en-US', { timeZone: 'UTC' })}</td>
                                                <td>{r.hora_inicio} → {r.hora_fin}</td>
                                                <td>{r.cantidad_personas}</td>
                                                <td><span className={`res-status ${getStatusColor(r.status)}`}>{r.status}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}

export default Users