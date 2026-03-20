import statsModel from './stats.model.js'

const getDashboardStats = async (req, res) => {
    try {
        const stats = await statsModel.getDashboardStats()
        res.status(200).json({ stats })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching dashboard stats' })
    }
}

const getReservationsByDay = async (req, res) => {
    try {
        const { filter } = req.query
        const data = await statsModel.getReservationsByDay(filter || 'week')
        res.status(200).json({ data })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching reservations by day' })
    }
}

const getAreasDemand = async (req, res) => {
    try {
        const data = await statsModel.getAreasDemand()
        res.status(200).json({ data })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching areas demand' })
    }
}

const getCancellationRate = async (req, res) => {
    try {
        const data = await statsModel.getCancellationRate()
        res.status(200).json({ data })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching cancellation rate' })
    }
}

export default {
    getDashboardStats,
    getReservationsByDay,
    getAreasDemand,
    getCancellationRate
}