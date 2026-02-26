import express from  "express"
import router from "./src/Modules/auth/auth.routes.js"

const app = express()

app.use(express.json())
app.use("/auth", router)

app.listen(4000, ()=>{
    console.log(`Servidor corriendo en el puerto http://localhost:${4000}`)
})