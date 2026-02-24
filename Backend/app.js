import express from  "express"

const app = express()

app.use(express.json())

app.listen(4000, ()=>{
    console.log(`Servidor corriendo en el puerto localhost${4000}`)
})