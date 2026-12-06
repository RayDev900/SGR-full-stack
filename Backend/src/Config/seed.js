// Seed idempotente de datos de demostración para Neon.
// Uso: npm run seed   (lee DATABASE_URL de Backend/.env o del entorno)
// Idempotente: comprueba la fila por su clave natural y usa INSERT ... ON CONFLICT DO NOTHING.
// Los usuarios se sobrescriben (overwrite: true) para poder regenerar sus passwords demo.
// No imprime contraseñas ni cadenas de conexión; solo un resumen de conteos.
import bcrypt from 'bcrypt'
import pool from './db.js'

// Contraseñas SOLO de demo. Se pueden sobreescribir con variables de entorno.
const DEMO_PASSWORDS = {
    admin: process.env.SEED_ADMIN_PASSWORD || 'Admin12345',
    employee: process.env.SEED_EMPLOYEE_PASSWORD || 'Employee123',
    user: process.env.SEED_USER_PASSWORD || 'User12345',
}

const localISO = (date = new Date()) => {
    const pad = (n) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const addDays = (iso, days) => {
    const d = new Date(`${iso}T00:00:00`)
    d.setDate(d.getDate() + days)
    return localISO(d)
}

const demoAvatar = (seed) => `https://api.dicebear.com/9.x/initials/svg?seed=${seed}`

async function columnExists(table, column) {
    const { rowCount } = await pool.query(
        `SELECT 1
         FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2`,
        [table, column]
    )
    return rowCount > 0
}

// Busca por clave natural; si no existe, inserta ignorando cualquier conflicto de unicidad.
// Los nombres de tabla/columna los define este archivo, nunca vienen del exterior.
async function ensureRow({ table, where, values, overwrite = false }) {
    const whereEntries = Object.entries(where)
    const whereSql = whereEntries.map(([column], i) => `${column} = $${i + 1}`).join(' AND ')
    const whereParams = whereEntries.map(([, value]) => value)
    const columns = Object.keys(values)
    const valueParams = Object.values(values)

    const found = await pool.query(`SELECT * FROM ${table} WHERE ${whereSql} LIMIT 1`, whereParams)
    if (found.rows[0]) {
        if (!overwrite) return found.rows[0]
        // Sobrescribe también la password hasheada cuando el dump trae usuarios viejos.
        const assignments = columns
            .map((column, i) => `${column} = $${whereParams.length + i + 1}`)
            .join(', ')
        await pool.query(
            `UPDATE ${table} SET ${assignments} WHERE ${whereSql}`,
            [...whereParams, ...valueParams]
        )
        const updated = await pool.query(`SELECT * FROM ${table} WHERE ${whereSql} LIMIT 1`, whereParams)
        return updated.rows[0]
    }

    const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ')
    await pool.query(
        `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`,
        valueParams
    )

    const created = await pool.query(`SELECT * FROM ${table} WHERE ${whereSql} LIMIT 1`, whereParams)
    return created.rows[0]
}

const seed = async () => {
    try {
        // Roles con ids fijos: el RBAC del backend y del frontend depende de 1/2/3.
        // Si tu roles.id es GENERATED ALWAYS AS IDENTITY, cámbialo a BY DEFAULT en Neon.
        const roles = {}
        for (const [id, rol_name] of [[1, 'admin'], [2, 'employee'], [3, 'user']]) {
            roles[rol_name] = await ensureRow({
                table: 'roles',
                where: { id },
                values: { id, rol_name, activo: true },
            })
        }

        // Fotos: URLs públicas, sin archivos locales.
        const users = {}
        const userDefinitions = [
            ['admin', 'admin', 'admin@bristo.demo', DEMO_PASSWORDS.admin, roles.admin.id],
            ['employee', 'employer1', 'employee@bristo.demo', DEMO_PASSWORDS.employee, roles.employee.id],
            ['user', 'demo_user', 'user@bristo.demo', DEMO_PASSWORDS.user, roles.user.id],
        ]
        const hasCreatedAt = await columnExists('users', 'created_at')
        const hasFotoUrl = await columnExists('users', 'foto_url')

        for (const [key, user_name, email, password, rol_id] of userDefinitions) {
            // Mismo hasheo que auth.controller.js y users.model.js: bcrypt.hash(password, 10).
            const hash = await bcrypt.hash(password, 10)
            const values = { user_name, email, password: hash, rol_id, activo: true }
            if (hasFotoUrl) values.foto_url = demoAvatar(user_name)
            if (hasCreatedAt) values.created_at = new Date()
            users[key] = await ensureRow({ table: 'users', where: { user_name }, values, overwrite: true })
        }

        const areaDefinitions = [
            ['Main hall', 'Warm wood, soft light and tables set for long dinners.', 40, 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900'],
            ['VIP area', 'Velvet booths and marble floors, away from the main room.', 20, 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=900'],
            ['Outdoor terrace', 'Dine under the open sky with a view of the city at dusk.', 30, 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=900'],
            ['Bar and lounge', 'Signature cocktails and rare spirits before or after dinner.', 25, 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=900'],
            ['Private room', 'A closed room for family dinners and business meetings.', 16, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900'],
            ['Event hall', 'A flexible space for weddings, birthdays and company events.', 60, 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=900'],
        ]

        let areaImageColumn = null
        for (const candidate of ['image_url', 'img_url', 'imagen_url']) {
            if (await columnExists('areas', candidate)) {
                areaImageColumn = candidate
                break
            }
        }

        const areas = []
        for (const [area_name, area_descripcion, capacidad, image] of areaDefinitions) {
            const values = {
                area_name,
                area_descripcion,
                capacidad,
                disponible: true,
                activa: true,
            }
            if (areaImageColumn) values[areaImageColumn] = image
            areas.push(await ensureRow({ table: 'areas', where: { area_name }, values }))
        }

        const mesas = []
        const seatsByArea = [4, 4, 4, 2, 2, 6, 6, 4, 4, 4, 8, 8]
        let seatIndex = 0
        for (const area of areas) {
            for (let n = 1; n <= 2; n += 1) {
                const codigo_mesa = `T-${String(n).padStart(2, '0')}-A${area.id}`
                const mesa = await ensureRow({
                    table: 'mesas',
                    where: { area_id: area.id, codigo_mesa },
                    values: {
                        area_id: area.id,
                        codigo_mesa,
                        mesa_capacidad: seatsByArea[seatIndex % seatsByArea.length],
                        disponible: true,
                        activo: true,
                    },
                })
                mesas.push(mesa)
                seatIndex += 1
            }
        }

        const today = localISO()
        const tomorrow = addDays(today, 1)
        const mesaOf = (areaId) => mesas.find((m) => m.area_id === areaId).id

        // contacto_cliente y nombre_cliente son varchar(15) en el esquema: usar valores cortos.
        const reservationDefinitions = [
            [users.user.id, areas[0].id, mesaOf(areas[0].id), today, '19:00', '21:00', 2, 'Ana Garcia', '809-555-0101', 'pending'],
            [users.user.id, areas[1].id, mesaOf(areas[1].id), today, '20:00', '22:00', 4, 'Luis Perez', '809-555-0102', 'confirmed'],
            [users.admin.id, areas[2].id, mesaOf(areas[2].id), tomorrow, '18:30', '20:30', 3, 'Maria Solis', '809-555-0103', 'confirmed'],
            [users.employee.id, areas[0].id, mesaOf(areas[0].id), tomorrow, '21:00', '22:30', 2, 'Carlos Ruiz', '809-555-0104', 'cancelled'],
        ]

        for (const [user_id, area_id, mesa_id, fecha, hora_inicio, hora_fin, cantidad_personas, nombre_cliente, contacto_cliente, status] of reservationDefinitions) {
            await ensureRow({
                table: 'reservations',
                where: { user_id, area_id, fecha, hora_inicio, nombre_cliente },
                values: {
                    user_id,
                    area_id,
                    mesa_id,
                    fecha,
                    hora_inicio,
                    hora_fin,
                    cantidad_personas,
                    nombre_cliente,
                    contacto_cliente,
                    status,
                },
            })
        }

        const { rows } = await pool.query(`
            SELECT
                (SELECT count(*) FROM roles)::int AS roles,
                (SELECT count(*) FROM users)::int AS users,
                (SELECT count(*) FROM areas)::int AS areas,
                (SELECT count(*) FROM mesas)::int AS mesas,
                (SELECT count(*) FROM reservations)::int AS reservations
        `)
        console.log('Seed completado (idempotente):', rows[0])
        console.log('Para verificar el hash del admin: SELECT left(password, 7) FROM users WHERE user_name = \'admin\';')
    } finally {
        await pool.end()
    }
}

seed().catch((error) => {
    console.error('SEED ERROR:', error.message)
    process.exitCode = 1
})
