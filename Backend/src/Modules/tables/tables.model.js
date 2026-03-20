import pool from '../../Config/db.js'

const getTablesByArea = async (area_id) => {
    const query = `SELECT * FROM mesas WHERE area_id = $1 ORDER BY codigo_mesa ASC`
    const { rows } = await pool.query(query, [area_id])
    return rows
}

const createTable = async (data) => {
    const { area_id, codigo_mesa, mesa_capacidad } = data
    const query = `
        INSERT INTO mesas (area_id, codigo_mesa, mesa_capacidad, disponible, activo)
        VALUES ($1, $2, $3, true, true)
        RETURNING *
    `
    const { rows } = await pool.query(query, [area_id, codigo_mesa, mesa_capacidad])
    return rows[0]
}

const updateTable = async (id, data) => {
    const { codigo_mesa, mesa_capacidad } = data
    const query = `
        UPDATE mesas SET codigo_mesa = $1, mesa_capacidad = $2
        WHERE id = $3 RETURNING *
    `
    const { rows } = await pool.query(query, [codigo_mesa, mesa_capacidad, id])
    return rows[0]
}

const toggleTable = async (id) => {
    const query = `
        UPDATE mesas SET activo = NOT activo
        WHERE id = $1 RETURNING *
    `
    const { rows } = await pool.query(query, [id])
    return rows[0]
}

const deleteTable = async (id) => {
    const query = `DELETE FROM mesas WHERE id = $1 RETURNING *`
    const { rows } = await pool.query(query, [id])
    return rows[0]
}

export default {
    getTablesByArea,
    createTable,
    updateTable,
    toggleTable,
    deleteTable
}