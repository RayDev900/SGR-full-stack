import pgk from "pg";
import dotenv from "dotenv";

if (process.env.NODE_ENV !== 'production') {
    dotenv.config();
}

const { Pool } = pgk;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error(
        "[DB] Falta DATABASE_URL. Copia Backend/.env.example a Backend/.env y " +
        "configura la cadena de conexión a PostgreSQL antes de iniciar el servidor."
    );
}

// Las bases de datos remotas (Render, Neon, Supabase, etc.) requieren SSL.
// Una base de datos local (localhost/127.0.0.1) no lo usa.
const isLocal = /localhost|127\.0\.0\.1/.test(connectionString || '');

const pool = new Pool({
    connectionString,
    ssl: connectionString && !isLocal ? { rejectUnauthorized: false } : undefined,
});

export default pool;
