import { useState, useEffect, useCallback } from 'react'
import {
    PiPlusLight,
    PiPencilSimpleLight,
    PiTrashLight,
    PiUsersLight,
    PiArrowRightLight,
    PiMapPinLight,
} from 'react-icons/pi'
import AdminSidebar from '../../components/AdminSidebar'
import { Modal, Drawer, ConfirmDialog, Switch, Toast, useToast } from '../../components/AdminUI'
import { getAllAreas, createArea, updateArea, toggleArea, deleteArea } from '../../api/areasApi'
import { getTablesByArea, createTable, updateTable, toggleTable, deleteTable } from '../../api/tablesApi'
import './dashboard.css'

const EMPTY_AREA = { area_name: '', area_descripcion: '', capacidad: '', image_url: '' }
const EMPTY_TABLE = { codigo_mesa: '', mesa_capacidad: '' }
const NETWORK_ERROR = 'We could not reach the server. Please try again.'

const Areas = () => {
    /* Áreas */
    const [areas, setAreas] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    /* Formulario de área */
    const [areaModal, setAreaModal] = useState({ open: false, editing: null })
    const [formData, setFormData] = useState(EMPTY_AREA)
    const [formError, setFormError] = useState('')
    const [saving, setSaving] = useState(false)

    /* Panel de mesas */
    const [selectedArea, setSelectedArea] = useState(null)
    const [tables, setTables] = useState([])
    const [tablesLoading, setTablesLoading] = useState(false)
    const [tableForm, setTableForm] = useState({ open: false, editing: null, data: EMPTY_TABLE })
    const [tableError, setTableError] = useState('')
    const [tableSaving, setTableSaving] = useState(false)

    /* Confirmación de borrado, interruptores y avisos */
    const [confirmTarget, setConfirmTarget] = useState(null) // { type: 'area' | 'table', item }
    const [deleting, setDeleting] = useState(false)
    const [busyKey, setBusyKey] = useState(null)
    const { toast, notify } = useToast()

    /* ---------- Carga de datos ---------- */
    const fetchAreas = useCallback(async () => {
        try {
            const response = await getAllAreas()
            const data = await response.json()
            setAreas(data.areas || [])
            setError(false)
        } catch (err) {
            console.error(err)
            setError(true)
        } finally {
            setLoading(false)
        }
    }, [])

    const fetchTables = useCallback(async (areaId) => {
        setTablesLoading(true)
        try {
            const response = await getTablesByArea(areaId)
            const data = await response.json()
            setTables(data.tables || [])
        } catch (err) {
            console.error(err)
            notify('Could not load the tables.', 'error')
        } finally {
            setTablesLoading(false)
        }
    }, [notify])

    useEffect(() => {
        fetchAreas()
    }, [fetchAreas])

    /* ---------- Áreas: crear, editar ---------- */
    const openNewArea = () => {
        setFormData(EMPTY_AREA)
        setFormError('')
        setAreaModal({ open: true, editing: null })
    }

    const openEditArea = (area) => {
        setFormData({
            area_name: area.area_name,
            area_descripcion: area.area_descripcion || '',
            capacidad: area.capacidad,
            image_url: area.image_url || '',
        })
        setFormError('')
        setAreaModal({ open: true, editing: area })
    }

    const closeAreaModal = () => setAreaModal({ open: false, editing: null })

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
        if (formError) setFormError('')
    }

    const handleAreaSubmit = async (e) => {
        e.preventDefault()
        if (saving) return

        const { editing } = areaModal
        setSaving(true)
        setFormError('')

        try {
            const response = editing
                ? await updateArea(editing.id, formData)
                : await createArea(formData)
            const data = await response.json().catch(() => ({}))

            if (response.ok) {
                notify(editing ? 'Area updated.' : 'Area created.')
                closeAreaModal()
                fetchAreas()
            } else {
                setFormError(data.message || 'Something went wrong. Please try again.')
            }
        } catch (err) {
            console.error(err)
            setFormError(NETWORK_ERROR)
        } finally {
            setSaving(false)
        }
    }

    const handleToggleArea = async (area) => {
        setBusyKey(`area-${area.id}`)
        try {
            const response = await toggleArea(area.id)
            if (response.ok) {
                notify(area.activa ? `${area.area_name} deactivated.` : `${area.area_name} activated.`)
                await fetchAreas()
            } else {
                notify('Could not update the area.', 'error')
            }
        } catch (err) {
            console.error(err)
            notify(NETWORK_ERROR, 'error')
        } finally {
            setBusyKey(null)
        }
    }

    /* ---------- Mesas ---------- */
    const openTables = (area) => {
        setSelectedArea(area)
        setTables([])
        setTableForm({ open: false, editing: null, data: EMPTY_TABLE })
        setTableError('')
        fetchTables(area.id)
    }

    const closeTables = () => setSelectedArea(null)

    const openNewTable = () => {
        setTableError('')
        setTableForm({ open: true, editing: null, data: EMPTY_TABLE })
    }

    const openEditTable = (table) => {
        setTableError('')
        setTableForm({
            open: true,
            editing: table,
            data: { codigo_mesa: table.codigo_mesa, mesa_capacidad: table.mesa_capacidad },
        })
    }

    const closeTableForm = () => setTableForm({ open: false, editing: null, data: EMPTY_TABLE })

    const handleTableChange = (e) => {
        setTableForm({ ...tableForm, data: { ...tableForm.data, [e.target.name]: e.target.value } })
        if (tableError) setTableError('')
    }

    const handleTableSubmit = async (e) => {
        e.preventDefault()
        if (tableSaving) return

        const { editing, data: values } = tableForm
        setTableSaving(true)
        setTableError('')

        try {
            const response = editing
                ? await updateTable(editing.id, values)
                : await createTable({ ...values, area_id: selectedArea.id })
            const data = await response.json().catch(() => ({}))

            if (response.ok) {
                notify(editing ? 'Table updated.' : 'Table created.')
                closeTableForm()
                fetchTables(selectedArea.id)
            } else {
                setTableError(data.message || 'Something went wrong. Please try again.')
            }
        } catch (err) {
            console.error(err)
            setTableError(NETWORK_ERROR)
        } finally {
            setTableSaving(false)
        }
    }

    const handleToggleTable = async (table) => {
        setBusyKey(`table-${table.id}`)
        try {
            const response = await toggleTable(table.id)
            if (response.ok) {
                await fetchTables(selectedArea.id)
            } else {
                notify('Could not update the table.', 'error')
            }
        } catch (err) {
            console.error(err)
            notify(NETWORK_ERROR, 'error')
        } finally {
            setBusyKey(null)
        }
    }

    /* ---------- Borrado con confirmación ---------- */
    const handleConfirmDelete = async () => {
        if (!confirmTarget) return
        const { type, item } = confirmTarget
        setDeleting(true)

        try {
            const response = type === 'area' ? await deleteArea(item.id) : await deleteTable(item.id)

            if (response.ok) {
                if (type === 'area') {
                    if (selectedArea?.id === item.id) setSelectedArea(null)
                    await fetchAreas()
                    notify('Area deleted.')
                } else {
                    await fetchTables(selectedArea.id)
                    notify('Table deleted.')
                }
            } else {
                const data = await response.json().catch(() => ({}))
                notify(data.message || 'Could not delete it.', 'error')
            }
        } catch (err) {
            console.error(err)
            notify(NETWORK_ERROR, 'error')
        } finally {
            setDeleting(false)
            setConfirmTarget(null)
        }
    }

    /* ---------- Datos derivados ---------- */
    const activeCount = areas.filter((a) => a.activa).length
    const totalSeats = tables.reduce((sum, t) => sum + (Number(t.mesa_capacidad) || 0), 0)

    return (
        <div className="dashboard-screen">
            <AdminSidebar active="areas" />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <h1 className="dashboard-title">Areas</h1>
                        {!loading && !error && (
                            <p className="adm-subtitle">
                                {areas.length} {areas.length === 1 ? 'area' : 'areas'}, {activeCount} active
                            </p>
                        )}
                    </div>

                    <button type="button" className="adm-btn" onClick={openNewArea}>
                        <span><PiPlusLight aria-hidden="true" /> New area</span>
                    </button>
                </header>

                {error && (
                    <div className="dashboard-error" role="alert">
                        <p>We could not load the areas.</p>
                        <button type="button" onClick={() => { setLoading(true); fetchAreas() }}>Try again</button>
                    </div>
                )}

                {loading ? (
                    <div className="adm-areas-grid" aria-busy="true" aria-label="Loading">
                        {[0, 1, 2].map((i) => <div key={i} className="skeleton adm-skeleton-card" />)}
                    </div>
                ) : areas.length === 0 && !error ? (
                    <div className="panel">
                        <div className="empty-state">
                            <PiMapPinLight aria-hidden="true" />
                            <p>No areas yet.</p>
                            <button type="button" className="link-btn" onClick={openNewArea}>
                                Create your first area
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="adm-areas-grid">
                        {areas.map((area, i) => (
                            <article
                                key={area.id}
                                className={`panel adm-area-card${area.activa ? '' : ' is-inactive'}`}
                                style={{ '--i': i }}
                            >
                                <div className="adm-area-head">
                                    <h3 className="dim">{area.area_name}</h3>
                                    <div className="adm-switch-group">
                                        <span className={`adm-switch-label${area.activa ? ' is-on' : ''}`}>
                                            {area.activa ? 'Active' : 'Inactive'}
                                        </span>
                                        <Switch
                                            checked={Boolean(area.activa)}
                                            onChange={() => handleToggleArea(area)}
                                            label={`${area.area_name} is ${area.activa ? 'active' : 'inactive'}`}
                                            disabled={busyKey === `area-${area.id}`}
                                        />
                                    </div>
                                </div>

                                <p className="adm-area-desc dim">{area.area_descripcion || 'No description'}</p>

                                <p className="adm-area-capacity dim">
                                    <PiUsersLight aria-hidden="true" />
                                    Up to {area.capacidad} guests
                                </p>

                                <div className="adm-area-footer">
                                    <button type="button" className="link-btn" onClick={() => openTables(area)}>
                                        Manage tables <PiArrowRightLight aria-hidden="true" />
                                    </button>

                                    <div className="adm-area-actions">
                                        <button
                                            type="button"
                                            className="adm-icon-btn"
                                            onClick={() => openEditArea(area)}
                                            aria-label={`Edit ${area.area_name}`}
                                        >
                                            <PiPencilSimpleLight aria-hidden="true" />
                                        </button>
                                        <button
                                            type="button"
                                            className="adm-icon-btn is-danger"
                                            onClick={() => setConfirmTarget({ type: 'area', item: area })}
                                            aria-label={`Delete ${area.area_name}`}
                                        >
                                            <PiTrashLight aria-hidden="true" />
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>

            {/* ---------- Panel de mesas ---------- */}
            {selectedArea && (
                <Drawer
                    eyebrow="Tables"
                    title={selectedArea.area_name}
                    onClose={closeTables}
                    escEnabled={!confirmTarget}
                >
                    <div className="adm-tables-bar">
                        <p>
                            {tablesLoading
                                ? 'Loading tables'
                                : `${tables.length} ${tables.length === 1 ? 'table' : 'tables'}, ${totalSeats} seats`}
                        </p>
                        {!tableForm.open && (
                            <button type="button" className="adm-btn adm-btn-ghost" onClick={openNewTable}>
                                <span><PiPlusLight aria-hidden="true" /> New table</span>
                            </button>
                        )}
                    </div>

                    {/* Formulario en línea */}
                    {tableForm.open && (
                        <form className="adm-table-form" onSubmit={handleTableSubmit}>
                            <p className="adm-eyebrow">{tableForm.editing ? 'Edit table' : 'New table'}</p>

                            <div className="adm-table-fields">
                                <div className="adm-field">
                                    <label htmlFor="table-code">Code</label>
                                    <input
                                        id="table-code"
                                        type="text"
                                        name="codigo_mesa"
                                        placeholder="T-01"
                                        value={tableForm.data.codigo_mesa}
                                        onChange={handleTableChange}
                                        required
                                        autoFocus
                                    />
                                </div>
                                <div className="adm-field">
                                    <label htmlFor="table-seats">Seats</label>
                                    <input
                                        id="table-seats"
                                        type="number"
                                        name="mesa_capacidad"
                                        min="1"
                                        placeholder="4"
                                        value={tableForm.data.mesa_capacidad}
                                        onChange={handleTableChange}
                                        required
                                    />
                                </div>
                            </div>

                            {tableError && <p className="adm-form-error" role="alert">{tableError}</p>}

                            <div className="adm-dialog-actions">
                                <button type="button" className="adm-btn adm-btn-ghost" onClick={closeTableForm}>
                                    Cancel
                                </button>
                                <button type="submit" className="adm-btn" disabled={tableSaving}>
                                    <span>
                                        {tableSaving && <i className="adm-spinner" aria-hidden="true" />}
                                        {tableForm.editing ? 'Update' : 'Create'}
                                    </span>
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Lista de mesas */}
                    {!tablesLoading && tables.length === 0 && !tableForm.open && (
                        <div className="empty-state">
                            <PiUsersLight aria-hidden="true" />
                            <p>No tables in this area yet.</p>
                        </div>
                    )}

                    <ul className="adm-table-list">
                        {tables.map((table) => (
                            <li key={table.id} className={table.activo ? '' : 'is-inactive'}>
                                <span className="adm-table-code dim">{table.codigo_mesa}</span>
                                <span className="adm-table-seats dim">
                                    <PiUsersLight aria-hidden="true" /> {table.mesa_capacidad}
                                </span>

                                <div className="adm-switch-group">
                                    <Switch
                                        checked={Boolean(table.activo)}
                                        onChange={() => handleToggleTable(table)}
                                        label={`Table ${table.codigo_mesa} is ${table.activo ? 'active' : 'inactive'}`}
                                        disabled={busyKey === `table-${table.id}`}
                                    />
                                </div>

                                <div className="adm-area-actions">
                                    <button
                                        type="button"
                                        className="adm-icon-btn"
                                        onClick={() => openEditTable(table)}
                                        aria-label={`Edit table ${table.codigo_mesa}`}
                                    >
                                        <PiPencilSimpleLight aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        className="adm-icon-btn is-danger"
                                        onClick={() => setConfirmTarget({ type: 'table', item: table })}
                                        aria-label={`Delete table ${table.codigo_mesa}`}
                                    >
                                        <PiTrashLight aria-hidden="true" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Drawer>
            )}

            {/* ---------- Formulario de área ---------- */}
            {areaModal.open && (
                <Modal
                    title={areaModal.editing ? 'Edit area' : 'New area'}
                    onClose={closeAreaModal}
                    escEnabled={!confirmTarget}
                >
                    <form onSubmit={handleAreaSubmit}>
                        <div className="adm-field">
                            <label htmlFor="area-name">Name</label>
                            <input
                                id="area-name"
                                type="text"
                                name="area_name"
                                placeholder="Main hall"
                                value={formData.area_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="adm-field">
                            <label htmlFor="area-desc">Description</label>
                            <textarea
                                id="area-desc"
                                name="area_descripcion"
                                placeholder="A short description guests will see"
                                value={formData.area_descripcion}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="adm-field">
                            <label htmlFor="area-capacity">Capacity (guests)</label>
                            <input
                                id="area-capacity"
                                type="number"
                                name="capacidad"
                                min="1"
                                placeholder="40"
                                value={formData.capacidad}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="adm-field">
                            <label htmlFor="area-image">Image URL (optional)</label>
                            <input
                                id="area-image"
                                type="url"
                                name="image_url"
                                placeholder="https://..."
                                value={formData.image_url}
                                onChange={handleChange}
                            />
                        </div>

                        {formError && <p className="adm-form-error" role="alert">{formError}</p>}

                        <div className="adm-dialog-actions">
                            <button type="button" className="adm-btn adm-btn-ghost" onClick={closeAreaModal}>
                                Cancel
                            </button>
                            <button type="submit" className="adm-btn" disabled={saving}>
                                <span>
                                    {saving && <i className="adm-spinner" aria-hidden="true" />}
                                    {areaModal.editing ? 'Update' : 'Create'}
                                </span>
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* ---------- Confirmación de borrado ---------- */}
            {confirmTarget && (
                <ConfirmDialog
                    title={confirmTarget.type === 'area' ? 'Delete area?' : 'Delete table?'}
                    message={
                        confirmTarget.type === 'area'
                            ? `“${confirmTarget.item.area_name}” will be deleted. This action cannot be undone.`
                            : `Table ${confirmTarget.item.codigo_mesa} will be deleted. This action cannot be undone.`
                    }
                    busy={deleting}
                    onConfirm={handleConfirmDelete}
                    onCancel={() => setConfirmTarget(null)}
                />
            )}

            <Toast toast={toast} />
        </div>
    )
}

export default Areas