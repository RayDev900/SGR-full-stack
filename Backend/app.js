process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
import dotenv from "dotenv"
dotenv.config()
import express from  "express"
import router from "./src/Modules/auth/auth.routes.js"
import reservationsRouter from "./src/Modules/reservations/reservations.routes.js"
import routerAreas from "./src/Modules/areas/areas.routes.js" 
const app = express()

app.use(express.json())
app.use("/auth", router)
app.use("/reservations", reservationsRouter)
app.use("/areas", routerAreas)

app.listen(4000, ()=>{
    console.log(`Servidor corriendo en el puerto http://localhost:${4000}`)
})