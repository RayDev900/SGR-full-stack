import pool from '../../Config/db.js'
import bcrypt from 'bcrypt'

const getAllUsers = async () => {
    const query = `
        SELECT u.id, u.user_name, u.email, u.rol_id, u.activo, u.foto_url, u.created_at, r.rol_name
        FROM users u
        JOIN roles r ON u.rol_id = r.id
        ORDER BY u.created_at DESC
    `
    const { rows } = await pool.query(query)
    return rows
}

const getUserById = async (id) => {
    const query = `
        SELECT u.id, u.user_name, u.email, u.rol_id, u.activo, u.foto_url, u.created_at, r.rol_name
        FROM users u
        JOIN roles r ON u.rol_id = r.id
        WHERE u.id = $1
    `
    const { rows } = await pool.query(query, [id])
    return rows[0]
}

const toggleUserStatus = async (id) => {
    const query = `UPDATE users SET activo = NOT activo WHERE id = $1 RETURNING id, user_name, email, rol_id, activo, foto_url, created_at`
    const { rows } = await pool.query(query, [id])
    return rows[0]
}

const updateUserRole = async (id, rol_id) => {
    const query = `UPDATE users SET rol_id = $1 WHERE id = $2 RETURNING id, user_name, email, rol_id, activo, foto_url, created_at`
    const { rows } = await pool.query(query, [rol_id, id])
    return rows[0]
}

const getUserReservations = async (user_id) => {
    const query = `
        SELECT r.*, a.area_name
        FROM reservations r
        JOIN areas a ON r.area_id = a.id
        WHERE r.user_id = $1
        ORDER BY r.fecha DESC
    `
    const { rows } = await pool.query(query, [user_id])
    return rows
}

const getAllRoles = async () => {
    const query = `SELECT * FROM roles WHERE activo = true`
    const { rows } = await pool.query(query)
    return rows
}

const createUser = async (data) => {
    const { user_name, email, password, rol_id } = data
    const hashedPassword = await bcrypt.hash(password, 10)
    const query = `
        INSERT INTO users (user_name, email, password, rol_id, activo)
        VALUES ($1, $2, $3, $4, true)
        RETURNING id, user_name, email, rol_id, activo, foto_url, created_at
    `
    const { rows } = await pool.query(query, [user_name, email, hashedPassword, rol_id])
    return rows[0]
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