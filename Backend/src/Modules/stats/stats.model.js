import pool from '../../Config/db.js'

const getDashboardStats = async () => {
    const query = `
        SELECT
            COUNT(*) FILTER (WHERE fecha = CURRENT_DATE) AS reservas_hoy,
            COUNT(*) FILTER (WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)) AS reservas_mes,
            COUNT(*) FILTER (WHERE status = 'pending') AS reservas_pendientes,
            COUNT(*) FILTER (WHERE status = 'cancelled') AS reservas_canceladas
        FROM reservations
    `
    const { rows } = await pool.query(query)
    return rows[0]
}

const getReservationsByDay = async (filter) => {
    // El filtro viaja como parámetro: nunca se interpola en la consulta.
    const query = `
        SELECT fecha, COUNT(*) as total
        FROM reservations
        WHERE status != 'cancelled'
        AND fecha >= CASE
            WHEN $1 = 'month' THEN DATE_TRUNC('month', CURRENT_DATE)
            ELSE CURRENT_DATE - INTERVAL '7 days'
        END
        GROUP BY fecha
        ORDER BY fecha ASC
    `
    const { rows } = await pool.query(query, [filter === 'month' ? 'month' : 'week'])
    return rows
}

const getAreasDemand = async () => {
    const query = `
        SELECT a.area_name, COUNT(r.id) as total
        FROM reservations r
        JOIN areas a ON r.area_id = a.id
        WHERE r.status != 'cancelled'
        GROUP BY a.area_name
        ORDER BY total DESC
    `
    const { rows } = await pool.query(query)
    return rows
}

const getCancellationRate = async () => {
    const query = `
        SELECT 
            COUNT(*) AS total,
            COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled,
            ROUND(
                COUNT(*) FILTER (WHERE status = 'cancelled') * 100.0 / NULLIF(COUNT(*), 0), 1
            ) AS rate
        FROM reservations
        WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)
    `
    const { rows } = await pool.query(query)
    return rows[0]
}


export default {
    getDashboardStats,
    getReservationsByDay,
    getAreasDemand,
    getCancellationRate
}