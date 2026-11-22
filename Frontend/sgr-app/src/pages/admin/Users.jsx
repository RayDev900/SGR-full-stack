import { useState, useEffect, useCallback, useMemo } from 'react'
import {
    PiPlusLight,
    PiMagnifyingGlassLight,
    PiUsersLight,
    PiUserCircleLight,
    PiXCircleLight,
    PiCheckCircleLight,
    PiCalendarCheckLight,
    PiArrowRightLight,
} from 'react-icons/pi'
import AdminSidebar from '../../components/AdminSidebar'
import {
    Modal,
    Drawer,
    ConfirmDialog,
    Switch,
    Toast,
    useToast,
} from '../../components/AdminUI'
import {
    getAllUsers,
    getAllRoles,
    createUser,
    toggleUserStatus,
    updateUserRole,
    getUserReservations,
} from '../../api/usersApi'
import './dashboard.css'
import './users.css'

const EMPTY_FORM = { user_name: '', email: '', password: '', rol_id: '' }
const NETWORK_ERROR = 'We could not reach the server. Please try again.'

const statusKey = (status) =>
    status === 'confirmed' || status === 'cancelled' ? status : 'pending'

const Users = () => {
    const { toast, notify } = useToast()

    const [users, setUsers] = useState([])
    const [roles, setRoles] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    const [query, setQuery] = useState('')
    const [filter, setFilter] = useState('all')

    const [createOpen, setCreateOpen] = useState(false)
    const [formData, setFormData] = useState(EMPTY_FORM)
    const [formError, setFormError] = useState('')
    const [creating, setCreating] = useState(false)

    const [selectedUser, setSelectedUser] = useState(null)
    const [reservations, setReservations] = useState([])
    const [reservationsLoading, setReservationsLoading] = useState(false)

    const [banTarget, setBanTarget] = useState(null)
    const [busyKey, setBusyKey] = useState(null)

    const fetchAll = useCallback(async () => {
        setError(false)
        try {
            const [usersRes, rolesRes] = await Promise.all([getAllUsers(), getAllRoles()])
            const usersData = await usersRes.json()
            const rolesData = await rolesRes.json()
            setUsers(usersData.users || [])
            setRoles(rolesData.roles || [])
        } catch (err) {
            console.error(err)
            setError(true)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchAll()
    }, [fetchAll])

    /* ---------- Crear usuario ---------- */
    const openCreate = () => {
        setFormData(EMPTY_FORM)
        setFormError('')
        setCreateOpen(true)
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
        if (formError) setFormError('')
    }

    const handleCreate = async (e) => {
        e.preventDefault()
        if (creating) return
        setCreating(true)
        setFormError('')

        try {
            const response = await createUser(formData)
            const data = await response.json().catch(() => ({}))
            if (response.ok) {
                notify('User created.')
                setCreateOpen(false)
                await fetchAll()
            } else {
                setFormError(data.message || 'Could not create the user.')
            }
        } catch (err) {
            console.error(err)
            setFormError(NETWORK_ERROR)
        } finally {
            setCreating(false)
        }
    }

    /* ---------- Roles y estado ---------- */
    const handleRoleChange = async (user, rol_id) => {
        const previous = user.rol_id
        setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, rol_id: Number(rol_id) } : u))
        setBusyKey(`role-${user.id}`)
        try {
            const response = await updateUserRole(user.id, rol_id)
            if (!response.ok) throw new Error('role update failed')
            const role = roles.find((r) => String(r.id) === String(rol_id))
            notify(`Role updated to ${role?.rol_name || 'the selected role'}.`)
        } catch (err) {
            console.error(err)
            setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, rol_id: previous } : u))
            notify('Could not update the role.', 'error')
        } finally {
            setBusyKey(null)
        }
    }

    const handleToggleConfirm = async () => {
        if (!banTarget) return
        setBusyKey(`status-${banTarget.id}`)
        try {
            const response = await toggleUserStatus(banTarget.id)
            if (!response.ok) throw new Error('status update failed')
            notify(banTarget.activo ? `${banTarget.user_name} banned.` : `${banTarget.user_name} unbanned.`)
            await fetchAll()
        } catch (err) {
            console.error(err)
            notify(NETWORK_ERROR, 'error')
        } finally {
            setBusyKey(null)
            setBanTarget(null)
        }
    }

    /* ---------- Reservas del usuario ---------- */
    const handleViewReservations = async (user) => {
        setSelectedUser(user)
        setReservations([])
        setReservationsLoading(true)
        try {
            const response = await getUserReservations(user.id)
            const data = await response.json()
            setReservations(data.reservations || [])
        } catch (err) {
            console.error(err)
            notify(NETWORK_ERROR, 'error')
        } finally {
            setReservationsLoading(false)
        }
    }

    /* ---------- Datos derivados ---------- */
    const counts = useMemo(() => ({
        all: users.length,
        active: users.filter((u) => u.activo).length,
        banned: users.filter((u) => !u.activo).length,
    }), [users])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return users.filter((u) => {
            if (filter === 'active' && !u.activo) return false
            if (filter === 'banned' && u.activo) return false
            if (!q) return true
            return [u.user_name, u.email, u.rol_name]
                .filter(Boolean)
                .some((v) => String(v).toLowerCase().includes(q))
        })
    }, [users, query, filter])

    const stats = [
        { label: 'Total users', value: counts.all, icon: PiUsersLight, variant: 'is-featured' },
        { label: 'Active', value: counts.active, icon: PiCheckCircleLight, variant: '' },
        { label: 'Banned', value: counts.banned, icon: PiXCircleLight, variant: 'is-negative' },
    ]

    const filters = [
        { key: 'all', label: 'All' },
        { key: 'active', label: 'Active' },
        { key: 'banned', label: 'Banned' },
    ]

    return (
        <div className="dashboard-screen">
            <AdminSidebar active="users" />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <h1 className="dashboard-title">Users</h1>
                        <p className="dashboard-date">
                            {counts.all} {counts.all === 1 ? 'account' : 'accounts'} registered
                        </p>
                    </div>
                    <button type="button" className="adm-btn" onClick={openCreate}>
                        <span><PiPlusLight aria-hidden="true" /> New user</span>
                    </button>
                </header>

                <section className="user-stats" aria-label="Account figures">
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
                        <p>We could not load the users.</p>
                        <button type="button" onClick={() => { setLoading(true); fetchAll() }}>Try again</button>
                    </div>
                ) : (
                    <section className="panel users-panel">
                        <div className="panel-header">
                            <h3 className="panel-title">All accounts</h3>
                        </div>

                        <div className="users-toolbar">
                            <label className="res-search">
                                <PiMagnifyingGlassLight aria-hidden="true" />
                                <input
                                    type="search"
                                    placeholder="Search by name, email or role"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    aria-label="Search users"
                                />
                            </label>
                            <div className="res-chips" role="group" aria-label="Filter by status">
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
                            <div className="panel" aria-busy="true" aria-label="Loading">
                                {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton skeleton-row" />)}
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="empty-state">
                                <PiUserCircleLight aria-hidden="true" />
                                <p>{query || filter !== 'all' ? 'No users match your filters.' : 'No users yet.'}</p>
                            </div>
                        ) : (
                            <div className="table-scroll">
                                <table className="reservations-table users-table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">User</th>
                                            <th scope="col">Email</th>
                                            <th scope="col">Role</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Created</th>
                                            <th scope="col"><span className="sr-only">Actions</span></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.map((user) => (
                                            <tr key={user.id}>
                                                <td className="cell-id">{user.id}</td>
                                                <td className="cell-client">{user.user_name}</td>
                                                <td>{user.email}</td>
                                                <td>
                                                    <select
                                                        className="users-role-select"
                                                        value={user.rol_id}
                                                        disabled={busyKey === `role-${user.id}`}
                                                        aria-label={`Role for ${user.user_name}`}
                                                        onChange={(e) => handleRoleChange(user, e.target.value)}
                                                    >
                                                        {roles.map((role) => (
                                                            <option key={role.id} value={role.id}>{role.rol_name}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td>
                                                    <span className="users-status-cell">
                                                        <Switch
                                                            checked={Boolean(user.activo)}
                                                            onChange={() => setBanTarget(user)}
                                                            label={`${user.user_name} is ${user.activo ? 'active' : 'banned'}`}
                                                            disabled={busyKey === `status-${user.id}`}
                                                        />
                                                        <span className={`res-status status-${user.activo ? 'confirmed' : 'cancelled'}`}>
                                                            {user.activo ? 'Active' : 'Banned'}
                                                        </span>
                                                    </span>
                                                </td>
                                                <td>
                                                    {new Date(user.created_at).toLocaleDateString('en-US', {
                                                        month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
                                                    })}
                                                </td>
                                                <td className="cell-action">
                                                    <button
                                                        type="button"
                                                        className="view-btn"
                                                        onClick={() => handleViewReservations(user)}
                                                    >
                                                        Reservations <PiArrowRightLight aria-hidden="true" />
                                                    </button>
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

            {/* ---------- Detalle: reservas del usuario ---------- */}
            {selectedUser && (
                <Drawer
                    eyebrow="Account history"
                    title={selectedUser.user_name}
                    onClose={() => setSelectedUser(null)}
                >
                    <p className="adm-eyebrow">{selectedUser.email}</p>
                    <span className={`res-status status-${selectedUser.activo ? 'confirmed' : 'cancelled'}`}>
                        {selectedUser.activo ? 'Active' : 'Banned'}
                    </span>

                    {reservationsLoading ? (
                        <div className="users-drawer-loading" aria-busy="true" aria-label="Loading">
                            {[0, 1, 2].map((i) => <div key={i} className="skeleton skeleton-row" />)}
                        </div>
                    ) : reservations.length === 0 ? (
                        <div className="empty-state">
                            <PiCalendarCheckLight aria-hidden="true" />
                            <p>No reservations found for this user.</p>
                        </div>
                    ) : (
                        <div className="table-scroll">
                            <table className="reservations-table users-reservations">
                                <thead>
                                    <tr>
                                        <th scope="col">#</th>
                                        <th scope="col">Area</th>
                                        <th scope="col">Date</th>
                                        <th scope="col">Time</th>
                                        <th scope="col">Guests</th>
                                        <th scope="col">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reservations.map((r) => (
                                        <tr key={r.id}>
                                            <td className="cell-id">{r.id}</td>
                                            <td>{r.area_name}</td>
                                            <td>
                                                {new Date(r.fecha).toLocaleDateString('en-US', {
                                                    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
                                                })}
                                            </td>
                                            <td>{r.hora_inicio} – {r.hora_fin}</td>
                                            <td>{r.cantidad_personas}</td>
                                            <td>
                                                <span className={`res-status status-${statusKey(r.status)}`}>{r.status}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Drawer>
            )}

            {/* ---------- Confirmación de baneo ---------- */}
            {banTarget && (
                <ConfirmDialog
                    title={banTarget.activo ? 'Ban this user?' : 'Unban this user?'}
                    message={
                        banTarget.activo
                            ? `${banTarget.user_name} will lose access until you reactivate the account.`
                            : `${banTarget.user_name} will regain access to their account.`
                    }
                    confirmLabel={banTarget.activo ? 'Ban user' : 'Unban user'}
                    busy={busyKey === `status-${banTarget.id}`}
                    onConfirm={handleToggleConfirm}
                    onCancel={() => setBanTarget(null)}
                />
            )}

            {/* ---------- Nuevo usuario ---------- */}
            {createOpen && (
                <Modal title="New user" onClose={() => setCreateOpen(false)}>
                    <form onSubmit={handleCreate}>
                        <div className="adm-field">
                            <label htmlFor="new-username">Username</label>
                            <input id="new-username" type="text" name="user_name" placeholder="jdoe" value={formData.user_name} onChange={handleChange} required />
                        </div>
                        <div className="adm-field">
                            <label htmlFor="new-email">Email</label>
                            <input id="new-email" type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required />
                        </div>
                        <div className="adm-field">
                            <label htmlFor="new-password">Password</label>
                            <input id="new-password" type="password" name="password" placeholder="At least 8 characters" minLength="8" value={formData.password} onChange={handleChange} required />
                        </div>
                        <div className="adm-field">
                            <label htmlFor="new-role">Role</label>
                            <select id="new-role" name="rol_id" value={formData.rol_id} onChange={handleChange} required>
                                <option value="">Select a role</option>
                                {roles.map((role) => (
                                    <option key={role.id} value={role.id}>{role.rol_name}</option>
                                ))}
                            </select>
                        </div>

                        {formError && <p className="adm-form-error" role="alert">{formError}</p>}

                        <div className="adm-dialog-actions">
                            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setCreateOpen(false)}>Cancel</button>
                            <button type="submit" className="adm-btn" disabled={creating}>
                                <span>
                                    {creating && <i className="adm-spinner" aria-hidden="true" />}
                                    Create user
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

export default Users
