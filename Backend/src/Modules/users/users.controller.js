import usersModel from './users.model.js'
import pool from '../../Config/db.js'

const getAllUsers = async (req, res) => {
    try {
        const users = await usersModel.getAllUsers()
        res.status(200).json({ users })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching users' })
    }
}

const getUserById = async (req, res) => {
    try {
        const user = await usersModel.getUserById(req.params.id)
        if (!user) return res.status(404).json({ message: 'User not found' })
        res.status(200).json({ user })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching user' })
    }
}

const toggleUserStatus = async (req, res) => {
    try {
        const user = await usersModel.toggleUserStatus(req.params.id)
        if (!user) return res.status(404).json({ message: 'User not found' })
        res.status(200).json({ message: 'User status updated', user })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error toggling user status' })
    }
}

const updateUserRole = async (req, res) => {
    try {
        const { rol_id } = req.body
        if (!rol_id) return res.status(400).json({ message: 'Missing rol_id' })
        const user = await usersModel.updateUserRole(req.params.id, rol_id)
        if (!user) return res.status(404).json({ message: 'User not found' })
        res.status(200).json({ message: 'User role updated', user })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error updating user role' })
    }
}

const getUserReservations = async (req, res) => {
    try {
        const reservations = await usersModel.getUserReservations(req.params.id)
        res.status(200).json({ reservations })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching user reservations' })
    }
}

const getAllRoles = async (req, res) => {
    try {
        const roles = await usersModel.getAllRoles()
        res.status(200).json({ roles })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error fetching roles' })
    }
}

const createUser = async (req, res) => {
    try {
        const { user_name, email, password, rol_id } = req.body
        if (!user_name || !email || !password || !rol_id) {
            return res.status(400).json({ message: 'Missing required fields' })
        }
        const exist = await pool.query('SELECT * FROM users WHERE email = $1', [email])
        if (exist.rowCount > 0) return res.status(400).json({ message: 'Email already exists' })
        const user = await usersModel.createUser(req.body)
        res.status(201).json({ message: 'User created successfully', user })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error creating user' })
    }
}

export default {
    getAllUsers,
    getUserById,
    toggleUserStatus,
    updateUserRole,
    getUserReservations,
    getAllRoles,
    createUser
}