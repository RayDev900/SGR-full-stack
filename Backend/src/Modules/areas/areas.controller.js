import areasModel from "./areas.model.js"

const getAllAreas = async (req, res) => {
    try {
        const areas = await areasModel.getAllAreasAdmin()
        res.status(200).json({ areas })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching areas' })
    }
}

const createArea = async (req, res) => {
    try {
        const area = await areasModel.createArea(req.body)
        if (!area) return res.status(400).json({ message: 'Error creating area' })
        res.status(201).json({ message: 'Area created successfully', area })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error creating area' })
    }
}

const updateArea = async (req, res) => {
    try {
        const area = await areasModel.updateArea(req.params.id, req.body)
        if (!area) return res.status(404).json({ message: 'Area not found' })
        res.status(200).json({ message: 'Area updated successfully', area })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error updating area' })
    }
}

const toggleArea = async (req, res) => {
    try {
        const area = await areasModel.toggleArea(req.params.id)
        if (!area) return res.status(404).json({ message: 'Area not found' })
        res.status(200).json({ message: 'Area status updated', area })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error toggling area' })
    }
}

const deleteArea = async (req, res) => {
    try {
        const area = await areasModel.deleteArea(req.params.id)
        if (!area) return res.status(404).json({ message: 'Area not found' })
        res.status(200).json({ message: 'Area deleted successfully', area })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error deleting area' })
    }
}

export default {
    getAllAreas,
    createArea,
    updateArea,
    toggleArea,
    deleteArea
}