import express from  "express"
import router from "./src/Modules/auth/auth.routes.js"
import reservationsRouter from "./src/Modules/reservations/reservations.routes.js"
import statsRouter from "./src/Modules/stats/stats.routes.js"
import areasRouter from "./src/Modules/areas/areas.routes.js"
import tablesRouter from "./src/Modules/tables/tables.routes.js"
import usersRouter from "./src/Modules/users/users.routes.js"
import cors from "cors"

const app = express()

const allowedOrigins = ['http://localhost:5173'];

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Bloqueado por CORS: Origen no permitido'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};

app.use(cors(corsOptions))
app.use(express.json())
app.use("/auth", router)
app.use("/reservations", reservationsRouter)
app.use("/stats", statsRouter)
app.use("/areas", areasRouter)
app.use("/tables", tablesRouter)
app.use("/users", usersRouter)

app.listen(4000, ()=>{
    console.log(`Servidor corriendo en el puerto http://localhost:${4000}`)
})