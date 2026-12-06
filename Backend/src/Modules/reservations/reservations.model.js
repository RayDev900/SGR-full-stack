import pool from '../../Config/db.js'

const checkAvailability = async (area_id, fecha, cantidad_personas, hora_inicio, hora_fin) => {
    // Usa exactamente el mismo criterio que findAvailableMesa: una mesa libre
    // con capacidad suficiente en el área solicitada.
    const query = `
    SELECT 1
    FROM mesas m
    WHERE m.area_id = $1
        AND m.mesa_capacidad >= $3
        AND m.disponible = true
        AND m.activo = true
        AND NOT EXISTS (
            SELECT 1 FROM reservations r
            WHERE r.mesa_id = m.id
                AND r.fecha = $2
                AND r.hora_inicio < $5
                AND r.hora_fin > $4
                AND r.status != 'cancelled'
        )
    LIMIT 1
    `;
    const { rows } = await pool.query(query, [area_id, fecha, cantidad_personas, hora_inicio, hora_fin]);
    return rows.length > 0;
};

const createReservation = async (data) => {
    const { user_id, area_id, nombre_cliente, contacto_cliente, fecha, hora_inicio, hora_fin, cantidad_personas } = data;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        const mesa = await findAvailableMesa(area_id, cantidad_personas, fecha, hora_inicio, hora_fin, client);
        if (!mesa) {
            await client.query('ROLLBACK');
            throw new Error('No available mesas for the selected criteria');
        }

        const query = `
            INSERT INTO reservations (user_id, area_id, mesa_id, fecha, hora_inicio, hora_fin,
                                      cantidad_personas, nombre_cliente, contacto_cliente, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
            RETURNING *
        `;
        const { rows } = await client.query(query, [
            user_id, area_id, mesa.id, fecha, hora_inicio, hora_fin,
            cantidad_personas, nombre_cliente, contacto_cliente
        ]);
        await client.query('COMMIT');
        return rows[0];
    } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        throw error;
    } finally {
        client.release();
    }
};

const findAvailableMesa = async (area_id, cantidad_personas, fecha, hora_inicio, hora_fin, client = pool) => {
    const query = `
    SELECT m.id FROM mesas m
    WHERE m.area_id = $1
        AND m.mesa_capacidad >= $2
        AND m.disponible = true
        AND m.activo = true
        AND NOT EXISTS (
            SELECT 1 FROM reservations r
            WHERE r.mesa_id = m.id
                AND r.fecha = $3
                AND r.hora_inicio < $5
                AND r.hora_fin > $4
                AND r.status != 'cancelled'
        )
    ORDER BY m.mesa_capacidad ASC
    LIMIT 1
    FOR UPDATE SKIP LOCKED
    `;
    const { rows } = await client.query(query, [area_id, cantidad_personas, fecha, hora_inicio, hora_fin]);
    return rows[0];
};

//obtener horarios ocupados por area y fecha
const getOccupiedSlots = async (area_id, fecha) => {
    const query = `SELECT hora_inicio, hora_fin FROM reservations
    WHERE area_id = $1 AND fecha = $2 AND status != 'cancelled'`;
    const { rows } = await pool.query(query, [area_id, fecha]);
    return rows;
}

const getAvailableSlots = async (area_id, fecha, cantidad_personas = 1) => {
    // Mismo criterio que findAvailableMesa: una mesa suelta con capacidad suficiente.
    // Antes se sumaban personas por área, lo que podia marcar horarios como libres
    // aunque no hubiera ninguna mesa individual disponible.
    const { rows: mesas } = await pool.query(
        `SELECT id FROM mesas
         WHERE area_id = $1 AND mesa_capacidad >= $2
           AND disponible = true AND activo = true`,
        [area_id, cantidad_personas]
    );
    const { rows: occupied } = await pool.query(
        `SELECT mesa_id, hora_inicio, hora_fin FROM reservations
         WHERE area_id = $1 AND fecha = $2 AND status != 'cancelled'`,
        [area_id, fecha]
    )

    const toHHMM = (value) => String(value).slice(0, 5)
    const slots = []
    for (let hour = 0; hour < 23; hour++) {
        const start = `${String(hour).padStart(2, '0')}:00`
        const end = `${String(hour + 1).padStart(2, '0')}:00`
        const libre = mesas.some((mesa) =>
            !occupied.some((r) =>
                r.mesa_id === mesa.id &&
                toHHMM(r.hora_inicio) < end &&
                toHHMM(r.hora_fin) > start
            )
        )
        slots.push({ hora_inicio: start, hora_fin: end, disponible: libre })
    }
    return slots
}

const getMyReservations = async (user_id) => {
    const query = `SELECT r.*, a.area_name
    FROM reservations r
    JOIN areas a ON r.area_id = a.id
    WHERE r.user_id = $1
    ORDER BY r.fecha DESC, r.hora_inicio ASC`
    const { rows } = await pool.query(query, [user_id]);
    return rows;
}

const getAllReservations = async () => {
    const query = `
        SELECT r.*, u.user_name, u.email, a.area_name
        FROM reservations r
        JOIN users u ON r.user_id = u.id
        JOIN areas a ON r.area_id = a.id
        ORDER BY r.fecha DESC, r.hora_inicio ASC
    `
    const { rows } = await pool.query(query)
    return rows
}

const getReservationsByUser = async (user_id) => {
    const query = `SELECT r.*, a.area_name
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

const getAllAreas = async () => {
    const query = `SELECT * FROM areas WHERE activa = true`
    const { rows } = await pool.query(query);
    return rows;
}

const getReservationById = async (id) => {
    const query = `SELECT * FROM reservations WHERE id = $1`
    const { rows } = await pool.query(query, [id])
    return rows[0]
}

const updateReservationStatus = async (id, status) => {
    const query = `UPDATE reservations SET status = $2 WHERE id = $1 RETURNING *`
    const { rows } = await pool.query(query, [id, status])
    return rows[0]
}

export default {
    checkAvailability,
    createReservation,
    findAvailableMesa,
    getOccupiedSlots,
    getAvailableSlots,
    getMyReservations,
    getAllReservations,
    getReservationsByUser,
    getReservationById,
    cancelReservation,
    getAllAreas,
    updateReservationStatus
}