import pg from 'pg'
import dotenv from 'dotenv'

// En Render las variables ya vienen del entorno; en local cargamos Backend/.env.
if (process.env.NODE_ENV !== 'production') {
    dotenv.config()
}

const { Pool } = pg

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
    console.error(
        '[DB] Falta DATABASE_URL. Copia Backend/.env.example a Backend/.env y ' +
        'configura la cadena de conexión a PostgreSQL (Neon) antes de iniciar el servidor.'
    )
}

// Neon exige TLS. localhost/127.0.0.1 no lo usa. Forzamos el objeto ssl también
// cuando la URL trae ?sslmode=require, para que ambos casos se comporten igual.
const isLocal = /localhost|127\.0\.0\.1|\[::1\]/.test(connectionString || '')
const ssl = connectionString && !isLocal ? { rejectUnauthorized: false } : undefined

// Un único Pool compartido por toda la app: no se crea uno por petición.
const pool = new Pool({
    connectionString,
    ssl,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
})

export { pool }
export default pool
