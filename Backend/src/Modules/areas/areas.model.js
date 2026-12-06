import pool from "../../Config/db.js"

const createArea = async (data) => {
    const { area_name, area_descripcion, capacidad, image_url } = data
    const query = `
        INSERT INTO areas (area_name, area_descripcion, capacidad, disponible, activa, image_url)
        VALUES ($1, $2, $3, true, true, $4)
        RETURNING *
    `
    const { rows } = await pool.query(query, [area_name, area_descripcion, capacidad, image_url ?? null])
    return rows[0]
}

const updateArea = async (id, data) => {
    const { area_name, area_descripcion, capacidad, image_url } = data
    const query = `
        UPDATE areas SET
            area_name = COALESCE($1, area_name),
            area_descripcion = COALESCE($2, area_descripcion),
            capacidad = COALESCE($3, capacidad),
            image_url = COALESCE($4, image_url)
        WHERE id = $5 RETURNING *
    `
    const { rows } = await pool.query(query, [area_name, area_descripcion, capacidad, image_url || null, id])
    return rows[0]
}

const toggleArea = async (id) => {
    const query = `
        UPDATE areas SET activa = NOT activa
        WHERE id = $1 RETURNING *
    `
    const { rows } = await pool.query(query, [id])
    return rows[0]
}

const getAllAreasAdmin = async () => {
    const query = `SELECT * FROM areas ORDER BY id ASC`
    const { rows } = await pool.query(query)
    return rows
}

const deleteArea = async (id) => {
    const query = `DELETE FROM areas WHERE id = $1 RETURNING *`
    const { rows } = await pool.query(query, [id])
    return rows[0]
}

export default{
    createArea,
    updateArea,
    toggleArea,
    getAllAreasAdmin,
    deleteArea
}