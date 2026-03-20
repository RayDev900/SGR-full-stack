import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllAreas, createArea, updateArea, toggleArea, deleteArea } from '../../api/areasApi'
import { getTablesByArea, createTable, updateTable, toggleTable, deleteTable } from '../../api/tablesApi'
import './dashboard.css'
import './areas.css'

const Areas = () => {
    const navigate = useNavigate()
    const [areas, setAreas] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [showTableModal, setShowTableModal] = useState(false)
    const [showTablesPanel, setShowTablesPanel] = useState(false)
    const [editing, setEditing] = useState(null)
    const [editingTable, setEditingTable] = useState(null)
    const [selectedArea, setSelectedArea] = useState(null)
    const [tables, setTables] = useState([])
    const [formData, setFormData] = useState({ area_name: '', area_descripcion: '', capacidad: '' })
    const [tableForm, setTableForm] = useState({ codigo_mesa: '', mesa_capacidad: '' })

    useEffect(() => { fetchAreas() }, [])

    const fetchAreas = async () => {
        try {
            const response = await getAllAreas()
            const data = await response.json()
            setAreas(data.areas || [])
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const fetchTables = async (area_id) => {
        try {
            const response = await getTablesByArea(area_id)
            const data = await response.json()
            setTables(data.tables || [])
        } catch (error) {
            console.error(error)
        }
    }

    const handleSelectArea = (area) => {
        setSelectedArea(area)
        fetchTables(area.id)
        setShowTablesPanel(true)
    }

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })
    const handleTableChange = (e) => setTableForm({ ...tableForm, [e.target.name]: e.target.value })

    const handleSubmit = async () => {
        try {
            const response = editing
                ? await updateArea(editing.id, formData)
                : await createArea(formData)
            const data = await response.json()
            if (response.ok) {
                alert(editing ? 'Area updated!' : 'Area created!')
                setShowModal(false)
                setEditing(null)
                setFormData({ area_name: '', area_descripcion: '', capacidad: '' })
                fetchAreas()
            } else {
                alert(data.message || 'Error')
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleTableSubmit = async () => {
        try {
            const payload = { ...tableForm, area_id: selectedArea.id }
            const response = editingTable
                ? await updateTable(editingTable.id, tableForm)
                : await createTable(payload)
            const data = await response.json()
            if (response.ok) {
                alert(editingTable ? 'Table updated!' : 'Table created!')
                setShowTableModal(false)
                setEditingTable(null)
                setTableForm({ codigo_mesa: '', mesa_capacidad: '' })
                fetchTables(selectedArea.id)
            } else {
                alert(data.message || 'Error')
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleEdit = (area) => {
        setEditing(area)
        setFormData({ area_name: area.area_name, area_descripcion: area.area_descripcion || '', capacidad: area.capacidad })
        setShowModal(true)
    }

    const handleToggle = async (id) => {
        try {
            const response = await toggleArea(id)
            if (response.ok) fetchAreas()
        } catch (error) { console.error(error) }
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this area?')) return
        try {
            const response = await deleteArea(id)
            if (response.ok) {
                if (selectedArea?.id === id) setSelectedArea(null)
                fetchAreas()
            }
        } catch (error) { console.error(error) }
    }

    const handleToggleTable = async (id) => {
        try {
            const response = await toggleTable(id)
            if (response.ok) fetchTables(selectedArea.id)
        } catch (error) { console.error(error) }
    }

    const handleDeleteTable = async (id) => {
        if (!confirm('Are you sure you want to delete this table?')) return
        try {
            const response = await deleteTable(id)
            if (response.ok) fetchTables(selectedArea.id)
        } catch (error) { console.error(error) }
    }

    return (
        <div className="dashboard-screen">

            {/* SIDEBAR */}
            <aside className="dashboard-sidebar">
                <h2 className="sidebar-title"><span className="accent">B</span>risto</h2>
                <nav className="sidebar-nav">
                    <button className="sidebar-btn" onClick={() => navigate('/admin')}>📊 Dashboard</button>
                    <button className="sidebar-btn" onClick={() => navigate('/admin/reservations')}>📋 Reservations</button>
                    <button className="sidebar-btn active">📍 Areas</button>
                    <button className="sidebar-btn" onClick={() => navigate('/admin/users')}>👥 Users</button>
                </nav>
                <button className="sidebar-logout" onClick={() => { localStorage.removeItem('token'); navigate('/') }}>Logout</button>
            </aside>

            {/* MAIN */}
            <main className="dashboard-main">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Areas</h1>
                    <button className="btn-new" onClick={() => { setEditing(null); setFormData({ area_name: '', area_descripcion: '', capacidad: '' }); setShowModal(true) }}>+ New Area</button>
                </div>

                {loading ? <p className="loading">Loading...</p> : (
                    <div className="areas-grid">
                        {areas.map(area => (
                            <div key={area.id} className={`area-card ${!area.activa ? 'area-inactive' : ''}`}>
                                <div className="area-card-header">
                                    <h3 className="area-name">{area.area_name}</h3>
                                    <span className={`res-status ${area.activa ? 'status-confirmed' : 'status-cancelled'}`}>
                                        {area.activa ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <p className="area-desc">{area.area_descripcion || 'No description'}</p>
                                <div className="area-capacity">👥 Capacity: {area.capacidad}</div>
                                <div className="area-actions">
                                    <button className="btn-edit" onClick={() => handleEdit(area)}>Edit</button>
                                    <button className="btn-tables" onClick={() => handleSelectArea(area)}>🪑 Tables</button>
                                    <button className="btn-toggle" onClick={() => handleToggle(area.id)}>
                                        {area.activa ? 'Deactivate' : 'Activate'}
                                    </button>
                                    <button className="btn-delete" onClick={() => handleDelete(area.id)}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* TABLES MODAL */}
            {showTablesPanel && selectedArea && (
                <div className="modal-overlay">
                    <div className="modal modal-large">
                        <div className="modal-header">
                            <h3>Tables — {selectedArea.area_name}</h3>
                            <button className="close-detail" onClick={() => setShowTablesPanel(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <div className="tables-modal-header">
                                <button className="btn-new" onClick={() => { setEditingTable(null); setTableForm({ codigo_mesa: '', mesa_capacidad: '' }); setShowTableModal(true) }}>+ New Table</button>
                            </div>
                            <div className="tables-grid">
                                {tables.length === 0 ? (
                                    <p className="no-reservations">No tables yet</p>
                                ) : (
                                    tables.map(table => (
                                        <div key={table.id} className={`table-card ${!table.activo ? 'area-inactive' : ''}`}>
                                            <div className="table-code">{table.codigo_mesa}</div>
                                            <div className="table-capacity">👥 {table.mesa_capacidad}</div>
                                            <span className={`res-status ${table.activo ? 'status-confirmed' : 'status-cancelled'}`}>
                                                {table.activo ? 'Active' : 'Inactive'}
                                            </span>
                                            <div className="area-actions">
                                                <button className="btn-edit" onClick={() => { setEditingTable(table); setTableForm({ codigo_mesa: table.codigo_mesa, mesa_capacidad: table.mesa_capacidad }); setShowTableModal(true) }}>Edit</button>
                                                <button className="btn-toggle" onClick={() => handleToggleTable(table.id)}>
                                                    {table.activo ? 'Deactivate' : 'Activate'}
                                                </button>
                                                <button className="btn-delete" onClick={() => handleDeleteTable(table.id)}>Delete</button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* AREA MODAL */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>{editing ? 'Edit Area' : 'New Area'}</h3>
                            <button className="close-detail" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <input type="text" name="area_name" placeholder="Area name" value={formData.area_name} onChange={handleChange} className="summary-input" />
                            <input type="text" name="area_descripcion" placeholder="Description" value={formData.area_descripcion} onChange={handleChange} className="summary-input" />
                            <input type="number" name="capacidad" placeholder="Capacity" value={formData.capacidad} onChange={handleChange} className="summary-input" />
                        </div>
                        <div className="modal-footer">
                            <button className="btn-back" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn-confirm" onClick={handleSubmit}>{editing ? 'Update' : 'Create'}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* TABLE MODAL */}
            {showTableModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>{editingTable ? 'Edit Table' : 'New Table'}</h3>
                            <button className="close-detail" onClick={() => setShowTableModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <input type="text" name="codigo_mesa" placeholder="Table code (e.g. T-01)" value={tableForm.codigo_mesa} onChange={handleTableChange} className="summary-input" />
                            <input type="number" name="mesa_capacidad" placeholder="Capacity" value={tableForm.mesa_capacidad} onChange={handleTableChange} className="summary-input" />
                        </div>
                        <div className="modal-footer">
                            <button className="btn-back" onClick={() => setShowTableModal(false)}>Cancel</button>
                            <button className="btn-confirm" onClick={handleTableSubmit}>{editingTable ? 'Update' : 'Create'}</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}

export default Areas