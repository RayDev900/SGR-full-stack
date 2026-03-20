import tablesModel from './tables.model.js'

const getTablesByArea = async (req, res) => {
    try {
        const tables = await tablesModel.getTablesByArea(req.params.area_id)
        res.status(200).json({ tables })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching tables' })
    }
}

const createTable = async (req, res) => {
    try {
        const table = await tablesModel.createTable(req.body)
        if (!table) return res.status(400).json({ message: 'Error creating table' })
        res.status(201).json({ message: 'Table created successfully', table })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error creating table' })
    }
}

const updateTable = async (req, res) => {
    try {
        const table = await tablesModel.updateTable(req.params.id, req.body)
        if (!table) return res.status(404).json({ message: 'Table not found' })
        res.status(200).json({ message: 'Table updated successfully', table })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error updating table' })
    }
}

const toggleTable = async (req, res) => {
    try {
        const table = await tablesModel.toggleTable(req.params.id)
        if (!table) return res.status(404).json({ message: 'Table not found' })
        res.status(200).json({ message: 'Table status updated', table })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error toggling table' })
    }
}

const deleteTable = async (req, res) => {
    try {
        const table = await tablesModel.deleteTable(req.params.id)
        if (!table) return res.status(404).json({ message: 'Table not found' })
        res.status(200).json({ message: 'Table deleted successfully', table })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error deleting table' })
    }
}

export default {
    getTablesByArea,
    createTable,
    updateTable,
    toggleTable,
    deleteTable
}