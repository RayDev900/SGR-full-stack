import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import pool from './src/Config/db.js'
import authRouter from './src/Modules/auth/auth.routes.js'
import reservationsRouter from './src/Modules/reservations/reservations.routes.js'
import statsRouter from './src/Modules/stats/stats.routes.js'
import areasRouter from './src/Modules/areas/areas.routes.js'
import tablesRouter from './src/Modules/tables/tables.routes.js'
import usersRouter from './src/Modules/users/users.routes.js'

const app = express()
app.set('trust proxy', 1)

// Cabeceras de seguridad (helmet)
app.use(helmet())

// Rate limiting global suave
app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 300,                 // 300 requests por IP por ventana
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Demasiadas solicitudes, inténtalo de nuevo más tarde.' }
}))

// Rate limiting estricto solo en auth (login/registro)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 20,                  // 20 intentos por IP por ventana
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Demasiados intentos de autenticación, inténtalo de nuevo más tarde.' }
})

const isLocalOrigin = (origin) =>
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)

const isDevelopment = process.env.NODE_ENV !== 'production'

// Orígenes permitidos en producción (dominio exacto del frontend en Vercel).
// No usamos wildcard *.vercel.app por seguridad: solo el dominio del proyecto.
const productionOrigins = ['https://sgr-full-stack.vercel.app']

const extraOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)

const corsOptions = {
    origin: (origin, callback) => {
        // Peticiones sin Origin (server-to-server, health checks) se permiten.
        if (!origin) {
            return callback(null, true)
        }
        // localhost solo en desarrollo.
        if (isDevelopment && isLocalOrigin(origin)) {
            return callback(null, true)
        }
        // Orígenes explícitos de CORS_ORIGINS (variable de entorno en Render).
        if (extraOrigins.includes(origin)) {
            return callback(null, true)
        }
        // Dominio de producción del frontend (Vercel).
        if (productionOrigins.includes(origin)) {
            return callback(null, true)
        }
        return callback(new Error('Bloqueado por CORS'))
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
}

app.use(cors(corsOptions))
app.use(express.json({ limit: '100kb' }))

app.get('/health', async (_req, res) => {
    try {
        await pool.query('SELECT 1')
        res.status(200).json({ status: 'ok', db: 'connected' })
    } catch (error) {
        res.status(503).json({ status: 'error', db: 'disconnected' })
    }
})

app.use('/auth', authRouter)
app.use('/reservations', reservationsRouter)
app.use('/stats', statsRouter)
app.use('/areas', areasRouter)
app.use('/tables', tablesRouter)
app.use('/users', usersRouter)

app.use((_req, res) => {
    res.status(404).json({ message: 'Endpoint not found' })
})

app.use((error, _req, res, _next) => {
    if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'La imagen debe pesar menos de 2 MB' })
    }
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return res.status(400).json({ message: 'JSON inválido' })
    }
    console.error('ERROR:', error.message)
    const status = error.status || 500
    res.status(status).json({
        message: status === 500 ? 'Error interno del servidor' : error.message,
    })
})

const PORT = Number(process.env.PORT) || 10000
const server = app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`)
})

const shutdown = async (signal) => {
    console.log(`${signal} recibido, cerrando servidor...`)
    const forceExit = setTimeout(() => process.exit(1), 10_000)
    forceExit.unref()
    server.close(async () => {
        try {
            await pool.end()
        } finally {
            clearTimeout(forceExit)
            process.exit(0)
        }
    })
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

export default app
