import pool from '../../Config/db.js'

const checkAvailability = async (area_id, fecha, hora_inicio, hora_fin) => {
    const query = `
    SELECT * FROM reservations
    WHERE area_id = $1
        AND fecha = $2
        AND hora_inicio < $4
        AND hora_fin > $3
        AND status != 'cancelled'
    `;
    const { rows } = await pool.query(query, [area_id, fecha, hora_inicio, hora_fin]);
    return rows.length === 0;
};

const createReservation = async (data) => {
    const { user_id, id_area, nombre_cliente, contacto_cliente, fecha, hora_inicio, hora_fin } = data;
    const query = `INSERT INTO reservations (user_id, area_id, fecha, hora_inicio, hora_fin, cantidad_personas, nombre_cliente, contacto_cliente, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
    RETURNING *`
    const { rows } = await pool.query(query, [user_id, id_area, fecha, hora_inicio, hora_fin, data.cantidad_personas, nombre_cliente, contacto_cliente]);
    return rows[0];
}

//obtener horarios ocupados por area y fecha
const getOccupiedSlots = async (area_id, fecha) => {
    const query = `SELECT hora_inicio, hora_fin FROM reservations
    WHERE area_id = $1 AND fecha = $2 AND status != 'cancelled'`;
    const { rows } = await pool.query(query, [area_id, fecha]);
    return rows;
}

const getAllReservations = async () =>{
    const query = `SELECT r.*, u.nombre AS usuario_nombre, u.email, a.nombre AS area_nombre
    FROM reservations r
    JOIN users u ON r.user_id = u.id
    JOIN areas a ON r.area_id = a.id
    ORDER BY r.fecha DESC, r.hora_inicio ASC`

    const {rows} = await pool.query(query)
    return rows
}

const getReservationsByUser = async (user_id) => {
    const query = `SELECT r.*, a.nombre AS area_nombre
    FROM reservations r
    JOIN areas a ON r.area_id = a.id
    WHERE r.user_id = $1
    ORDER BY r.fecha DESC, r.hora_inicio ASC`
    const { rows } = await pool.query(query, [user_id]);
    return rows;
}

const cancelReservation = async (reservation_id) => {
    const query = `UPDATE reservations SET status = 'cancelled' WHERE id = $1 RETURNING *`
    const { rows } = await pool.query(query, [reservation_id]);
    return rows[0];
}

export default {
    checkAvailability,
    createReservation,
    getOccupiedSlots,
    getAllReservations,
    getReservationsByUser,
    cancelReservation
}